// LiteWing Dogfight - the rules of the game, with no drawing in here.
// Written for this repo. Runs in the browser and in Node (test/sim.test.mjs).
//
// Units are metres, seconds and radians. y is up, and heading 0 flies towards -z.
// Every random number comes from the game's own seed, so a seed always gives the same islands.

export const RULES = {
  playerSpeed: 78, enemySpeed: 64, bulletSpeed: 340, bulletLife: 1.7,
  yawRate: 1.15, climb: 0.85, ceiling: 420,
  playerRadius: 5, enemyRadius: 8.5,
  fireGap: 0.09, playerDamage: 8, enemyDamage: 4, enemyHp: 24,
  aimCone: 0.11, aimRange: 620,
  rollTime: 0.75, rollRest: 0.9, rollShift: 34,
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ islands
// Smooth value noise in four layers. The sea is at 0; anything below it is under water.
export function makeTerrain(seed) {
  const hash = (ix, iz) => {
    let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed | 1, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    let fx = x - ix, fz = z - iz;
    fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
    const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
  };
  return (x, z) => {
    const n = noise(x / 900, z / 900) * 0.55 + noise(x / 380 + 9, z / 380) * 0.27
      + noise(x / 150, z / 150 + 5) * 0.13 + noise(x / 60, z / 60) * 0.05;
    const land = (n - 0.53) * 3.1;
    return land <= 0 ? land * 60 : land * land * 210 + land * 40;
  };
}

// ------------------------------------------------------------------ helpers
export const forward = (p) => ({
  x: -Math.sin(p.yaw) * Math.cos(p.pitch), y: Math.sin(p.pitch), z: -Math.cos(p.yaw) * Math.cos(p.pitch),
});
const right = (p) => ({ x: Math.cos(p.yaw), y: 0, z: -Math.sin(p.yaw) });
const yawTo = (d) => Math.atan2(-d.x, -d.z);
const pitchTo = (d) => Math.atan2(d.y, Math.hypot(d.x, d.z));

// Where to shoot so that a bullet and a moving target meet.
export function leadPoint(from, target, speed) {
  let t = dist(from, target) / speed;
  for (let i = 0; i < 2; i++) {
    const at = { x: target.x + target.vx * t, y: target.y + target.vy * t, z: target.z + target.vz * t };
    t = dist(from, at) / speed;
  }
  return { x: target.x + target.vx * t, y: target.y + target.vy * t, z: target.z + target.vz * t };
}

// Closest distance between a point and the straight line a bullet flew in one step.
function segmentDistance(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const len = dx * dx + dy * dy + dz * dz || 1;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / len, 0, 1);
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t, p.z - a.z - dz * t);
}

// ------------------------------------------------------------------ the game
export function createGame(seed = 1) {
  const height = makeTerrain(seed);
  let y = 130;
  for (let z = 0; z > -500; z -= 25) y = Math.max(y, height(0, z) + 70);
  return {
    seed, height, rng: makeRng(seed ^ 0x5bd1e995),
    time: 0, wave: 0, waveIn: 1.5, score: 0, kills: 0, over: false, shots: 0, hits: 0,
    player: {
      x: 0, y, z: 0, vx: 0, vy: 0, vz: -RULES.playerSpeed, yaw: 0, pitch: 0, bank: 0,
      hp: 100, gun: 0, roll: 0, rollDir: 0, rollRest: 0, safe: 0,
    },
    enemies: [], bullets: [], events: [], nextId: 1,
  };
}

function startWave(g) {
  g.wave++;
  const count = Math.min(1 + g.wave, 7), p = g.player;
  for (let i = 0; i < count; i++) {
    const a = p.yaw + (g.rng() - 0.5) * 1.5, d = 520 + g.rng() * 260;
    const x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d;
    g.enemies.push({
      id: g.nextId++, x, z, y: clamp(p.y + (g.rng() - 0.5) * 80, g.height(x, z) + 60, RULES.ceiling - 30),
      vx: 0, vy: 0, vz: 0, yaw: a + Math.PI, pitch: 0, bank: 0,
      hp: RULES.enemyHp + Math.min(g.wave * 2, 20), skill: Math.min(0.35 + g.wave * 0.07, 0.9),
      mode: 'hunt', modeT: 0, turn: g.rng() < 0.5 ? -1 : 1, gun: 1 + g.rng() * 2, burst: 0,
    });
  }
  if (g.wave > 1) p.hp = Math.min(100, p.hp + 25);
  g.events.push({ type: 'wave', wave: g.wave, count });
}

