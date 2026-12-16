# BOX Tank: milestone 1 bench test

Goal: prove the tank drives from the phone and **stops by itself** when the
signal is lost, before any chassis exists. Do it on the desk with the motors
loose or the wheels off the ground.

Firmware: [firmware/box_tank](firmware/box_tank/). It compiles, but it has
never run on hardware, so go step by step.

## You need

- ESP32-S3-BOX-3 on its DOCK
- TB6612FNG module
- 2x N20 motors, with leads soldered on
- Power bank, a short USB-A to USB-C cable, and a cut USB-A pigtail (red = 5 V, black = GND)
- 1000 uF 10 V capacitor
- Dupont jumpers and a multimeter

## 1. Flash (BOX on USB, nothing else wired)

1. Plug the BOX into your PC by its own USB-C port.
2. Build and flash:
   - PlatformIO: `pio run -t upload` from `firmware/box_tank`.
   - Arduino IDE: open `box_tank.ino` and pick these settings. Board "ESP32S3
     Dev Module", Flash Size 16MB, PSRAM "OPI PSRAM", USB CDC On Boot
     "Enabled". Then upload.
3. If upload won't start, hold the BOOT (config) button, tap reset, release
   BOOT, and upload again.
4. Open the serial monitor at 115200. You should see `BoxTank-XX (ID XX)` and
   the Wi-Fi name and password.
5. The BOX screen stays dark or blank. That's expected in this milestone.

**Pass:** the serial port prints the network name.

## 2. Phone page (still no motors)

1. On your phone, join Wi-Fi `BoxTank-XX`, password `battle123`.
2. Open `http://192.168.4.1`. The top bar should say "connected" and
   `BOX Tank XX`.
3. Move the joystick. The `L` and `R` numbers should change, and the serial
   port should say `driving`.
4. Let go of the stick. L and R go back to 0.

**Pass:** the numbers follow the stick.

## 3. Wire the driver (power OFF)

Unplug everything. Then wire:

| DOCK pin | TB6612 |
|---|---|
| GPIO 10 | PWMA |
| GPIO 11 | AIN1 |
| GPIO 12 | AIN2 |
| GPIO 13 | PWMB |
| GPIO 14 | BIN1 |
| GPIO 21 | BIN2 |
| 3V3 | VCC **and** STBY |
| GND | GND |

- Left motor to A01/A02, right motor to B01/B02.
- Pigtail red to VM, black to GND, with the 1000 uF across VM and GND
  (stripe to GND).
- The BOX, TB6612 and pigtail grounds must all join.

Check before power:
- With the meter, check there's no short between VM and GND, or between 3V3
  and GND.
- Check that nothing goes to GPIO 19, 20, 43 or 44.

## 4. Drive test (motors loose or wheels in the air)

1. Plug the BOX's DOCK into power bank port 1, and the pigtail into port 2.
2. Reconnect the phone page. Push the stick up a little.
   - Both motors should turn the same way, slowly.
   - If one turns backwards, set `INVERT_LEFT` or `INVERT_RIGHT` to `true`.
   - If the sides are swapped, set `SWAP_SIDES`.
3. Push the stick fully up, then fully down, then left and right. Turning
   should spin the motors in opposite directions.
4. If the motors only hum at small stick moves, raise `MIN_DUTY`.
5. If the BOX resets on hard starts, lower `RAMP_STEP`.

**Pass:** smooth both ways, no resets.

## 5. Signal-loss stop (the important one)

Do each of these with the stick held forward and the motors running. Each one
should brake the motors within about a third of a second, and the serial port
should print `FAILSAFE`:

1. Turn the phone's Wi-Fi off.
2. Lock the phone.
3. Switch to another app.
4. Close the browser tab.
5. Walk out of range.
6. Unplug the BOX's USB power.
   - The motors should stop, because the TB6612 has no logic power.
   - Then plug it back in. The motors must **not** start by themselves on boot.

**Pass:** all six stop.

## 6. Power bank check

1. Run both motors hard for 2 minutes. Feel the TB6612; warm is fine, too hot
   to touch is not.
2. Let the tank sit idle for 5 minutes. Does the bank turn itself off? If yes,
   turn on its low-current mode.

Write down anything odd (resets, a motor that's weaker, the bank cutting out)
and send it to me. That decides milestone 2.
