/*
  ESP32-S3-BOX Battle Tank - 4WD chassis variant (office acrylic chassis, 4 TT motors)
  ----------------------------------------------------------------------------------
  NOT TESTED ON HARDWARE YET, and NOT COMPILED YET on Dec 18 (no ESP32 toolchain on
  the build machine). It is the box_tank drive firmware with two changes:
  - Each GPIO drives two TB6612 inputs: the left pair of TT motors runs from one
    TB6612 (channels A and B wired in parallel at the inputs), the right pair from
    the other. So the code still has one "left" and one "right" motor.
  - An RFID-RC522 reader on SPI (rfid.h). New cards print on the serial port and
    the last one shows at http://192.168.4.1/card.
  Pins, wiring and checks: ../../CHASSIS-4WD.md. Bench test: ../../BENCH-TEST.md.

  What it does (same as box_tank)
  - Starts its own Wi-Fi network "BoxTank-XX" (XX = this tank's ID), password below.
  - Serves a phone drive page at http://192.168.4.1 (joystick, STOP, speed slider),
    with the P4 camera's own stream behind the joystick (address set from the page).
  - Optional: also joins your home Wi-Fi (set from the page's gear menu).
  - Joystick commands arrive over a small WebSocket on port 81, 20 times a second.
    If they stop for 300 ms the motors brake.
  - Soft start on the motors so the power bank doesn't sag and reset the BOX.

  Not in this firmware: screen, sound, IR battle, IMU flip stop, WS2812B lamps
  (no pin left for the lamps on this variant; see CHASSIS-4WD.md).

  Build: Arduino IDE with "esp32 by Espressif" 3.1 or newer, board "ESP32S3 Dev
  Module", Flash Size 16MB, PSRAM "OPI PSRAM", USB CDC On Boot: Enabled, plus the
  "MFRC522" library (GithubCommunity, 1.4.x) from the Library Manager.
  Or PlatformIO (platformio.ini here pulls the library).
*/

#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <SHA1Builder.h>   // part of the esp32 core (Hash library)
#include <base64.h>
#include "esp_mac.h"
#include "page.h"
#include "rfid.h"

#if !defined(ESP_ARDUINO_VERSION_MAJOR) || ESP_ARDUINO_VERSION_MAJOR < 3
#error "Needs the esp32 Arduino core 3.x or newer (Boards Manager: esp32 by Espressif)"
#endif

// ======================= settings you may want to change ===================
// Which motor driver you wired (see CHASSIS-4WD.md):
//   0 = 2 x TB6612FNG on the bank's 5 V (default)
//   1 = L298N: 2 boards on 8 to 9 V (options B, C) or 1 board on the bank's 5 V (option D)
// Same 6 pins either way. Setting 1 drops the PWM to 1 kHz (the L298N's old
// transistors are too slow for 20 kHz; you'll hear a faint whine), raises the
// starting duty, and brakes by holding EN high with IN1 = IN2 = HIGH.
#define MOTOR_DRIVER_L298N 1

static const char *AP_PASSWORD = "battle123";   // default only: public, so set your own from the page

static const uint32_t FAILSAFE_MS = 300;        // brake if the phone goes quiet
static const bool  INVERT_LEFT  = false;        // flip if a track runs backwards
static const bool  INVERT_RIGHT = false;
static const bool  SWAP_SIDES   = false;        // flip if left/right are swapped
#if MOTOR_DRIVER_L298N
static const int   MIN_DUTY     = 450;          // of 1023: L298N + TT motors, a guess (tune on the bench)
#else
static const int   MIN_DUTY     = 350;          // of 1023: below this TT motors just hum on 5 V (tune on the bench)
#endif
static const float TURN_GAIN    = 0.7f;         // how hard sideways stick turns
static const int   RAMP_STEP    = 25;           // duty change per 10 ms: 0 -> full in ~0.4 s (4 motors start gently)

// ======================= pins (BOX-3 DOCK Pmod headers) ====================
// Same six motor pins as box_tank, but each one now goes to TWO TB6612 inputs.
// Left TB6612:  PWMA+PWMB <- 10, AIN1+BIN1 <- 11, AIN2+BIN2 <- 12 (A = front left, B = rear left)
// Right TB6612: PWMA+PWMB <- 13, AIN1+BIN1 <- 14, AIN2+BIN2 <- 21 (A = front right, B = rear right)
// Both TB6612: VCC and STBY to 3V3, VM to the bank's 5 V, all GND together.
// RC522 pins are in rfid.h (9, 40, 41, 42). IR (later): LED 38, TSOP 39.
// Never use GPIO 19/20 (USB) or 43/44 (serial).
static const int PIN_PWMA = 10;   // PMOD2 -> left TB6612 PWMA + PWMB (left side speed)
static const int PIN_AIN1 = 11;   // PMOD2 -> left TB6612 AIN1 + BIN1
static const int PIN_AIN2 = 12;   // PMOD2 -> left TB6612 AIN2 + BIN2
static const int PIN_PWMB = 13;   // PMOD2 -> right TB6612 PWMA + PWMB (right side speed)
static const int PIN_BIN1 = 14;   // PMOD2 -> right TB6612 AIN1 + BIN1
static const int PIN_BIN2 = 21;   // PMOD1 -> right TB6612 AIN2 + BIN2

