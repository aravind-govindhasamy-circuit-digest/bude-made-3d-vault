"""Packs ../index.html and ../game into src/web_assets_game.cpp, so the board can serve the game
with no internet and no file system upload. PlatformIO runs this before each build.
For the Arduino IDE, run it yourself first:  python embed_game.py
"""
import gzip
import os

try:
    Import("env")  # noqa: F821 - given by PlatformIO
    HERE = env["PROJECT_DIR"]  # noqa: F821
except NameError:
    HERE = os.path.dirname(os.path.abspath(__file__))

GAME = os.path.dirname(os.path.abspath(HERE))
FILES = ["index.html", "game/style.css", "game/main.js", "game/sim.js", "game/controller.js",
         "game/vendor/three.module.min.js", "game/vendor/three.LICENSE.txt"]


def build():
    out = ["// Made by embed_game.py. Do not edit.", '#include "web_assets.h"', ""]
    table, total = [], 0
    for n, name in enumerate(FILES):
        with open(os.path.join(GAME, name), "rb") as f:
            data = f.read()
        if name == "index.html":  # tells the page that it comes from the board
            data = data.replace(b"<head>", b"<head>\n  <script>window.LITEWING_BOARD = true</script>", 1)
        data = gzip.compress(data, 9, mtime=0)
        total += len(data)
        rows = [",".join(str(b) for b in data[i:i + 32]) for i in range(0, len(data), 32)]
        out.append("static const uint8_t F%d[] = {\n%s};" % (n, ",\n".join(rows)))
        out.append("static const WebPart P%d[] = {{F%d, sizeof F%d}};" % (n, n, n))
        table.append('  {"/%s.gz", P%d, 1, sizeof F%d},' % (name, n, n))
    out += ["", "const WebAsset WEB_ASSETS[] = {"] + table + ["};", "const int WEB_ASSET_COUNT = %d;" % len(FILES), ""]
    text = "\n".join(out)
    target = os.path.join(HERE, "src", "web_assets_game.cpp")
    if os.path.exists(target):
        with open(target) as f:
            if f.read() == text:
                return
    with open(target, "w") as f:
        f.write(text)
    print("Game packed: %d files, %d KB" % (len(FILES), total // 1024))


build()