function shoot(g, from, dir, mine) {
  g.bullets.push({
    x: from.x + dir.x * 9, y: from.y + dir.y * 9, z: from.z + dir.z * 9,
    vx: dir.x * RULES.bulletSpeed, vy: dir.y * RULES.bulletSpeed, vz: dir.z * RULES.bulletSpeed,
    life: RULES.bulletLife, mine,
  });
}

function hurtPlayer(g, amount, why) {
  const p = g.player;
  if (g.over) return;
  p.hp = Math.max(0, p.hp - amount);
  g.events.push({ type: 'hurt', why, amount });
  if (p.hp <= 0) { g.over = true; g.events.push({ type: 'down', x: p.x, y: p.y, z: p.z }); }
}

// The bandit nearest to the middle of the sight, if one is inside the aim cone.
export function targetInSight(g) {
  const p = g.player, f = forward(p);
  let best = null, bestAngle = RULES.aimCone;
  for (const e of g.enemies) {
    const d = dist(p, e);
    if (d > RULES.aimRange || d < 1) continue;
    const at = leadPoint(p, e, RULES.bulletSpeed), l = dist(p, at) || 1;
    const dir = { x: (at.x - p.x) / l, y: (at.y - p.y) / l, z: (at.z - p.z) / l };
    const angle = Math.acos(clamp(dir.x * f.x + dir.y * f.y + dir.z * f.z, -1, 1));
    if (angle < bestAngle) { bestAngle = angle; best = { enemy: e, at, dir }; }
  }
  return best;
}

function flyPlayer(g, input, dt) {
  const p = g.player, R = RULES;
  const sx = clamp(input.x || 0, -1, 1), sy = clamp(input.y || 0, -1, 1);
  p.bank += (sx * 1.1 - p.bank) * Math.min(1, dt * 7);
  p.yaw = wrap(p.yaw - (p.bank / 1.1) * R.yawRate * dt);
  p.pitch += (sy * R.climb - p.pitch) * Math.min(1, dt * 3.2);
  if (p.y > R.ceiling && p.pitch > 0) p.pitch *= 1 - Math.min(1, dt * 6);

  p.rollRest = Math.max(0, p.rollRest - dt);
  if (input.roll && !p.roll && !p.rollRest) {
    p.roll = R.rollTime; p.rollDir = Math.sign(input.roll);
    g.events.push({ type: 'roll' });
  }
  const f = forward(p), side = right(p);
  let slide = 0;
  if (p.roll > 0) {
    p.roll = Math.max(0, p.roll - dt);
    slide = p.rollDir * (R.rollShift / R.rollTime);
    if (!p.roll) p.rollRest = R.rollRest;
  }
  p.vx = f.x * R.playerSpeed + side.x * slide; p.vy = f.y * R.playerSpeed; p.vz = f.z * R.playerSpeed + side.z * slide;
  p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;

  p.safe = Math.max(0, p.safe - dt);
  const ground = Math.max(0, g.height(p.x, p.z)) + 4;
  if (p.y < ground) {
    p.y = ground + 6; p.pitch = Math.max(p.pitch, 0.6);
    if (!p.safe) { p.safe = 1.2; hurtPlayer(g, 30, 'ground'); }
  }

  p.gun = Math.max(0, p.gun - dt);
  if (input.fire && !p.gun && !g.over) {
    p.gun = R.fireGap;
    const aim = targetInSight(g);
    shoot(g, p, aim ? aim.dir : f, true);
    g.shots++; g.events.push({ type: 'fire' });
  }
}

