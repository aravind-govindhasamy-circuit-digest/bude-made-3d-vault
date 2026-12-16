/*
  ESP32 Mini Battle Tank - tank firmware (ESP32-C3 SuperMini)
  ------------------------------------------------------------
  NOT TESTED ON HARDWARE YET. It compiles; pin numbers and timings follow
  the parts' datasheets, but nobody has driven a tank with it so far.

  What it does
  - Starts its own Wi-Fi network "MiniTank-XX" (XX = this tank's ID).
  - Serves a phone controller page at http://192.168.4.1
    (joystick on the left, FIRE on the right, lives and battery on top).
  - Joystick commands arrive over a small WebSocket on port 81, 20 times
    a second. If they stop for 300 ms the motors brake (failsafe).
  - FIRE sends a short 38 kHz IR code with this tank's ID out of the barrel.
  - The IR receiver on top of the turret counts hits from other tanks:
    3 lives, 0.7 s stun and 2 s of protection after each hit.
  - Battery is watched; motors stop below 3.3 V to protect the LiPo.

  Build: Arduino IDE with "esp32 by Espressif" 3.1 or newer (checked with 4.0.0), board "ESP32C3 Dev
  Module", USB CDC On Boot: Enabled. Or PlatformIO (platformio.ini here).
  No extra libraries needed.
*/

#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <SHA1Builder.h>   // part of the esp32 core (Hash library)
#include <base64.h>
#include "esp_mac.h"
#include "page.h"

#if !defined(ESP_ARDUINO_VERSION_MAJOR) || ESP_ARDUINO_VERSION_MAJOR < 3
#error "Needs the esp32 Arduino core 3.x or newer (Boards Manager: esp32 by Espressif)"
#endif

// ======================= settings you may want to change ===================
static const char *AP_PASSWORD   = "battle123";  // 8+ characters; same for every tank is fine
// Leave empty to run as its own access point (default).
// Fill in to join your home Wi-Fi instead; then open http://minitank-XX.local
static const char *HOME_SSID     = "";
static const char *HOME_PASSWORD = "";

static const int   START_LIVES      = 3;
static const uint32_t FIRE_COOLDOWN = 1000;  // ms between shots
static const uint32_t STUN_MS       = 700;   // motors stop after a hit
static const uint32_t SHIELD_MS     = 2000;  // no new hits counted for this long
static const uint32_t FAILSAFE_MS   = 300;   // brake if the phone goes quiet

static const bool  INVERT_LEFT  = false;     // flip if a track runs backwards
static const bool  INVERT_RIGHT = false;
static const int   MIN_DUTY     = 330;       // of 1023: below this N20s just hum
static const float TURN_GAIN    = 0.7f;      // how hard sideways stick turns
static const int   RAMP_STEP    = 60;        // duty change per 10 ms (gearbox friendly)

static const float BAT_WARN_V   = 3.45f;
static const float BAT_CUT_V    = 3.30f;

// ======================= pins (ESP32-C3 SuperMini) =========================
// Avoid GPIO2, 8, 9 (boot strapping). GPIO8 is the blue on-board LED.
static const int PIN_AIN1  = 4;   // DRV8833 AIN1 -> left motor (AOUT1/AOUT2)
static const int PIN_AIN2  = 5;   // DRV8833 AIN2
static const int PIN_BIN1  = 6;   // DRV8833 BIN1 -> right motor (BOUT1/BOUT2)
static const int PIN_BIN2  = 7;   // DRV8833 BIN2
static const int PIN_IR_TX = 10;  // base of the S8050 transistor (through 1 kOhm)
static const int PIN_IR_RX = 3;   // TSOP38238 OUT (active low)
static const int PIN_BAT   = 1;   // battery through a 100k/100k divider (ADC1)
static const int PIN_LIFE[3] = {0, 20, 21};  // three life LEDs (330 Ohm each)
static const int PIN_STATUS_LED = 8;         // on-board LED, LOW = on

// LEDC channels: 0..3 share timers 0..1 (motors, 20 kHz), 4 uses timer 2 (IR, 38 kHz)
static const uint32_t MOTOR_FREQ = 20000;
static const uint8_t  MOTOR_RES  = 10;
static const int      MAXD       = 1023;
static const uint32_t IR_FREQ    = 38000;
static const uint8_t  IR_RES     = 8;
static const int      IR_DUTY    = 85;  // about 1/3 duty carrier

