#!/usr/bin/env node
// Writes ../parts.json for the shared parts viewer (projects/mechanical/viewer/?project=esp32-s3-box-battle-tank).
//   node cad/parts-json.mjs
//
// It says where every printed STL sits in the finished tank, how far it moves out in the exploded
// view, and what goes on the print plates.
// ponytail: the sizes below are copied by hand from box_tank.scad (OpenSCAD isn't needed to run
// this). Change a size in the SCAD, change it here, and re-run. Upgrade path: echo() the placements
// from box_tank.scad in export.sh and drop this copy.
import { writeFileSync } from 'node:fs';

const D = Math.PI / 180;
const sin = (a) => Math.sin(a * D), cos = (a) => Math.cos(a * D);

// ---- sizes, as in box_tank.scad ----------------------------------------------------------------
const pitch = 10, teeth = 10, R = pitch / (2 * sin(180 / teeth)), links = 40;
const knuck_d = 4.2, link_w = 24, plate_t = 2, grouser = 1.2, tooth_w = 8;
const axle_z = R + knuck_d / 2 + plate_t + grouser;                 // track_out
const wheelbase = (links * pitch - 2 * Math.PI * R) / 2;
const wall = 4, in_w = 82, y_out = (in_w + 2 * wall) / 2;
const x_rear = -22, z_floor = 9, z_bank = z_floor + 2.4, z_top = 45, deck_t = 3;
const n20_w = 12.4, n20_h = 10.4, n20_len = 26;
const gap_w = 0.8, y_tc = y_out + 1.2 + link_w / 2, woff = y_tc - tooth_w / 2 - y_out;
const rw_z = plate_t + grouser + knuck_d + 9;                       // rw_r = 9
const rw_x = [0, 1, 2, 3, 4].map((i) => 28 + i * (wheelbase - 56) / 4);
const tr_z = axle_z + R - knuck_d / 2 - 5;                          // tr_r = 5
const tr_x = [wheelbase / 3, 2 * wheelbase / 3];
const bank = [148, 74, 15.3];
const box_w = 71 + 4, box_h = 70 + 4, box_d = 57 + 4, box_tilt = 15;  // measured + 2 x box_gap
const tb_l = 30, tb_w = 20;
const cam = [25, 47.6, 39.6], cam_gap = 2, cam_d = cam[0] + 2 * cam_gap;
const turret_l = Math.max(56, Math.ceil(8 + cam_d + 1 + 7 + 11 / 2 + 0.5)), turret_h = 26;
const turret_x = wheelbase + 20 - turret_l / 2;
const tb_x = turret_x - 5;
const cradle_x = Math.max(24, x_rear + 4 + box_d / 2 + 2);
const cradle_lift = (box_d / 2 + 3.5) * sin(box_tilt);

// ---- 4x4 matrices, OpenSCAD order (the last one applies first) ------------------------------------
const mul = (a, b) => {
  const r = Array(16).fill(0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j];
  return r;
};
const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1];
const RX = (a) => [1, 0, 0, 0, 0, cos(a), -sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, 1];
const RY = (a) => [cos(a), 0, sin(a), 0, 0, 1, 0, 0, -sin(a), 0, cos(a), 0, 0, 0, 0, 1];
const M = (...ms) => ms.reduce(mul);
const out = (m) => [0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3].map((r) => +m[r * 4 + c].toFixed(4)));  // column-major for three.js
const r1 = (v) => v.map((n) => +n.toFixed(1));

// a wheel on the outside of side s, its wall face `off` out from the hull (on_side in the SCAD)
const onSide = (x, z, s, off = woff) => M(T(x, s * (y_out + off), z), RX(s * -90));
const SIDES = [1, -1];
const inst = (m, explode = [0, 0, 0]) => ({ m: out(m), explode: r1(explode) });

// track_pt() and track_loop() from the SCAD
function trackPt(s0) {
  const seg = Math.PI * R, s = s0 % (links * pitch), deg = (v) => (v / R) * 180 / Math.PI;
  if (s < wheelbase) return [s, R];
  if (s < wheelbase + seg) return [wheelbase + R * sin(deg(s - wheelbase)), R * cos(deg(s - wheelbase))];
  if (s < 2 * wheelbase + seg) return [wheelbase - (s - wheelbase - seg), -R];
  return [-R * sin(deg(s - 2 * wheelbase - seg)), -R * cos(deg(s - 2 * wheelbase - seg))];
}
const trackLinks = (s) => Array.from({ length: links }, (_, i) => {
  const p0 = trackPt(i * pitch), p1 = trackPt((i + 1) * pitch);
  const a = Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]) / D;
  return inst(M(T(p0[0], s * y_tc, axle_z + p0[1]), RY(a), RX(180), T(0, 0, -(plate_t + knuck_d / 2))), [0, s * 70, 0]);
});

