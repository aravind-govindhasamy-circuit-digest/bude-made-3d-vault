// LiteWing Dogfight - the LiteWing drone board as a handheld tilt controller and game server.
//
// TAKE THE PROPELLERS OFF FIRST. This firmware holds all four motor outputs off and has no
// code that can turn one on, but do not trust software with propellers near your hands.
//
// A remix of "Skyflight Dogfight Game" by Schematik
//   https://www.schematik.io/projects/skyflight-dogfight-game-axtz  (src/main.cpp, seen Dec 22, 2026)
// Schematik's page states no open-source licence for its code. The parts that come from it
// (sensor set-up, filter, stream, file server, logbook) stay theirs, and this repo's own
// licence does not cover them.
//
// Changed for the LiteWing:
// - Motor pins held low before anything else runs. Skyflight's button and interrupt pins
//   (GPIO 4 and 5) are motor outputs on a LiteWing, so never flash the original on one.
// - The on-board MPU6050 (SDA 11, SCL 10), read on a timer, with its axes turned to the board's.
// - The BOOT button fires. A button from GPIO 13 to GND works too.
// - No PSRAM needed. Skyflight's island builder and enemy planner need about 6 MB of it, so they
//   are left out, and the browser does both jobs.
//
// NOT TESTED ON HARDWARE and not yet compiled with the ESP32 tools.
#include <Arduino.h>
#include <Wire.h>
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <WebSocketsServer.h>
#include <driver/gpio.h>
#include "tilt.h"
#include "web_assets.h"
#if __has_include("secrets.h")
#include "secrets.h"
#else
#define HOME_WIFI_SSID ""
#define HOME_WIFI_PASSWORD ""
#endif

#if !defined(ESP_ARDUINO_VERSION_MAJOR) || ESP_ARDUINO_VERSION_MAJOR < 3
#error "Needs the esp32 Arduino core 3.1 or newer"
#endif

// ---------------------------------------------------------------- pins
static const int PIN_SDA = 11, PIN_SCL = 10;     // MPU6050, from CircuitDigest's LiteWing wiki
static const int PIN_BOOT = 0, PIN_BUTTON = 13;  // BOOT button; optional extra button to GND
static const int MOTORS[4] = {3, 4, 5, 6};       // MOSFET gates, HIGH would spin a motor

static constexpr bool isMotor(int pin) { return pin >= 3 && pin <= 6; }
static_assert(!isMotor(PIN_SDA) && !isMotor(PIN_SCL) && !isMotor(PIN_BOOT) && !isMotor(PIN_BUTTON),
              "GPIO 3 to 6 drive the motors. Use another pin.");

// Low, then latched: after gpio_hold_en the pad ignores every later write until a restart.
static void lockMotorsOff() {
  for (int pin : MOTORS) {
    gpio_hold_dis((gpio_num_t)pin);
    digitalWrite(pin, LOW);
    pinMode(pin, OUTPUT);
    digitalWrite(pin, LOW);
    gpio_hold_en((gpio_num_t)pin);
  }
}
// The Arduino core calls this before setup().
extern "C" void initVariant() { lockMotorsOff(); }

// ---------------------------------------------------------------- settings
static const uint8_t MPU = 0x68;
static const char *HOSTNAME = "litewing";  // http://litewing.local
static const char *AP_SSID = "LiteWing-Dogfight";
static const char *AP_PASS = "dogfight123";  // 8 or more characters
static const uint32_t STREAM_US = 1000000 / 60;
// Wi-Fi takes RAM in bursts. Below this, file sends pause and stream frames are skipped.
static const uint32_t HEAP_LOW = 50 * 1024;

static WebServer http(80);
static WebSocketsServer ws(81);

// ---------------------------------------------------------------- sensor
static tilt::Pose pose;
static volatile bool mpuOk, wantCalibrate;

static void wr(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

static bool readRaw(int16_t v[7]) {
  Wire.beginTransmission(MPU);
  Wire.write((uint8_t)0x3B);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom((int)MPU, 14) != 14) return false;
  for (int i = 0; i < 7; i++) {
    const uint8_t high = Wire.read(), low = Wire.read();
    v[i] = (int16_t)((high << 8) | low);
  }
  return true;
}

// If the board reset while the sensor was mid-answer, the sensor can hold SDA low for ever.
// Nine clock pulses let it finish its byte and let go.
static void freeBus() {
  pinMode(PIN_SDA, INPUT_PULLUP);
  pinMode(PIN_SCL, OUTPUT_OPEN_DRAIN);
  for (int i = 0; i < 9; i++) {
    digitalWrite(PIN_SCL, LOW);
    delayMicroseconds(6);
    digitalWrite(PIN_SCL, HIGH);
    delayMicroseconds(6);
  }
  pinMode(PIN_SCL, INPUT_PULLUP);
}