// ======================= state ===========================================
static uint8_t  myId = 1;
static char     myName[16];
static int      lives = START_LIVES;
static bool     dead = false;
static uint32_t lastShotMs = 0, stunUntil = 0, shieldUntil = 0;
static uint8_t  lastShooter = 0;
static bool     hitFlag = false;     // reported to the phone once
static float    batV = 4.0f;
static bool     batLow = false, batCut = false;

static int  joyX = 0, joyY = 0;      // -100..100 from the phone
static bool fireHeld = false, fireWas = false;
static uint32_t lastCmdMs = 0;
static int  curL = 0, curR = 0;      // current duty, -1023..1023

WebServer http(80);
WiFiServer wsServer(81);
WiFiClient wsClient;
static bool wsOpen = false;
static uint8_t wsBuf[256];
static size_t  wsLen = 0;

// ======================= IR receive (ISR) =================================
// Sony-like timing: 2.4 ms header mark, then 16 bits, each a 1.2 ms (1) or
// 0.6 ms (0) mark followed by a 0.6 ms space. LSB first.
// Frame: low byte = shooter ID, high byte = bitwise NOT of the ID.
static volatile uint32_t irLastEdge = 0;
static volatile int      irBit = -1;
static volatile uint16_t irData = 0;
static volatile uint16_t irFrame = 0;
static volatile bool     irReady = false;
static volatile bool     irTxActive = false;

void IRAM_ATTR irIsr() {
  uint32_t now = micros();
  uint32_t dt = now - irLastEdge;
  irLastEdge = now;
  if (irTxActive) { irBit = -1; return; }
  if (digitalRead(PIN_IR_RX)) {          // rising edge: a mark just ended
    if (dt > 2000 && dt < 2900) { irBit = 0; irData = 0; return; }
    if (irBit < 0) return;
    if (dt > 350 && dt < 900) {
      // 0 bit
    } else if (dt >= 900 && dt < 1500) {
      irData |= (1u << irBit);
    } else { irBit = -1; return; }
    irBit = irBit + 1;
    if (irBit == 16) { irFrame = irData; irReady = true; irBit = -1; }
  } else {                               // falling edge: a space just ended
    if (dt > 1000) irBit = -1;            // long gap: not inside a frame
  }
}

// ======================= IR transmit ======================================
static inline void irMark(uint32_t us)  { ledcWrite(PIN_IR_TX, IR_DUTY); delayMicroseconds(us); }
static inline void irSpace(uint32_t us) { ledcWrite(PIN_IR_TX, 0);       delayMicroseconds(us); }

void sendShot() {
  uint16_t f = myId | ((uint16_t)((uint8_t)~myId) << 8);
  irTxActive = true;
  for (int rep = 0; rep < 2; rep++) {
    irMark(2400); irSpace(600);
    for (int i = 0; i < 16; i++) { irMark((f >> i) & 1 ? 1200 : 600); irSpace(600); }
    irSpace(12000);   // TSOP needs a long gap after the 2.4 ms header burst
  }
  ledcWrite(PIN_IR_TX, 0);
  irTxActive = false;
}

// ======================= motors ===========================================
// Slow-decay drive (one input held high, PWM on the other): smoother speed
// control at low duty than coasting PWM.
void setMotor(int in1, int in2, int duty) {
  duty = constrain(duty, -MAXD, MAXD);
  if (duty > 0)      { ledcWrite(in1, MAXD); ledcWrite(in2, MAXD - duty); }
  else if (duty < 0) { ledcWrite(in1, MAXD + duty); ledcWrite(in2, MAXD); }
  else               { ledcWrite(in1, MAXD); ledcWrite(in2, MAXD); }  // brake
}

void applyMotors(int l, int r) {
  setMotor(PIN_AIN1, PIN_AIN2, INVERT_LEFT ? -l : l);
  setMotor(PIN_BIN1, PIN_BIN2, INVERT_RIGHT ? -r : r);
}

static int toDuty(int pct) {         // -100..100 -> duty with a dead-band jump
  if (abs(pct) < 3) return 0;
  int d = map(abs(pct), 3, 100, MIN_DUTY, MAXD);
  return pct > 0 ? d : -d;
}