// ---- printed parts in the finished tank ----------------------------------------------------------
const parts = [
  { id: 'hull', name: 'Hull', file: 'box_tank_hull.stl', color: '#556b2f',
    instances: [inst(T(0, 0, z_floor))] },                                         // exported floor-down
  { id: 'deck', name: 'Deck', file: 'box_tank_deck.stl', color: '#6b8e23',
    instances: [inst(T(0, 0, z_top), [0, 0, 60])] },
  { id: 'turret', name: 'Turret', file: 'box_tank_turret.stl', color: '#bdb76b',
    instances: [inst(T(turret_x, 0, z_top + deck_t), [0, 0, 120])] },
  { id: 'motor_cap', name: 'Motor cap', file: 'box_tank_motor_cap.stl', color: '#5f6368',
    instances: SIDES.map((s) => inst(M(T(wheelbase, s * 30, axle_z - n20_h / 2), RX(180), T(0, 0, -(n20_h + 2.5))), [0, 0, 32])) },
  { id: 'sprocket', name: 'Drive sprocket', file: 'box_tank_sprocket.stl', color: '#f28c28', note: 'Spare: both are on the Wheel set plate',
    instances: SIDES.map((s) => inst(onSide(wheelbase, axle_z, s, gap_w), [0, s * 38, 0])) },
  { id: 'idler', name: 'Idler', file: 'box_tank_idler.stl', color: '#f28c28', note: 'Spare: both are on the Wheel set plate',
    instances: SIDES.map((s) => inst(onSide(0, axle_z, s), [0, s * 38, 0])) },
  { id: 'road_wheel', name: 'Road wheel', file: 'box_tank_road_wheel.stl', color: '#f28c28', note: 'Spare: all 10 are on the Wheel set plate',
    instances: SIDES.flatMap((s) => rw_x.map((x) => inst(onSide(x, rw_z, s), [0, s * 38, 0]))) },
  { id: 'top_roller', name: 'Top roller', file: 'box_tank_top_roller.stl', color: '#f28c28', note: 'Spare: all 4 are on the Wheel set plate',
    instances: SIDES.flatMap((s) => tr_x.map((x) => inst(onSide(x, tr_z, s), [0, s * 38, 0]))) },
  // Not in the SCAD's assembly(): each wheel spins on a sleeve clamped to the wall (see sleeve() there).
  // Only the plate file exists, so the viewer crops the first sleeve out of it.
  { id: 'sleeve', name: 'Sleeve', file: 'box_tank_sleeve_set.stl', crop: [-6, -6, 6, 6], color: '#d9d9d9',
    instances: SIDES.flatMap((s) => [0, ...rw_x].map((x) => inst(onSide(x, x ? rw_z : axle_z, s, 0), [0, s * 20, 0]))
      .concat(tr_x.map((x) => inst(onSide(x, tr_z, s, 0), [0, s * 20, 0])))) },
  { id: 'link', name: 'Track link', file: 'box_tank_link.stl', color: '#4a4a4a', note: 'Spare: print the Track links plates (20 a plate) instead',
    instances: SIDES.flatMap(trackLinks) },
];

// ---- bought parts, as boxes, for fit only --------------------------------------------------------
const bought = [
  { name: 'Power bank', size: bank, color: '#4169e1', opacity: 0.5,
    m: out(T(x_rear + wall + 0.5, -bank[1] / 2, z_bank)), explode: [-140, 0, 0] },
  ...SIDES.map((s) => ({ name: 'N20 motor', size: [n20_w - 0.4, n20_len, n20_h - 0.4], color: '#c0c0c0', opacity: 1,
    m: out(T(wheelbase - n20_w / 2 + 0.2, s > 0 ? y_out - n20_len : -y_out, axle_z - n20_h / 2 + 0.2)), explode: [0, 0, 0] })),
  { name: 'ESP32-S3-BOX-3 on DOCK', size: [box_d - 2, box_w - 2, box_h - 2], color: '#f5f5f5', opacity: 0.85,
    m: out(M(T(cradle_x, 0, z_top + deck_t + cradle_lift), RY(box_tilt), T(-box_d / 2 + 1, -box_w / 2 + 1, 3))), explode: [0, 0, 105] },
  { name: 'TB6612 driver', size: [tb_w, tb_l, 1.6], color: '#d62828', opacity: 1,
    m: out(T(tb_x - tb_w / 2, -tb_l / 2, z_top + deck_t)), explode: [0, 0, 85] },
  { name: 'ESP32-P4-EYE camera', size: cam, color: '#222222', opacity: 0.85,
    m: out(T(turret_x + turret_l / 2 - 8 + cam_gap - cam[0], -cam[1] / 2, z_top + deck_t + turret_h)), explode: [0, 0, 150] },
];

// ---- what goes on the print plates (README's print table) -----------------------------------------
const print = [
  { file: 'box_tank_hull.stl', name: 'Hull', qty: 1, color: '#556b2f', note: 'Floor down' },
  { file: 'box_tank_deck.stl', name: 'Deck', qty: 1, color: '#6b8e23', note: 'Fit test at 10% infill first' },
  { file: 'box_tank_turret.stl', name: 'Turret', qty: 1, color: '#bdb76b', note: 'Supports on' },
  { file: 'box_tank_motor_cap.stl', name: 'Motor cap', qty: 2, color: '#5f6368', note: 'Print first: tests the N20 fit' },
  { file: 'box_tank_wheel_set.stl', name: 'Wheel set', qty: 1, color: '#f28c28', note: '2 sprockets, 2 idlers, 10 road wheels, 4 top rollers' },
  { file: 'box_tank_sleeve_set.stl', name: 'Sleeve set', qty: 1, color: '#d9d9d9', note: '16 wheel sleeves' },
  { file: 'box_tank_link_set.stl', name: 'Track links', qty: 4, color: '#4a4a4a', note: '20 links a plate, 80 in all. Test one plate first' },
];

const data = {
  title: 'ESP32-S3-BOX Battle Tank',
  status: 'Not printed yet',
  readme: 'https://github.com/BUDEGlobalEnterprise/bude-made-3d-vault/tree/main/projects/mechanical/esp32-s3-box-battle-tank',
  parts, bought, print,
};
const path = new URL('../parts.json', import.meta.url);
writeFileSync(path, JSON.stringify(data) + '\n');
console.log(`parts.json: ${parts.reduce((n, p) => n + p.instances.length, 0)} printed parts placed, ${print.length} print files`);
