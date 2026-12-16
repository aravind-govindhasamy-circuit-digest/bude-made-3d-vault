/*
  ESP32-S3-BOX Battle Tank - milestone 1: drive firmware (ESP32-S3-BOX-3 on its DOCK)
  ---------------------------------------------------------------------------------
  NOT TESTED ON HARDWARE YET. It compiles; the pins follow Espressif's esp-box-3
  BSP pin list for the DOCK's Pmod headers. Follow BENCH-TEST.md before driving.

  What it does
  - Starts its own Wi-Fi network "BoxTank-XX" (XX = this tank's ID), password below.
  - Serves a phone drive page at http://192.168.4.1 (joystick, STOP, speed slider).
  - Joystick commands arrive over a small WebSocket on port 81, 20 times a second.
    If they stop for 300 ms (Wi-Fi drop, phone locked, page closed) the motors brake.
  - Soft start on the motors so the power bank doesn't sag and reset the BOX.
  - Prints what it is doing on the USB serial port (115200).

  Not in this milestone: screen, sound, IR battle, camera view, IMU flip stop.
  The BOX's screen stays dark/blank with this firmware; that's expected.

  Build: Arduino IDE with "esp32 by Espressif" 3.1 or newer (checked with 4.0.0),
  board "ESP32S3 Dev Module", Flash Size 16MB, PSRAM "OPI PSRAM", USB CDC On Boot: Enabled.
  Or PlatformIO (platformio.ini here). No extra libraries needed.
*/

#include <WiFi.h>
#include <WebServer.h>
#include <SHA1Builder.h>   // part of the esp32 core (Hash library)
#include <base64.h>
#include "esp_mac.h"
#include "page.h"

#if !defined(ESP_ARDUINO_VERSION_MAJOR) || ESP_ARDUINO_VERSION_MAJOR < 3
#error "Needs the esp32 Arduino core 3.x or newer (Boards Manager: esp32 by Espressif)"
#endif

// ======================= settings you may want to change ===================
static const char *AP_PASSWORD = "battle123";   // 8+ characters

static const uint32_t FAILSAFE_MS = 300;        // brake if the phone goes quiet
static const bool  INVERT_LEFT  = false;        // flip if a track runs backwards
static const bool  INVERT_RIGHT = false;
static const bool  SWAP_SIDES   = false;        // flip if left/right are swapped
static const int   MIN_DUTY     = 300;          // of 1023: below this N20s just hum (tune on the bench)
static const float TURN_GAIN    = 0.7f;         // how hard sideways stick turns
static const int   RAMP_STEP    = 40;           // duty change per 10 ms: 0 -> full in ~0.25 s

// ======================= pins (BOX-3 DOCK Pmod headers) ====================
// Same motor pins as the S3-BOX 6WD rover. TB6612 STBY and VCC go to 3V3.
// Never use GPIO 19/20 (USB) or 43/44 (serial). See PLAN.md for the full map.
static const int PIN_PWMA = 10;   // PMOD2 IO5 -> TB6612 PWMA (left track speed)
static const int PIN_AIN1 = 11;   // PMOD2 IO7 -> AIN1
static const int PIN_AIN2 = 12;   // PMOD2 IO3 -> AIN2
static const int PIN_PWMB = 13;   // PMOD2 IO1 -> PWMB (right track speed)
static const int PIN_BIN1 = 14;   // PMOD2 IO6 -> BIN1
static const int PIN_BIN2 = 21;   // PMOD1 IO5 -> BIN2

static const uint32_t MOTOR_FREQ = 20000;       // 20 kHz: above hearing
static const uint8_t  MOTOR_RES  = 10;
static const int      MAXD       = 1023;

// ======================= state ===========================================
static uint8_t  myId = 1;
static char     myName[16];
static int      joyX = 0, joyY = 0;             // -100..100 from the phone
static uint32_t lastCmdMs = 0;
static int      curL = 0, curR = 0;             // current duty, -1023..1023
static bool     failsafe = true;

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
  else               { digitalWrite(in1, HIGH); digitalWrite(in2, HIGH); ledcWrite(pwm, 0); }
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

  WiFi.mode(WIFI_AP);
  int ch = 1 + (myId % 3) * 5;                  // spread tanks over channels 1, 6 and 11
  WiFi.softAP(myName, AP_PASSWORD, ch, 0, 3);   // up to 3 clients: phone + camera + spare
  WiFi.setSleep(false);                         // lower, steadier latency for driving

  http.on("/", []() { http.send(200, "text/html", PAGE); });
  http.onNotFound([]() { http.sendHeader("Location", "/"); http.send(302, "text/plain", ""); });
  http.begin();
  wsServer.begin();
  wsServer.setNoDelay(true);

  delay(500);
  Serial.printf("\n%s (ID %02X), Wi-Fi channel %d\n", myName, myId, ch);
  Serial.printf("join %s, password %s, open http://%s\n", myName, AP_PASSWORD,
                WiFi.softAPIP().toString().c_str());
}

void loop() {
  http.handleClient();
  wsPoll();

  static uint32_t lastDrive = 0;
  if (millis() - lastDrive >= 10) { lastDrive = millis(); driveTick(); }

  statusTick();
  delay(1);
}