static int rampTo(int cur, int target) {
  if (target == 0) return 0;          // stopping is immediate (brake)
  if (cur < target) return min(cur + RAMP_STEP, target);
  if (cur > target) return max(cur - RAMP_STEP, target);
  return cur;
}

void driveTick() {
  uint32_t now = millis();
  int tl = 0, tr = 0;
  bool allowed = !dead && !batCut && (now >= stunUntil) && (now - lastCmdMs < FAILSAFE_MS) && wsOpen;
  if (allowed) {
    int x = abs(joyX) < 8 ? 0 : joyX;   // stick dead zone
    int y = abs(joyY) < 8 ? 0 : joyY;
    float l = y + x * TURN_GAIN, r = y - x * TURN_GAIN;
    float m = max(fabsf(l), fabsf(r));
    if (m > 100) { l = l * 100 / m; r = r * 100 / m; }
    tl = toDuty((int)l); tr = toDuty((int)r);
    if (batLow) { tl = tl * 7 / 10; tr = tr * 7 / 10; }
  }
  curL = rampTo(curL, tl);
  curR = rampTo(curR, tr);
  applyMotors(curL, curR);
}

// ======================= battle logic =====================================
void handleHits() {
  if (!irReady) return;
  noInterrupts(); uint16_t f = irFrame; irReady = false; interrupts();
  uint8_t id = f & 0xFF, chk = f >> 8;
  if ((uint8_t)~id != chk) return;          // noise
  if (id == myId) return;                   // own shot bouncing off a wall
  uint32_t now = millis();
  if (dead || now < shieldUntil) return;
  lives--; lastShooter = id; hitFlag = true;
  stunUntil = now + STUN_MS; shieldUntil = now + SHIELD_MS;
  Serial.printf("HIT by tank %02X, lives %d\n", id, lives);
  if (lives <= 0) { lives = 0; dead = true; Serial.println("DESTROYED"); }
}

void handleFire() {
  uint32_t now = millis();
  bool pressed = fireHeld && wsOpen && (now - lastCmdMs < FAILSAFE_MS);
  if (pressed && !fireWas && !dead && !batCut && now - lastShotMs >= FIRE_COOLDOWN) {
    lastShotMs = now;
    sendShot();
    Serial.println("FIRE");
  }
  fireWas = pressed;
}

void respawn() {
  lives = START_LIVES; dead = false;
  shieldUntil = millis() + SHIELD_MS;
  Serial.println("RESPAWN");
}

void ledsTick() {
  uint32_t now = millis();
  bool blinkFast = (now / 120) % 2, blinkSlow = (now / 400) % 2;
  for (int i = 0; i < 3; i++) {
    bool on;
    if (dead)                  on = blinkSlow;
    else if (now < shieldUntil) on = (i < lives) && blinkFast;
    else                       on = (i < lives);
    digitalWrite(PIN_LIFE[i], on);
  }
  // status LED: solid when a phone is driving, slow blink when waiting
  bool st = wsOpen ? true : blinkSlow;
  digitalWrite(PIN_STATUS_LED, st ? LOW : HIGH);
}

void batteryTick() {
  static uint32_t last = 0;
  if (millis() - last < 500) return;
  last = millis();
  float v = analogReadMilliVolts(PIN_BAT) * 2.0f / 1000.0f;
  batV = batV * 0.8f + v * 0.2f;
  batLow = batV < BAT_WARN_V;
  if (batV < BAT_CUT_V) batCut = true;
  else if (batV > BAT_CUT_V + 0.15f) batCut = false;   // hysteresis
}

// ======================= tiny WebSocket server ============================
// Just enough of RFC 6455 for one phone: text frames under 126 bytes,
// ping/pong and close. Keeps the sketch free of extra libraries.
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
  // "x,y,f" e.g. "35,-80,1"   |   "R" = respawn
  if (msg[0] == 'R') { if (dead) respawn(); return; }
  int x, y, f;
  if (sscanf(msg, "%d,%d,%d", &x, &y, &f) == 3) {
    joyX = constrain(x, -100, 100);
    joyY = constrain(y, -100, 100);
    fireHeld = f != 0;
    lastCmdMs = millis();
  }
}