#if MOTOR_DRIVER_L298N
static const uint32_t MOTOR_FREQ = 1000;        // 1 kHz: what the L298N handles well
#else
static const uint32_t MOTOR_FREQ = 20000;       // 20 kHz: above hearing
#endif
static const uint8_t  MOTOR_RES  = 10;
static const int      MAXD       = 1023;

// ======================= state ===========================================
static uint8_t  myId = 1;
static char     myName[16];
static int      joyX = 0, joyY = 0;             // -100..100 from the phone
static uint32_t lastCmdMs = 0;
static int      curL = 0, curR = 0;             // current duty, -1023..1023
static bool     failsafe = true;

// saved settings (set from the page, kept in flash)
Preferences prefs;
static String camUrl, homeSsid, homePass, hostName, apPass;

WebServer http(80);
WiFiServer wsServer(81);
WiFiClient wsClient;
static bool wsOpen = false;
static uint8_t wsBuf[256];
static size_t  wsLen = 0;

// ======================= motors (TB6612FNG) ===============================
// IN1/IN2 set direction, PWM sets speed. IN1 = IN2 = HIGH is the TB6612's
// short brake, used for stop so the tank doesn't roll on.
void setMotor(int pwm, int in1, int in2, int duty) {
  duty = constrain(duty, -MAXD, MAXD);
  if (duty > 0)      { digitalWrite(in1, HIGH); digitalWrite(in2, LOW);  ledcWrite(pwm, duty); }
  else if (duty < 0) { digitalWrite(in1, LOW);  digitalWrite(in2, HIGH); ledcWrite(pwm, -duty); }
  // Stop = brake. The TB6612 brakes with IN1 = IN2 = HIGH whatever PWM says; the
  // L298N only brakes with EN high too (EN low just lets the wheels coast).
  else               { digitalWrite(in1, HIGH); digitalWrite(in2, HIGH); ledcWrite(pwm, MOTOR_DRIVER_L298N ? MAXD : 0); }
}

void applyMotors(int l, int r) {
  if (SWAP_SIDES) { int t = l; l = r; r = t; }
  setMotor(PIN_PWMA, PIN_AIN1, PIN_AIN2, INVERT_LEFT ? -l : l);
  setMotor(PIN_PWMB, PIN_BIN1, PIN_BIN2, INVERT_RIGHT ? -r : r);
}

static int toDuty(int pct) {                    // -100..100 -> duty with a dead-band jump
  if (abs(pct) < 3) return 0;
  int d = map(abs(pct), 3, 100, MIN_DUTY, MAXD);
  return pct > 0 ? d : -d;
}

static int rampTo(int cur, int target) {
  if (target == 0) return 0;                    // stopping is immediate (brake)
  if ((cur > 0 && target < 0) || (cur < 0 && target > 0)) return 0;  // pass through stop on reversal
  if (cur < target) return min(cur + RAMP_STEP, target);
  if (cur > target) return max(cur - RAMP_STEP, target);
  return cur;
}

void driveTick() {
  uint32_t now = millis();
  int tl = 0, tr = 0;
  bool fresh = wsOpen && (now - lastCmdMs < FAILSAFE_MS);
  if (fresh != !failsafe) {
    failsafe = !fresh;
    Serial.println(failsafe ? "FAILSAFE: no commands, motors braked" : "driving");
  }
  if (fresh) {
    int x = abs(joyX) < 8 ? 0 : joyX;           // stick dead zone
    int y = abs(joyY) < 8 ? 0 : joyY;
    float l = y + x * TURN_GAIN, r = y - x * TURN_GAIN;
    float m = max(fabsf(l), fabsf(r));
    if (m > 100) { l = l * 100 / m; r = r * 100 / m; }
    tl = toDuty((int)l); tr = toDuty((int)r);
  }
  curL = rampTo(curL, tl);
  curR = rampTo(curR, tr);
  applyMotors(curL, curR);
}

