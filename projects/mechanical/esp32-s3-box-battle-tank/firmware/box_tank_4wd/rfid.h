// RFID-RC522 reader for the 4WD chassis variant (see ../../CHASSIS-4WD.md)
// ---------------------------------------------------------------------------
// The RC522 runs on 3.3 V only. Its SPI goes to the DOCK's free header pins:
//   SDA (chip select) -> GPIO 9   (PMOD2, J5)
//   SCK               -> GPIO 40  (PMOD1, J2)
//   MOSI              -> GPIO 41  (PMOD1, J2)
//   MISO              -> GPIO 42  (PMOD1, J2)
//   RST               -> 3V3 (no pin left; the library does a soft reset instead)
//   IRQ               -> not connected
// Needs the "MFRC522" library by GithubCommunity, version 1.4.x
// (PlatformIO pulls it from platformio.ini; Arduino IDE: Library Manager).
//
// What a card does in the game isn't decided yet. For now the tank prints each
// new card's ID on the serial port and serves the last one at /card.
#pragma once
#include <Arduino.h>
#include <SPI.h>
#include <MFRC522.h>

static const int PIN_RFID_SS   = 9;
static const int PIN_RFID_SCK  = 40;
static const int PIN_RFID_MOSI = 41;
static const int PIN_RFID_MISO = 42;

static MFRC522  rfid(PIN_RFID_SS, MFRC522::UNUSED_PIN);
static bool     rfidOk = false;
static char     rfidLast[24] = "";              // last card ID as hex, "" if none yet
static uint32_t rfidLastMs = 0;                 // when it was read (millis)

static void rfidBegin() {
  SPI.begin(PIN_RFID_SCK, PIN_RFID_MISO, PIN_RFID_MOSI, PIN_RFID_SS);
  rfid.PCD_Init();
  byte v = rfid.PCD_ReadRegister(MFRC522::VersionReg);
  // 0x91 / 0x92 are genuine chips, 0x88 and 0x12 are common clones. 0x00 or 0xFF
  // means no answer: check the wires and that the reader has 3.3 V.
  rfidOk = (v != 0x00 && v != 0xFF);
  Serial.printf("RC522: version 0x%02X%s\n", v, rfidOk ? "" : " (no reader found, check wiring)");
}

// Call often from loop(). Reads at most 10 times a second so driving stays smooth.
static void rfidTick() {
  static uint32_t lastPoll = 0;
  if (!rfidOk || millis() - lastPoll < 100) return;
  lastPoll = millis();
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  char buf[24]; size_t n = 0;
  for (byte i = 0; i < rfid.uid.size && n + 3 < sizeof(buf); i++)
    n += snprintf(buf + n, sizeof(buf) - n, "%02X", rfid.uid.uidByte[i]);
  rfid.PICC_HaltA();
  if (strcmp(buf, rfidLast) != 0 || millis() - rfidLastMs > 2000)
    Serial.printf("card: %s\n", buf);
  strncpy(rfidLast, buf, sizeof(rfidLast) - 1);
  rfidLastMs = millis();
}

static String rfidJson() {
  String age = rfidLast[0] ? String((millis() - rfidLastMs) / 1000) : String("null");
  return String("{\"reader\":") + (rfidOk ? "true" : "false") + ",\"card\":\"" + rfidLast +
         "\",\"seconds_ago\":" + age + "}";
}
