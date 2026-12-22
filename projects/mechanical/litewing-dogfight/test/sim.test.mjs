// node projects/mechanical/litewing-dogfight/test/sim.test.mjs
import assert from 'node:assert/strict';
import { createGame, step, forward, leadPoint, targetInSight, RULES } from '../game/sim.js';
import { parseLine, tiltToStick, makeTapWatcher } from '../game/controller.js';

const DT = 1 / 60;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// A simple pilot: turn to the nearest bandit, keep off the ground, shoot when one is in the sight.
function pilot(g) {
  const p = g.player;
  const e = [...g.enemies].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
  let x = 0, y = 0;
  if (e) {
    const at = leadPoint(p, e, RULES.bulletSpeed), d = { x: at.x - p.x, y: at.y - p.y, z: at.z - p.z };
    x = -wrap(Math.atan2(-d.x, -d.z) - p.yaw) * 3;
    y = Math.atan2(d.y, Math.hypot(d.x, d.z)) / RULES.climb;
  }
  const f = forward(p);
  if (p.y - Math.max(0, g.height(p.x + f.x * 160, p.z + f.z * 160), g.height(p.x, p.z)) < 45) y = 1;
  return { x, y, fire: !!targetInSight(g), roll: 0 };
}
function play(seed, control, seconds) {
  const g = createGame(seed);
  for (let i = 0; i < seconds * 60 && !g.over; i++) {
    step(g, control(g), DT);
    for (const v of [g.player.x, g.player.y, g.player.z, g.player.yaw, g.player.pitch]) assert.ok(Number.isFinite(v));
    assert.ok(g.player.y >= Math.max(0, g.height(g.player.x, g.player.z)), 'never under the ground');
    assert.ok(g.bullets.length < 600);
  }
  return g;
}

const runs = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => play(s, pilot, 240));
for (const g of runs) console.log(`seed ${g.seed}: wave ${g.wave}, kills ${g.kills}, hp ${g.player.hp}, ${g.time.toFixed(0)} s, ${g.over ? 'shot down' : 'still flying'}`);
assert.ok(runs.every((g) => g.kills >= 2), 'a fair pilot scores in every game');

const again = play(3, pilot, 240);
assert.deepEqual([again.kills, again.score, again.time], [runs[2].kills, runs[2].score, runs[2].time], 'same seed, same game');

const idle = [1, 2, 3, 4].map((s) => play(s, () => ({ x: 0, y: 0 }), 400));
for (const g of idle) console.log(`hands off, seed ${g.seed}: ${g.over ? 'down' : 'flying'} after ${g.time.toFixed(0)} s`);
assert.ok(idle.some((g) => g.over), 'the bandits are a real threat');

// Steering signs.
const t = createGame(1); t.waveIn = 1e9;
for (let i = 0; i < 60; i++) step(t, { x: 1, y: 1 }, DT);
assert.ok(t.player.x > 0 && t.player.vy > 0, 'stick right goes right (+x from heading 0), stick up climbs');

// A barrel roll lets bullets through.
const r = createGame(1); r.waveIn = 1e9; step(r, { roll: 1 }, DT);
r.bullets.push({ x: r.player.x, y: r.player.y, z: r.player.z - 5, vx: 0, vy: 0, vz: 340, life: 1, mine: false });
step(r, {}, DT); assert.equal(r.player.hp, 100);

// The controller line and the tilt.
assert.deepEqual(parseLine('12.50,-3.00,0,1'), { roll: 12.5, pitch: -3, fire: true });
for (const bad of ['', '# READY', '#{"a":1}', 'nan,1,0,0', '1,2', null]) assert.equal(parseLine(bad), null);
const zero = { roll: 0, pitch: 0 };
assert.deepEqual(tiltToStick({ roll: 90, pitch: 0 }, zero), { x: 1, y: 0 });
assert.ok(tiltToStick({ roll: 0, pitch: 20 }, zero).y < 0, 'nose down dives');
assert.equal(tiltToStick({ roll: -175, pitch: 0 }, { roll: 175, pitch: 0 }).x > 0, true, 'no jump at 180 degrees');
assert.ok(tiltToStick({ roll: 20, pitch: 0 }, zero, { swap: true }).y > 0);
const tap = makeTapWatcher();
assert.deepEqual([[1, 0], [0, 80], [1, 200], [1, 220], [0, 300], [1, 400], [0, 450], [1, 1000]].map(([d, at]) => tap(!!d, at)),
  [false, false, true, false, false, false, false, false], 'one double tap is one roll');
console.log('all good');