// ======================= tiny WebSocket server ============================
// Just enough of RFC 6455 for one phone: text frames under 126 bytes,
// ping/pong and close. Same code as the mini tank.
bool wsHandshake(WiFiClient &c) {
  String key;
  uint32_t t0 = millis();
  while (millis() - t0 < 1000) {
    if (!c.available()) { delay(1); continue; }
    String line = c.readStringUntil('\n');
    line.trim();
    if (line.length() == 0) break;
    String low = line; low.toLowerCase();
    if (low.startsWith("sec-websocket-key:")) { key = line.substring(18); key.trim(); }
  }
  if (key.length() == 0) return false;
  String acc = key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
  SHA1Builder sha1;
  sha1.begin();
  sha1.add((const uint8_t *)acc.c_str(), acc.length());
  sha1.calculate();
  uint8_t digest[20];
  sha1.getBytes(digest);
  String accept = base64::encode(digest, sizeof(digest));
  c.print("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ");
  c.print(accept);
  c.print("\r\n\r\n");
  return true;
}

void wsSend(uint8_t opcode, const char *data, size_t len) {
  if (!wsOpen || len > 125) return;
  uint8_t hdr[2] = {(uint8_t)(0x80 | opcode), (uint8_t)len};
  wsClient.write(hdr, 2);
  if (len) wsClient.write((const uint8_t *)data, len);
}

void handleCommand(const char *msg) {
  // "x,y,f" e.g. "35,-80,0"  (f = fire, unused in milestone 1)
  int x, y, f;
  if (sscanf(msg, "%d,%d,%d", &x, &y, &f) == 3) {
    joyX = constrain(x, -100, 100);
    joyY = constrain(y, -100, 100);
    lastCmdMs = millis();
  }
}

void wsPoll() {
  if (wsServer.hasClient()) {                   // newest phone takes over
    WiFiClient c = wsServer.accept();
    if (wsHandshake(c)) {
      if (wsClient) wsClient.stop();
      wsClient = c; wsOpen = true; wsLen = 0;
      joyX = joyY = 0;
      lastCmdMs = millis();
      Serial.println("phone connected");
    } else {
      c.stop();
    }
  }
  if (!wsOpen) return;
  if (!wsClient.connected()) { wsOpen = false; wsClient.stop(); Serial.println("phone gone"); return; }

  while (wsClient.available() && wsLen < sizeof(wsBuf)) wsBuf[wsLen++] = wsClient.read();

  while (wsLen >= 2) {
    uint8_t op = wsBuf[0] & 0x0F;
    bool masked = wsBuf[1] & 0x80;
    size_t plen = wsBuf[1] & 0x7F;
    size_t hdr = 2 + (masked ? 4 : 0);
    if (plen >= 126) { wsOpen = false; wsClient.stop(); return; }   // we never need big frames
    if (wsLen < hdr + plen) break;
    char msg[126];
    for (size_t i = 0; i < plen; i++)
      msg[i] = wsBuf[hdr + i] ^ (masked ? wsBuf[2 + (i & 3)] : 0);
    msg[plen] = 0;
    if (op == 0x1) handleCommand(msg);
    else if (op == 0x9) wsSend(0xA, msg, plen);                       // ping -> pong
    else if (op == 0x8) { wsSend(0x8, nullptr, 0); wsOpen = false; wsClient.stop(); return; }
    memmove(wsBuf, wsBuf + hdr + plen, wsLen - hdr - plen);
    wsLen -= hdr + plen;
  }
  if (wsLen == sizeof(wsBuf)) wsLen = 0;        // garbage, start over
}

void statusTick() {
  static uint32_t last = 0;
  if (!wsOpen || millis() - last < 200) return;
  last = millis();
  char js[80];
  int n = snprintf(js, sizeof(js), "{\"id\":\"%02X\",\"l\":%d,\"r\":%d,\"fs\":%d}",
                   myId, curL * 100 / MAXD, curR * 100 / MAXD, failsafe ? 1 : 0);
  wsSend(0x1, js, n);
}

// ======================= settings endpoints ===============================
static String jsonEsc(const String &in) {
  String o;
  for (size_t i = 0; i < in.length(); i++) {
    char c = in[i];
    if (c == '"' || c == '\\') { o += '\\'; o += c; }
    else if ((uint8_t)c < 0x20) o += ' ';
    else o += c;
  }
  return o;
}

void handleCfg() {   // never sends the Wi-Fi password back
  String sta = WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : "";
  String js = "{\"cam\":\"" + jsonEsc(camUrl) + "\",\"ssid\":\"" + jsonEsc(homeSsid) +
              "\",\"sta\":\"" + sta + "\",\"host\":\"" + (sta.length() ? hostName + ".local" : "") + "\"}";
  http.send(200, "application/json", js);
}