static void calibrate() {
  Serial.println("# calibrating gyro - keep still");
  double sx = 0, sy = 0;
  int n = 0;
  for (uint32_t t0 = millis(); n < 300 && millis() - t0 < 4000; delay(5)) {
    int16_t v[7];
    if (readRaw(v)) { sx += v[4]; sy += v[5]; n++; }
  }
  if (n) { pose.biasX = sx / n; pose.biasY = sy / n; }
  pose.ready = false;
  Serial.println("# READY");
}

static bool mpuBegin() {
  freeBus();
  Wire.begin(PIN_SDA, PIN_SCL, 400000);
  delay(60);
  Wire.beginTransmission(MPU);
  if (Wire.endTransmission() != 0) { Wire.end(); return false; }
  wr(0x6B, 0x01);  // awake, clock from the gyro
  delay(50);
  wr(0x19, 1);     // 500 samples a second
  wr(0x1A, 0x02);  // low-pass 94 Hz
  wr(0x1B, 0x08);  // +/-500 degrees a second
  wr(0x1C, 0x00);  // +/-2 g
  calibrate();
  return true;
}

static void imuTask(void *) {
  uint32_t lastUs = micros();
  TickType_t wake = xTaskGetTickCount();
  int misses = 0;
  for (;;) {
    if (!mpuOk) {
      mpuOk = mpuBegin();
      if (!mpuOk) { vTaskDelay(pdMS_TO_TICKS(2000)); continue; }
      misses = 0;
      wake = xTaskGetTickCount();
    }
    if (wantCalibrate) { wantCalibrate = false; calibrate(); wake = xTaskGetTickCount(); }
    vTaskDelayUntil(&wake, pdMS_TO_TICKS(2));
    int16_t v[7];
    if (!readRaw(v)) {
      if (++misses > 50) { mpuOk = false; pose.ready = false; Wire.end(); }  // start over
      continue;
    }
    misses = 0;
    const uint32_t now = micros();
    pose.update(v, (now - lastUs) * 1e-6f);
    lastUs = now;
  }
}

// ---------------------------------------------------------------- controller stream
static bool firePressed() { return digitalRead(PIN_BOOT) == LOW || digitalRead(PIN_BUTTON) == LOW; }

static void onSocket(uint8_t client, WStype_t type, uint8_t *payload, size_t length) {
  if (type == WStype_CONNECTED) {
    Serial.printf("# page connected (client %u)\n", client);
    if (!mpuOk) ws.sendTXT(client, "# ERROR The LiteWing cannot find its motion sensor.");
  } else if (type == WStype_TEXT && length && payload[0] == 'c') {
    wantCalibrate = true;
  }
}

// Sends "roll,pitch,0,fire" 60 times a second, the same line as Skyflight's board.
static void ioTask(void *) {
  uint32_t nextSend = micros();
  for (;;) {
    vTaskDelay(1);
    ws.loop();
    const uint32_t now = micros();
    if ((int32_t)(now - nextSend) < 0) continue;
    nextSend += STREAM_US;
    if ((int32_t)(now - nextSend) > 50000) nextSend = now + STREAM_US;
    if (!pose.ready || !ws.connectedClients() || ESP.getFreeHeap() < HEAP_LOW) continue;
    char line[40];
    snprintf(line, sizeof line, "%.2f,%.2f,0,%d", pose.roll, pose.pitch, firePressed() ? 1 : 0);
    ws.broadcastTXT(line);
  }
}

// ---------------------------------------------------------------- game files, straight from flash
static const WebAsset *asset(const String &path) {
  for (int i = 0; i < WEB_ASSET_COUNT; i++)
    if (path == WEB_ASSETS[i].path) return &WEB_ASSETS[i];
  return nullptr;
}