void wsPoll() {
  if (wsServer.hasClient()) {             // newest phone takes over
    WiFiClient c = wsServer.accept();
    if (wsHandshake(c)) {
      if (wsClient) wsClient.stop();
      wsClient = c; wsOpen = true; wsLen = 0;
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
  if (wsLen == sizeof(wsBuf)) wsLen = 0;   // garbage, start over
}

void statusTick() {
  static uint32_t last = 0;
  if (!wsOpen || millis() - last < 200) return;
  last = millis();
  uint32_t now = millis();
  int reload = (now - lastShotMs < FIRE_COOLDOWN) ? 1 : 0;
  char js[120];
  int n = snprintf(js, sizeof(js),
                   "{\"id\":\"%02X\",\"l\":%d,\"d\":%d,\"h\":%d,\"by\":\"%02X\",\"b\":%.2f,\"lo\":%d,\"r\":%d}",
                   myId, lives, dead ? 1 : 0, hitFlag ? 1 : 0, lastShooter, batV, batLow ? 1 : 0, reload);
  hitFlag = false;
  wsSend(0x1, js, n);
}

// ======================= controller page ==================================
// The HTML/JS lives in page.h


// ======================= setup / loop =====================================
void setup() {
  Serial.begin(115200);

  // motors off first thing
  ledcAttachChannel(PIN_AIN1, MOTOR_FREQ, MOTOR_RES, 0);
  ledcAttachChannel(PIN_AIN2, MOTOR_FREQ, MOTOR_RES, 1);
  ledcAttachChannel(PIN_BIN1, MOTOR_FREQ, MOTOR_RES, 2);
  ledcAttachChannel(PIN_BIN2, MOTOR_FREQ, MOTOR_RES, 3);
  applyMotors(0, 0);
  ledcAttachChannel(PIN_IR_TX, IR_FREQ, IR_RES, 4);
  ledcWrite(PIN_IR_TX, 0);

  for (int i = 0; i < 3; i++) { pinMode(PIN_LIFE[i], OUTPUT); digitalWrite(PIN_LIFE[i], HIGH); }
  pinMode(PIN_STATUS_LED, OUTPUT);
  pinMode(PIN_IR_RX, INPUT_PULLUP);
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_BAT, ADC_11db);

  // ID from the chip's MAC, 1..254 (0 and 255 never used)
  uint8_t mac[6];
  esp_read_mac(mac, ESP_MAC_WIFI_STA);
  myId = (uint8_t)(1 + ((mac[3] ^ mac[4] ^ mac[5]) % 254));
  snprintf(myName, sizeof(myName), "MiniTank-%02X", myId);
  Serial.printf("\n%s  (ID %02X)\n", myName, myId);

  bool home = strlen(HOME_SSID) > 0;
  if (home) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(HOME_SSID, HOME_PASSWORD);
    Serial.print("joining Wi-Fi");
    for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) { delay(250); Serial.print('.'); }
    Serial.println();
    if (WiFi.status() != WL_CONNECTED) { Serial.println("could not join, starting own network"); home = false; }
  }
  if (!home) {
    WiFi.mode(WIFI_AP);
    int ch = 1 + (myId % 3) * 5;          // spread tanks over channels 1, 6 and 11
    WiFi.softAP(myName, AP_PASSWORD, ch, 0, 2);
    Serial.printf("network %s, password %s, open http://%s\n", myName, AP_PASSWORD,
                  WiFi.softAPIP().toString().c_str());
  } else {
    Serial.printf("open http://%s or http://minitank-%02x.local\n", WiFi.localIP().toString().c_str(), myId);
  }
  // Many SuperMini boards connect better with lower TX power (often reported fix)
  WiFi.setTxPower(WIFI_POWER_8_5dBm);

  char host[16]; snprintf(host, sizeof(host), "minitank-%02x", myId);
  MDNS.begin(host);

  http.on("/", []() { http.send(200, "text/html", PAGE); });
  http.onNotFound([]() { http.sendHeader("Location", "/"); http.send(302, "text/plain", ""); });
  http.begin();
  wsServer.begin();
  wsServer.setNoDelay(true);

  attachInterrupt(digitalPinToInterrupt(PIN_IR_RX), irIsr, CHANGE);

  delay(300);
  for (int i = 0; i < 3; i++) digitalWrite(PIN_LIFE[i], LOW);
}

void loop() {
  http.handleClient();
  wsPoll();
  handleHits();
  handleFire();
  batteryTick();

  static uint32_t lastDrive = 0;
  if (millis() - lastDrive >= 10) { lastDrive = millis(); driveTick(); }

  ledsTick();
  statusTick();
  delay(1);
}