void handleSave() {   // the page POSTs a form; http.arg() reads the body
  String cam = http.arg("cam"), ssid = http.arg("ssid"), pass = http.arg("pass"), ap = http.arg("appass");
  cam.trim(); ssid.trim();
  if (cam.length() && !cam.startsWith("http://") && !cam.startsWith("https://")) cam = "http://" + cam;
  if (ap.length() && (ap.length() < 8 || ap.length() > 63)) {
    http.send(400, "text/plain", "The tank password must be 8 to 63 characters"); return;
  }
  bool apChanged = ap.length() && ap != apPass;
  if (apChanged) prefs.putString("appass", ap);
  bool wifiChanged = (ssid != homeSsid) || (pass.length() > 0 && pass != homePass) || apChanged;
  prefs.putString("cam", cam); camUrl = cam;
  if (wifiChanged) {
    prefs.putString("ssid", ssid);
    if (ssid.length() == 0) prefs.putString("pass", "");
    else if (pass.length()) prefs.putString("pass", pass);
  }
  http.send(200, "text/plain", wifiChanged ? "restart" : "ok");
  Serial.printf("saved: camera %s%s\n", camUrl.c_str(), wifiChanged ? ", Wi-Fi changed, restarting" : "");
  if (wifiChanged) { applyMotors(0, 0); delay(300); ESP.restart(); }
}

// ======================= setup / loop =====================================
void setup() {
  // motors braked first thing
  pinMode(PIN_AIN1, OUTPUT); pinMode(PIN_AIN2, OUTPUT);
  pinMode(PIN_BIN1, OUTPUT); pinMode(PIN_BIN2, OUTPUT);
  ledcAttach(PIN_PWMA, MOTOR_FREQ, MOTOR_RES);
  ledcAttach(PIN_PWMB, MOTOR_FREQ, MOTOR_RES);
  applyMotors(0, 0);

  Serial.begin(115200);

  // ID from the chip's MAC, 1..254
  uint8_t mac[6];
  esp_read_mac(mac, ESP_MAC_WIFI_STA);
  myId = (uint8_t)(1 + ((mac[3] ^ mac[4] ^ mac[5]) % 254));
  snprintf(myName, sizeof(myName), "BoxTank-%02X", myId);

  prefs.begin("boxtank", false);
  camUrl   = prefs.getString("cam", "");
  homeSsid = prefs.getString("ssid", "");
  homePass = prefs.getString("pass", "");
  apPass   = prefs.getString("appass", AP_PASSWORD);
  if (apPass.length() < 8 || apPass.length() > 63) apPass = AP_PASSWORD;
  char host[16]; snprintf(host, sizeof(host), "boxtank-%02x", myId);
  hostName = host;

  int ch = 1 + (myId % 3) * 5;                  // spread tanks over channels 1, 6 and 11
  if (homeSsid.length()) {
    // Join home Wi-Fi first; the tank's own network stays up too (it then uses the
    // home network's channel, a radio limit of AP + station mode).
    WiFi.mode(WIFI_AP_STA);
    WiFi.begin(homeSsid.c_str(), homePass.c_str());
    for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(250);   // up to 10 s, motors braked
    if (WiFi.status() == WL_CONNECTED) ch = WiFi.channel();
  } else {
    WiFi.mode(WIFI_AP);
  }
  WiFi.softAP(myName, apPass.c_str(), ch, 0, 3);   // up to 3 clients: phone + camera + spare
  WiFi.setSleep(false);                         // lower, steadier latency for driving
  MDNS.begin(host);

  http.on("/", []() { http.send(200, "text/html", PAGE); });
  http.on("/cfg", handleCfg);
  http.on("/save", handleSave);
  http.on("/card", []() { http.send(200, "application/json", rfidJson()); });
  http.onNotFound([]() { http.sendHeader("Location", "/"); http.send(302, "text/plain", ""); });
  http.begin();
  wsServer.begin();
  wsServer.setNoDelay(true);

  delay(500);
  Serial.printf("\n%s (ID %02X), Wi-Fi channel %d\n", myName, myId, ch);
  if (apPass == AP_PASSWORD)
    Serial.printf("join %s with the DEFAULT password %s (public: set your own in the page's settings)\n", myName, AP_PASSWORD);
  else
    Serial.printf("join %s with your saved password\n", myName);
  Serial.printf("open http://%s\n", WiFi.softAPIP().toString().c_str());
  if (homeSsid.length()) {
    if (WiFi.status() == WL_CONNECTED)
      Serial.printf("also on %s: open http://%s or http://%s.local\n", homeSsid.c_str(),
                    WiFi.localIP().toString().c_str(), host);
    else
      Serial.printf("could not join %s (keeps trying); the tank's own network works\n", homeSsid.c_str());
  }
  Serial.printf("camera stream: %s\n", camUrl.length() ? camUrl.c_str() : "(not set)");

  rfidBegin();
}

void loop() {
  http.handleClient();
  wsPoll();

  static uint32_t lastDrive = 0;
  if (millis() - lastDrive >= 10) { lastDrive = millis(); driveTick(); }

  statusTick();
  rfidTick();
  delay(1);
}