static const char *mime(const String &path) {
  if (path.endsWith(".html")) return "text/html";
  if (path.endsWith(".js")) return "text/javascript";
  if (path.endsWith(".css")) return "text/css";
  if (path.endsWith(".txt")) return "text/plain";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".woff2")) return "font/woff2";
  if (path.endsWith(".woff")) return "font/woff";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".jpg")) return "image/jpeg";
  if (path.endsWith(".m4a")) return "audio/mp4";
  if (path.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

static void sendBody(const uint8_t *data, size_t size) {
  WiFiClient client = http.client();
  while (size && client.connected()) {
    for (int i = 0; i < 150 && ESP.getFreeHeap() < HEAP_LOW; i++) delay(2);
    const size_t sent = client.write(data, size < 2872 ? size : 2872);
    if (!sent) break;
    data += sent;
    size -= sent;
  }
}

static bool sendFile(String path) {
  if (path.endsWith("/")) path += "index.html";
  const WebAsset *a = asset(path + ".gz");
  const bool gzip = a;
  if (!a) a = asset(path);
  if (!a) return false;
  http.sendHeader("Cache-Control", path.startsWith("/a/") ? "max-age=31536000, immutable" : "no-cache");
  if (gzip) http.sendHeader("Content-Encoding", "gzip");
  http.setContentLength(a->size);
  http.send(200, mime(path), "");
  for (int k = 0; k < a->partCount; k++) sendBody(a->parts[k].data, a->parts[k].size);
  return true;
}

// ---------------------------------------------------------------- logbook, kept on the board
static Preferences prefs;
static struct { uint32_t sorties, kills, seconds, best, bestWave; } logbook;

static void sendLogbook() {
  char json[160];
  snprintf(json, sizeof json, "{\"sorties\":%u,\"kills\":%u,\"seconds\":%u,\"best\":%u,\"best_wave\":%u}",
           (unsigned)logbook.sorties, (unsigned)logbook.kills, (unsigned)logbook.seconds,
           (unsigned)logbook.best, (unsigned)logbook.bestWave);
  http.sendHeader("Cache-Control", "no-store");
  http.send(200, "application/json", json);
}

static uint32_t field(const String &body, const char *key, uint32_t max) {
  const int at = body.indexOf(String("\"") + key + "\":");
  if (at < 0) return 0;
  const uint32_t v = strtoul(body.c_str() + at + strlen(key) + 3, nullptr, 10);
  return v > max ? max : v;
}

static void addSortie() {
  const String body = http.arg("plain");
  const uint32_t score = field(body, "score", 9999999), wave = field(body, "wave", 999);
  const uint32_t kills = field(body, "kills", 9999), seconds = field(body, "seconds", 36000);
  if (body.length() > 200 || !seconds) { http.send(400, "text/plain", "Bad sortie"); return; }
  logbook.sorties++;
  logbook.kills += kills;
  logbook.seconds += seconds;
  if (score > logbook.best) { logbook.best = score; logbook.bestWave = wave; }
  if (prefs.begin("logbook", false)) { prefs.putBytes("v1", &logbook, sizeof logbook); prefs.end(); }
  sendLogbook();
}

static IPAddress myAddress() { return WiFi.status() == WL_CONNECTED ? WiFi.localIP() : WiFi.softAPIP(); }

static void sendStats() {
  char json[200];
  snprintf(json, sizeof json, "{\"heap_free\":%u,\"heap_min\":%u,\"flash_chip\":%u,\"psram_total\":%u,\"sensor\":%s,\"roll\":%.1f,\"pitch\":%.1f,\"fire\":%s}",
           (unsigned)ESP.getFreeHeap(), (unsigned)ESP.getMinFreeHeap(), (unsigned)ESP.getFlashChipSize(),
           (unsigned)ESP.getPsramSize(), mpuOk ? "true" : "false", pose.roll, pose.pitch, firePressed() ? "true" : "false");
  http.sendHeader("Cache-Control", "no-store");
  http.send(200, "application/json", json);
}

// ---------------------------------------------------------------- start
void setup() {
  lockMotorsOff();
  Serial.begin(115200);
  Serial.println("# LiteWing Dogfight. Motors are locked off.");
  pinMode(PIN_BOOT, INPUT_PULLUP);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  if (prefs.begin("logbook", true)) { prefs.getBytes("v1", &logbook, sizeof logbook); prefs.end(); }

  if (strlen(HOME_WIFI_SSID)) {
    WiFi.mode(WIFI_STA);
    WiFi.setHostname(HOSTNAME);
    WiFi.begin(HOME_WIFI_SSID, HOME_WIFI_PASSWORD);
    for (uint32_t t0 = millis(); millis() - t0 < 15000 && WiFi.status() != WL_CONNECTED;) delay(250);
  }
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.disconnect(true);
    WiFi.mode(WIFI_AP);
    WiFi.softAP(AP_SSID, AP_PASS, 6, 0, 4);
    Serial.printf("# Wi-Fi \"%s\", password \"%s\"\n", AP_SSID, AP_PASS);
  }
  WiFi.setSleep(false);  // quickest stream
  Serial.printf("# open http://%s\n", myAddress().toString().c_str());
  if (MDNS.begin(HOSTNAME)) MDNS.addService("http", "tcp", 80);

  http.on("/host", HTTP_GET, [] { http.send(200, "text/plain", myAddress().toString()); });
  http.on("/stats", HTTP_GET, sendStats);
  http.on("/logbook", HTTP_GET, sendLogbook);
  http.on("/logbook", HTTP_POST, addSortie);
  // Skyflight's page asks for an island map here. Without one it flies over open sea.
  http.on("/theatre.bin", HTTP_GET, [] { http.send(503, "text/plain", "No theatre on this board"); });
  http.onNotFound([] {
    if (http.method() == HTTP_GET && sendFile(http.uri())) return;
    http.send(404, "text/plain", "Not here");
  });
  http.begin();
  ws.begin();
  ws.onEvent(onSocket);
  ws.enableHeartbeat(3000, 2000, 2);  // drop pages that vanished

  xTaskCreatePinnedToCore(imuTask, "imu", 4096, nullptr, 5, nullptr, 1);
  xTaskCreatePinnedToCore(ioTask, "io", 6144, nullptr, 4, nullptr, 1);
}

void loop() {
  http.handleClient();
  while (Serial.available()) if (Serial.read() == 'c') wantCalibrate = true;
  delay(1);
}
