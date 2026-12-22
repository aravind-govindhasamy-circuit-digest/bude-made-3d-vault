# LiteWing Dogfight

A 3D dogfight in the browser. You hold a [LiteWing](https://circuitdigest.com/wiki/litewing/) drone board in your hand and tilt it to steer. The LiteWing makes its own Wi-Fi and serves the game, so no internet is needed. **The LiteWing is only the controller here. It does not fly.**

You can also play with the keyboard, without a LiteWing.

## Take the propellers off first

Pull all four propellers off before you flash or power the board. The firmware holds the motor pins off, but it has never run on a real LiteWing.

**Never flash the original Skyflight project on a LiteWing.** Its fire button and sensor pins, GPIO 4 and 5, are motor outputs on a LiteWing.

## Play on your computer

```bash
npm start
```

Open http://localhost:3000/projects/mechanical/litewing-dogfight/ and press **Fly**.

| | Keyboard | LiteWing | Phone touch |
|---|---|---|---|
| Steer | W A S D or arrows (W climbs) | Tilt | Drag on the left half |
| Fire | Space or F | Hold BOOT | Hold the right half |
| Barrel roll (bullets miss you) | Q / E | Double-press BOOT | Double-tap the right half |
| Pause / sound / level the tilt | P / M / C | | |

## Parts

| Part | Note |
|---|---|
| LiteWing | Its MPU6050 motion sensor and BOOT button are all you need |
| USB-C data cable | Not a charge-only one |
| Push button (optional) | BOOT is tiny. Wire a bigger button from **GPIO 13** to **GND** on the header. No resistor |

## Put it on the LiteWing

1. Take the propellers off.
2. Install [PlatformIO](https://platformio.org/), plug the LiteWing in and switch it on.
3. In the `firmware` folder, run:

```bash
pio run -t upload
```

4. If the upload does not start, hold BOOT, tap RESET, let go of BOOT, and try again.
5. Lay the board flat and still, and tap RESET. It measures the sensor for 2 seconds. Do not hold BOOT while it starts.
6. Join the Wi-Fi **LiteWing-Dogfight**, password **dogfight123**, and open http://192.168.4.1.
7. Tilt the board and watch the dot in the menu. If it moves the wrong way, tick the boxes next to it. The browser remembers them.

Your laptop loses its internet while it is on the LiteWing's Wi-Fi. To avoid that, copy `include/secrets.example.h` to `include/secrets.h` and fill in your own Wi-Fi. Git ignores that file.

With the Arduino IDE instead: install the WebSockets library by Markus Sattler, run `python embed_game.py` in `firmware`, and put `src` and `include` files in one sketch folder with `main.cpp` renamed to `.ino`. Board "ESP32S3 Dev Module", USB CDC On Boot **Disabled**, partition scheme "Huge APP".

## Make it a drone again

1. Open the [LiteWing flasher](https://circuit-digest.github.io/LiteWing-Flasher/) in Chrome or Edge.
2. Choose the latest firmware, connect the LiteWing, and flash. If it fails partway, press Erase and try again.
3. Calibrate it before you fly, then put the propellers back on. CircuitDigest has [a flashing guide](https://circuitdigest.com/articles/flashing-litewing-firmware) and [a calibration guide](https://circuitdigest.com/articles/litewing-calibration).

## Credit, and what is whose

This is a remix of [Skyflight Dogfight Game by Schematik](https://www.schematik.io/projects/skyflight-dogfight-game-axtz). Schematik's terms say that anyone can view and remix a published project, but its page states no open-source licence and its footer says all rights reserved. So the parts of `firmware/src/main.cpp`, `firmware/include/tilt.h` and `firmware/include/web_assets.h` that come from it stay Schematik's, and the MIT line in this repo's `package.json` does not cover them.

What we changed in the board code:

- Motor pins held low from the start, and locked.
- LiteWing's own sensor pins (SDA 11, SCL 10) and sensor direction, BOOT as the fire button.
- Skyflight needs a board with 8 MB of PSRAM. LiteWing uses GPIO 35 to 37 for its positioning module, and an ESP32-S3 with 8 MB of PSRAM keeps those pins for itself, so LiteWing cannot have it. We left out the two jobs that need it, building islands and planning the enemies, and the browser does them here.

The game page in `game/` (islands, planes, rules, sounds) is our own. Skyflight's page, art and 134 sounds are not in this repo. [Three.js](https://threejs.org/) r160 is in `game/vendor` under its MIT licence.

### Skyflight's full game on a LiteWing

You can try Schematik's own game with this firmware. It is untested.

1. On [its page](https://www.schematik.io/projects/skyflight-dogfight-game-axtz), press **Download source ZIP**.
2. Copy `src/web_assets_0.cpp` to `src/web_assets_7.cpp` into a new folder `firmware/skyflight/`. Git ignores it, so it does not get published from here.
3. Run `pio run -e skyflight -t upload`.

By Schematik's notes, without the island builder it flies over open sea and the enemies follow the page's simpler rules. It should just fit in the 3 MB app space.

## Tested, and not tested

| | |
|---|---|
| Tested | Game rules and tilt maths, by `node test/sim.test.mjs` and `test/tilt_test.cpp`. The page in headless Chromium, with the keyboard and with a made-up board sending tilt. The files packed for the board load with no internet |
| Not tested | Any real LiteWing. The firmware is not compiled with the ESP32 tools, only syntax-checked against stand-in headers. Real phones, real graphics cards, sound |
| Needs a look on the board | Tilt directions (worked out from CircuitDigest's Betaflight guide). Flash size, which CircuitDigest does not publish, so the build assumes 4 MB. http://192.168.4.1/stats shows the real size |

## Where the LiteWing facts come from

- Sensor pins and free header pins: [LiteWing wiki](https://circuitdigest.com/wiki/litewing/)
- Motor pins 3, 4, 5, 6 and the sensor's 270 degree turn: [CircuitDigest's Betaflight guide](https://circuitdigest.com/tutorial/how-to-connect-the-litewing-esp32-drone-betaflight). The same motor pins are in [Espressif's ESP-Drone](https://docs.espressif.com/projects/espressif-esp-drone/en/latest/hardware.html), which LiteWing's firmware is built on
- BOOT is GPIO 0 on every ESP32-S3
