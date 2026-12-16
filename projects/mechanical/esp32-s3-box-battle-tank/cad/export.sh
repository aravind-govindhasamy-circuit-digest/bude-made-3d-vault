#!/usr/bin/env bash
# Render every printable part of box_tank.scad to ../stl/ and a preview picture to ../renders/
# Needs OpenSCAD 2021.01 or newer on PATH.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../stl ../renders
for p in hull deck turret motor_cap sprocket idler road_wheel top_roller sleeve_set link link_set wheel_set; do
  echo "rendering $p"
  openscad -q -o "../stl/box_tank_${p}.stl" -D "part=\"${p}\"" box_tank.scad
done
python3 stl_to_binary.py ../stl/*.stl
xvfb-run -a openscad -q -o ../renders/box_tank_assembly.png --imgsize=1400,900 --viewall --autocenter \
  --camera=0,0,0,60,0,215,0 --colorscheme=Tomorrow -D 'part="assembly"' box_tank.scad || true
echo "done: $(ls ../stl | wc -l) files in stl/"
