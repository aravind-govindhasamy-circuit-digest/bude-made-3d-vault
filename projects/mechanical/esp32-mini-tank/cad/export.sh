#!/usr/bin/env bash
# Render every printable part of mini_tank.scad to ../stl/
# Needs OpenSCAD 2021.01 or newer on PATH.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../stl
for p in hull deck turret sprocket idler road_wheel link link_set assembly; do
  echo "rendering $p"
  out="../stl/tank_${p}.stl"; [ "$p" = assembly ] && out="../stl/tank_assembly_preview.stl"
  openscad -q -o "$out" -D "part=\"${p}\"" mini_tank.scad
done
python3 stl_to_binary.py ../stl/*.stl
echo "done: $(ls ../stl | wc -l) files in stl/"
