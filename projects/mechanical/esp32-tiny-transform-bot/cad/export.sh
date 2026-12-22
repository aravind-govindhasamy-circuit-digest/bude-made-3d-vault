#!/usr/bin/env bash
# Render every printable part of box_bot.scad to ../stl/ and a preview picture to ../renders/
# Needs OpenSCAD 2021.01 or newer on PATH.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../stl ../renders
for p in hull lid motor_cap wheel tyre skid_front skid_rear cage_bar; do
  echo "rendering $p"
  openscad -q -o "../stl/box_bot_${p}.stl" -D "part=\"${p}\"" box_bot.scad
done
python3 stl_to_binary.py ../stl/*.stl
xvfb-run -a openscad -q -o ../renders/box_bot_assembly.png --imgsize=1400,900 --viewall --autocenter \
  --camera=0,0,0,55,0,30,0 --colorscheme=Tomorrow -D 'part="assembly"' box_bot.scad || true
xvfb-run -a openscad -q -o ../renders/box_bot_assembly_rear.png --imgsize=1400,900 --viewall --autocenter \
  --camera=0,0,0,60,0,215,0 --colorscheme=Tomorrow -D 'part="assembly"' box_bot.scad || true
echo "done: $(ls ../stl | wc -l) files in stl/"