function flyEnemy(g, e, dt) {
  const p = g.player, d = dist(e, p);
  e.modeT -= dt;
  if (e.mode === 'hunt' && d < 95) { e.mode = 'break'; e.modeT = 2.2 + g.rng() * 1.6; e.turn = g.rng() < 0.5 ? -1 : 1; }
  else if (e.mode === 'break' && e.modeT <= 0) e.mode = 'hunt';

  let wantYaw, wantPitch;
  if (e.mode === 'hunt') {
    const at = leadPoint(e, p, RULES.bulletSpeed), to = { x: at.x - e.x, y: at.y - e.y, z: at.z - e.z };
    wantYaw = yawTo(to); wantPitch = pitchTo(to);
  } else {
    wantYaw = e.yaw + e.turn * 0.9; wantPitch = 0.25;
  }
  // Keep clear of the hills ahead, of the ceiling and of each other.
  const f0 = forward(e);
  const floor = Math.max(0, g.height(e.x, e.z), g.height(e.x + f0.x * 130, e.z + f0.z * 130)) + 28;
  if (e.y < floor) wantPitch = Math.max(wantPitch, 0.7);
  if (e.y > RULES.ceiling) wantPitch = Math.min(wantPitch, -0.2);
  for (const o of g.enemies) if (o !== e && dist(o, e) < 40) wantYaw += o.id < e.id ? 0.5 : -0.5;

  const rate = (0.55 + e.skill * 0.55) * dt, turn = clamp(wrap(wantYaw - e.yaw), -rate, rate);
  e.yaw = wrap(e.yaw + turn);
  e.pitch += clamp(clamp(wantPitch, -0.8, 0.8) - e.pitch, -rate, rate);
  e.bank += (clamp(-turn / rate, -1, 1) - e.bank) * Math.min(1, dt * 4);
  const f = forward(e);
  const speed = RULES.enemySpeed + clamp((d - 200) / 8, 0, 45); // catches up when left behind
  e.vx = f.x * speed; e.vy = f.y * speed; e.vz = f.z * speed;
  e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
  const ground = Math.max(0, g.height(e.x, e.z)) + 6;
  if (e.y < ground) e.y = ground;

  // Short bursts, a little off target. Better bandits miss by less.
  e.gun -= dt;
  if (e.mode === 'hunt' && d < 380 && e.gun <= 0 && !g.over) {
    const to = { x: p.x - e.x, y: p.y - e.y, z: p.z - e.z };
    const off = Math.hypot(wrap(yawTo(to) - e.yaw), pitchTo(to) - e.pitch);
    if (off < 0.28) {
      if (!e.burst) e.burst = 4;
      const at = leadPoint(e, p, RULES.bulletSpeed), l = dist(e, at) || 1, miss = 0.05 * (1.15 - e.skill);
      shoot(g, e, {
        x: (at.x - e.x) / l + (g.rng() - 0.5) * miss * 2, y: (at.y - e.y) / l + (g.rng() - 0.5) * miss * 2,
        z: (at.z - e.z) / l + (g.rng() - 0.5) * miss * 2,
      }, false);
      g.events.push({ type: 'enemyfire', d });
      e.gun = --e.burst ? 0.13 : 1.7 - e.skill + g.rng();
    }
  }
}

function flyBullets(g, dt) {
  const p = g.player;
  g.bullets = g.bullets.filter((b) => {
    const from = { x: b.x, y: b.y, z: b.z };
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.life -= dt;
    if (b.life <= 0) return false;
    if (b.y < Math.max(0, g.height(b.x, b.z))) { g.events.push({ type: 'splash', x: b.x, y: b.y, z: b.z }); return false; }
    if (!b.mine) {
      if (segmentDistance(p, from, b) > RULES.playerRadius) return true;
      if (p.roll > 0) return true; // a barrel roll dodges bullets
      hurtPlayer(g, RULES.enemyDamage, 'bullet');
      return false;
    }
    for (const e of g.enemies) {
      if (e.hp <= 0 || segmentDistance(e, from, b) > RULES.enemyRadius) continue;
      e.hp -= RULES.playerDamage; g.hits++;
      if (e.hp <= 0) {
        g.kills++; g.score += 100 * g.wave;
        g.events.push({ type: 'kill', x: e.x, y: e.y, z: e.z, points: 100 * g.wave });
      } else g.events.push({ type: 'hit', x: e.x, y: e.y, z: e.z });
      return false;
    }
    return true;
  });
  g.enemies = g.enemies.filter((e) => e.hp > 0);
}

// Moves the game on by dt. input: { x: -1 left..1 right, y: -1 dive..1 climb, fire, roll: -1 | 0 | 1 }
export function step(g, input, dt) {
  g.events.length = 0;
  g.time += dt;
  if (!g.over) flyPlayer(g, input, dt);
  if (!g.enemies.length && !g.over) {
    g.waveIn -= dt;
    if (g.waveIn <= 0) { startWave(g); g.waveIn = 3; }
  }
  for (const e of g.enemies) flyEnemy(g, e, dt);
  flyBullets(g, dt);
  return g.events;
}
