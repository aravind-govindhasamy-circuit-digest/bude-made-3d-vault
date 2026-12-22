// LiteWing Dogfight - draws the game, plays the sounds and reads the controls.
import * as THREE from 'three';
import { createGame, step, forward, targetInSight, makeTerrain, makeRng, RULES } from './sim.js';
import { LiteWingLink, DEFAULT_AXES, makeTapWatcher } from './controller.js';

const $ = (id) => document.getElementById(id);
const store = {
  get(key, fallback) { try { return { ...fallback, ...JSON.parse(localStorage.getItem(key)) }; } catch { return { ...fallback }; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window */ } },
};
const axes = store.get('litewing-axes', DEFAULT_AXES);
const record = store.get('litewing-record', { best: 0, wave: 0 });
const onBoard = !!window.LITEWING_BOARD || location.hostname === '192.168.4.1' || location.hostname === 'litewing.local';

// ------------------------------------------------------------------ scene
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true });
} catch {
  $('result').textContent = 'This browser cannot draw 3D (WebGL is off or missing).';
  $('fly').disabled = true;
  throw new Error('No WebGL');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const HAZE = 0xf3c79a;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(HAZE, 500, 1750);
const camera = new THREE.PerspectiveCamera(62, 1, 1, 4000);
scene.add(new THREE.HemisphereLight(0xffe9cf, 0x2b5b6e, 2.1));
const sun = new THREE.DirectionalLight(0xffd3a0, 2.4);
sun.position.set(-0.6, 0.55, -0.7);
scene.add(sun);

// Evening sky: a big ball around the camera with a painted gradient and a low sun.
const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: sun.position.clone().normalize() } },
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 d; uniform vec3 sunDir;
    void main(){ float h = clamp(d.y, 0.0, 1.0);
      vec3 c = mix(vec3(0.955, 0.78, 0.60), vec3(0.45, 0.66, 0.74), smoothstep(0.0, 0.28, h));
      c = mix(c, vec3(0.13, 0.36, 0.52), smoothstep(0.2, 0.9, h));
      float s = max(dot(normalize(d), sunDir), 0.0);
      c += vec3(1.0, 0.72, 0.4) * (pow(s, 40.0) * 0.35 + smoothstep(0.9988, 0.9993, s));
      gl_FragColor = vec4(c, 1.0); }`,
}));
scene.add(sky);

// The islands and the sea are one grid that follows the player. Its points sit on whole
// multiples of the cell size, so the ground does not swim when the grid moves.
const CELL = 30, CELLS = 118;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, CELLS, CELLS), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
ground.frustumCulled = false;
scene.add(ground);
const groundPos = ground.geometry.attributes.position;
const groundCol = new THREE.BufferAttribute(new Float32Array(groundPos.count * 3), 3);
ground.geometry.setAttribute('color', groundCol);
const DEEP = new THREE.Color(0x14586b), SHALLOW = new THREE.Color(0x3aa39a), SAND = new THREE.Color(0xe2c48c);
const GRASS = new THREE.Color(0x5f8a4a), WOOD = new THREE.Color(0x35633f), ROCK = new THREE.Color(0x8b7f78), SNOW = new THREE.Color(0xf4efe8);
const tint = new THREE.Color();
let groundAt = null;
function layGround(height, x, z, force) {
  const step4 = CELL * 4, cx = Math.round(x / step4) * step4, cz = Math.round(z / step4) * step4;
  if (!force && groundAt && groundAt.x === cx && groundAt.z === cz) return;
  groundAt = { x: cx, z: cz };
  const half = (CELLS / 2) * CELL;
  for (let j = 0, i = 0; j <= CELLS; j++) for (let k = 0; k <= CELLS; k++, i++) {
    const wx = cx - half + k * CELL, wz = cz - half + j * CELL, h = height(wx, wz);
    groundPos.setXYZ(i, wx, Math.max(h, 0), wz);
    if (h <= 0) tint.lerpColors(SHALLOW, DEEP, Math.min(1, -h / 9));
    else if (h < 5) tint.copy(SAND);
    else if (h < 45) tint.lerpColors(GRASS, WOOD, (h - 5) / 40);
    else if (h < 120) tint.lerpColors(WOOD, ROCK, (h - 45) / 75);
    else tint.lerpColors(ROCK, SNOW, Math.min(1, (h - 120) / 60));
    groundCol.setXYZ(i, tint.r, tint.g, tint.b);
  }
  groundPos.needsUpdate = groundCol.needsUpdate = true;
}

// Clouds: puffs of low-poly balls, wrapped around the player.
const CLOUDS = 26, PUFFS = 5, SPAN = 3000;
const cloudMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1),
  new THREE.MeshLambertMaterial({ color: 0xfff3e4, flatShading: true, transparent: true, opacity: 0.93 }), CLOUDS * PUFFS);
cloudMesh.frustumCulled = false;
scene.add(cloudMesh);
const cloudRng = makeRng(77);
const clouds = Array.from({ length: CLOUDS * PUFFS }, (_, i) => {
  const c = Math.floor(i / PUFFS), part = i % PUFFS;
  return { c, dx: (part - 2) * 26 + cloudRng() * 14, dy: cloudRng() * 12, dz: cloudRng() * 34, s: 34 - Math.abs(part - 2) * 7 };
});
const cloudAt = Array.from({ length: CLOUDS }, () => ({ x: cloudRng() * SPAN, y: 250 + cloudRng() * 190, z: cloudRng() * SPAN }));
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
const near = (v, c) => c + ((((v - c) % SPAN) + SPAN * 1.5) % SPAN) - SPAN / 2;
function moveClouds(p) {
  clouds.forEach((puff, i) => {
    const at = cloudAt[puff.c];
    v1.set(near(at.x, p.x) + puff.dx, at.y + puff.dy, near(at.z, p.z) + puff.dz);
    cloudMesh.setMatrixAt(i, m4.compose(v1, q0, v2.set(puff.s, puff.s * 0.55, puff.s)));
  });
  cloudMesh.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ planes
function makePlane(body, trim, twin) {
  const g = new THREE.Group();
  const paint = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const add = (geo, color, x, y, z, parent = g) => {
    const m = new THREE.Mesh(geo, paint(color));
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const hull = add(new THREE.CylinderGeometry(0.95, 0.35, 8.4, 8), body, 0, 0, 0.6); hull.rotation.x = -Math.PI / 2;
  add(new THREE.SphereGeometry(0.7, 8, 6), 0x17323d, 0, 0.8, -0.6).scale.set(1, 0.8, 1.7);
  add(new THREE.BoxGeometry(11.5, 0.22, 2), body, 0, twin ? 0.1 : -0.15, -0.9);
  add(new THREE.BoxGeometry(1.7, 0.26, 2.04), trim, 4.95, twin ? 0.1 : -0.15, -0.9);
  add(new THREE.BoxGeometry(1.7, 0.26, 2.04), trim, -4.95, twin ? 0.1 : -0.15, -0.9);
  if (twin) for (const x of [-2.2, 2.2]) { const boom = add(new THREE.CylinderGeometry(0.42, 0.25, 6.4, 6), trim, x, 0.1, 1.4); boom.rotation.x = -Math.PI / 2; }
  add(new THREE.BoxGeometry(4.4, 0.16, 1.1), body, 0, 0.35, 4.3);
  for (const x of twin ? [-2.2, 2.2] : [0]) add(new THREE.BoxGeometry(0.16, 1.7, 1.2), trim, x, 1.05, 4.35);
  const props = (twin ? [-2.2, 2.2] : [0]).map((x) => {
    const prop = new THREE.Group(); prop.position.set(x, twin ? 0.1 : 0, twin ? -2 : -3.8); g.add(prop);
    add(new THREE.BoxGeometry(3, 0.2, 0.1), 0x22282b, 0, 0, 0, prop); add(new THREE.ConeGeometry(0.3, 0.8, 6), trim, 0, 0, -0.3, prop).rotation.x = -Math.PI / 2;
    return prop;
  });
  g.rotation.order = 'YXZ';
  g.userData.props = props;
  return g;
}
const mine = makePlane(0xeaf3f2, 0x1f9aa8, true);
scene.add(mine);
const bandits = new Map();
const pose = (mesh, p, extra = 0) => {
  mesh.position.set(p.x, p.y, p.z);
  mesh.rotation.set(p.pitch, p.yaw, -p.bank + extra);
  for (const prop of mesh.userData.props) prop.rotation.z += 0.9;
};

// Bullets and sparks are drawn as instances: one draw call each.
const MAX_BULLETS = 400;
const tracers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.35, 9), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_BULLETS);
tracers.frustumCulled = false; scene.add(tracers);
const MINE = new THREE.Color(0xfff0a8), THEIRS = new THREE.Color(0xff6040), AHEAD = new THREE.Vector3(0, 0, -1), quat = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
for (let i = 0; i < MAX_BULLETS; i++) tracers.setColorAt(i, MINE);
function drawBullets(list) {
  for (let i = 0; i < MAX_BULLETS; i++) {
    const b = list[i];
    if (!b) { tracers.setMatrixAt(i, HIDE); continue; }
    quat.setFromUnitVectors(AHEAD, v2.set(b.vx, b.vy, b.vz).normalize());
    tracers.setMatrixAt(i, m4.compose(v1.set(b.x, b.y, b.z), quat, ONE));
    tracers.setColorAt(i, b.mine ? MINE : THEIRS);
  }
  tracers.instanceMatrix.needsUpdate = tracers.instanceColor.needsUpdate = true;
}
const MAX_SPARKS = 420;
const sparkMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_SPARKS);
sparkMesh.frustumCulled = false; scene.add(sparkMesh);
const sparks = [];
for (let i = 0; i < MAX_SPARKS; i++) sparkMesh.setColorAt(i, MINE);
function burst(at, count, speed, size, colors, life = 1) {
  for (let i = 0; i < count; i++) {
    if (sparks.length >= MAX_SPARKS) sparks.shift();
    const d = new THREE.Vector3().randomDirection().multiplyScalar(speed * (0.3 + Math.random()));
    sparks.push({ x: at.x, y: at.y, z: at.z, d, size: size * (0.5 + Math.random()), age: 0, life: life * (0.5 + Math.random()), color: colors[i % colors.length] });
  }
}
function drawSparks(dt) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.age += dt;
    if (s.age > s.life) { sparks.splice(i, 1); continue; }
    s.x += s.d.x * dt; s.y += s.d.y * dt; s.z += s.d.z * dt; s.d.multiplyScalar(1 - Math.min(1, dt * 1.6));
  }
  for (let i = 0; i < MAX_SPARKS; i++) {
    const s = sparks[i];
    if (!s) { sparkMesh.setMatrixAt(i, HIDE); continue; }
    const k = s.size * (1 - s.age / s.life);
    sparkMesh.setMatrixAt(i, m4.compose(v1.set(s.x, s.y, s.z), q0, v2.set(k, k, k)));
    sparkMesh.setColorAt(i, s.color);
  }
  sparkMesh.instanceMatrix.needsUpdate = sparkMesh.instanceColor.needsUpdate = true;
}
const FIRE = [0xffe08a, 0xff9a3c, 0xe4502b, 0x3b3431].map((c) => new THREE.Color(c)), SPRAY = [new THREE.Color(0xeafcff)];

// ------------------------------------------------------------------ sound, made in the browser
const sound = { on: true, ctx: null };
function startSound() {
  if (sound.ctx) { sound.ctx.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = sound.ctx = new Ctx();
  sound.out = ctx.createGain(); sound.out.gain.value = 0.5; sound.out.connect(ctx.destination);
  const len = ctx.sampleRate, buf = sound.noise = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  sound.engine = ctx.createOscillator(); sound.engine.type = 'sawtooth'; sound.engine.frequency.value = 72;
  const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 260;
  sound.engineGain = ctx.createGain(); sound.engineGain.gain.value = 0;
  sound.engine.connect(low).connect(sound.engineGain).connect(sound.out); sound.engine.start();
}
function noise(freq, time, gain, type = 'lowpass') {
  if (!sound.ctx || !sound.on) return;
  const { ctx } = sound, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  src.buffer = sound.noise; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq / 5), t + time);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + time);
  src.connect(f).connect(g).connect(sound.out); src.start(t, Math.random() * 0.5, time);
}

// ------------------------------------------------------------------ controls
const keys = new Set();
let keyRoll = 0;
const link = new LiteWingLink(showLink);
const touch = { steer: null, x: 0, y: 0, fire: null, tap: makeTapWatcher() };

function readInput() {
  let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let y = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  let roll = keyRoll; keyRoll = 0;
  if (touch.steer !== null) { x = touch.x; y = touch.y; }
  const stick = link.stick(axes);
  if (stick && !x && !y) ({ x, y } = stick);
  if (link.takeRoll() && !roll) roll = x < 0 ? -1 : 1;
  return { x, y, roll, fire: keys.has('Space') || keys.has('KeyF') || touch.fire !== null || (!!stick && link.fire) };
}

addEventListener('keydown', (e) => {
  if (e.target.matches?.('input:not([type])')) return;
  if (mode === 'fly' && (e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  keys.add(e.code);
  if (e.code === 'KeyQ') keyRoll = -1;
  if (e.code === 'KeyE') keyRoll = 1;
  if (e.code === 'KeyC') link.level();
  if (e.code === 'KeyM') { sound.on = !sound.on; say(sound.on ? 'Sound on' : 'Sound off'); }
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); if (mode === 'fly') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'fly') togglePause(); });

const view = $('view');
view.addEventListener('pointerdown', (e) => {
  if (mode !== 'fly') return;
  if (e.pointerType === 'touch' && e.clientX < innerWidth / 2) Object.assign(touch, { steer: e.pointerId, sx: e.clientX, sy: e.clientY, x: 0, y: 0 });
  else { touch.fire = e.pointerId; if (touch.tap(true, performance.now())) keyRoll = touch.x < 0 ? -1 : 1; }
});
view.addEventListener('pointermove', (e) => {
  if (e.pointerId !== touch.steer) return;
  const lim = (v) => Math.max(-1, Math.min(1, v / 70));
  touch.x = lim(e.clientX - touch.sx); touch.y = lim(touch.sy - e.clientY);
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => {
  if (e.pointerId === touch.steer) { touch.steer = null; touch.x = touch.y = 0; }
  if (e.pointerId === touch.fire) { touch.fire = null; touch.tap(false, performance.now()); }
});

function showLink(l) {
  const text = { off: 'Not connected.', connecting: `Looking for the LiteWing at ${l.address}…`, waiting: 'Connected. Keep it still for 2 seconds.', live: 'Connected. Tilt it and watch the dot.', failed: `${l.note} Is this device on the LiteWing-Dogfight Wi-Fi?` };
  $('linkText').textContent = text[l.state];
  $('linkBadge').textContent = l.state === 'live' ? 'LiteWing' : 'Keyboard';
  $('tune').hidden = l.state !== 'live';
  $('connect').textContent = l.state === 'off' ? 'Connect' : 'Stop';
}
$('address').value = onBoard ? location.hostname : '192.168.4.1';
$('connect').onclick = () => {
  if (link.state !== 'off') { link.close(); link.set('off'); return; }
  const address = $('address').value.trim();
  if (/^[\w.-]+$/.test(address)) link.connect(address); else $('linkText').textContent = 'Type the address only, like 192.168.4.1.';
};
$('level').onclick = () => link.level();
$('calibrate').onclick = () => link.calibrate();
for (const id of ['swap', 'flipX', 'flipY']) {
  $(id).checked = axes[id];
  $(id).onchange = () => { axes[id] = $(id).checked; store.set('litewing-axes', axes); };
}

// ------------------------------------------------------------------ the loop
let mode = 'menu', game = null, shake = 0, messageUntil = 0, spin = 0;
const demo = { height: makeTerrain(11), t: 0 };
const eye = new THREE.Vector3(), look = new THREE.Vector3();

function say(text, ms = 1800) { $('message').textContent = text; messageUntil = performance.now() + ms; }

function fly() {
  if (mode === 'paused') { mode = 'fly'; $('menu').hidden = true; startSound(); return; }
  game = createGame((Math.random() * 2 ** 31) | 0);
  sparks.length = 0; bandits.forEach((m) => scene.remove(m)); bandits.clear();
  layGround(game.height, 0, 0, true);
  eye.set(0, game.player.y + 8, 26);
  mode = 'fly'; $('menu').hidden = true; $('hud').hidden = false; mine.visible = true;
  keys.clear(); link.takeRoll(); startSound(); say('Bandits ahead', 2200);
  $('fly').blur();
}
function togglePause() {
  if (mode === 'fly') { mode = 'paused'; $('result').textContent = 'Paused.'; $('fly').textContent = 'Carry on'; $('menu').hidden = false; }
  else if (mode === 'paused') fly();
}
function finish() {
  mode = 'menu';
  const best = game.score > record.best;
  if (best) { record.best = game.score; record.wave = game.wave; store.set('litewing-record', record); }
  $('result').textContent = `${game.score} points, wave ${game.wave}, ${game.kills} shot down. ${best ? 'Your best yet.' : `Best: ${record.best}.`}`;
  $('fly').textContent = 'Fly again'; $('menu').hidden = false; $('hud').hidden = true; $('fly').focus();
  if (onBoard) fetch('/logbook', { method: 'POST', body: JSON.stringify({ score: game.score, wave: game.wave, kills: game.kills, seconds: Math.ceil(game.time) }) }).catch(() => {});
}
$('fly').onclick = fly;
if (record.best) $('result').textContent = `Best so far: ${record.best} points, wave ${record.wave}.`;

function react(events) {
  for (const e of events) {
    if (e.type === 'fire') noise(2400, 0.07, 0.16, 'bandpass');
    else if (e.type === 'enemyfire') noise(1500, 0.08, 0.1 * Math.max(0.2, 1 - e.d / 420), 'bandpass');
    else if (e.type === 'hit') { burst(e, 5, 26, 1, FIRE.slice(0, 2), 0.4); noise(900, 0.1, 0.18); }
    else if (e.type === 'kill') { burst(e, 46, 60, 4.2, FIRE, 1.3); noise(700, 0.9, 0.7); say(`+${e.points}`, 900); }
    else if (e.type === 'splash') burst({ ...e, y: Math.max(e.y, 0) }, 3, 12, 0.9, SPRAY, 0.4);
    else if (e.type === 'wave') { if (e.wave > 1) say(`Wave ${e.wave}: ${e.count} bandits`); }
    else if (e.type === 'roll') { spin = 1; noise(600, 0.6, 0.2); }
    else if (e.type === 'hurt') { shake = e.why === 'ground' ? 1.6 : 0.6; $('flash').style.opacity = 0.9; noise(400, 0.25, 0.5); if (e.why === 'ground') say('Too low'); }
    else if (e.type === 'down') { burst(e, 80, 70, 5, FIRE, 1.8); noise(500, 1.6, 0.9); mine.visible = false; say('Shot down', 2500); downAt = performance.now(); }
  }
}
let downAt = 0;

function drawHud(g) {
  const p = g.player, w = innerWidth, h = innerHeight;
  $('hull').style.width = `${p.hp}%`; $('hull').className = p.hp < 35 ? 'low' : '';
  $('score').textContent = g.score; $('wave').textContent = g.wave ? `Wave ${g.wave}` : '';
  const f = forward(p), aim = targetInSight(g);
  v1.set(p.x + f.x * 300, p.y + f.y * 300, p.z + f.z * 300).project(camera);
  $('sight').style.transform = `translate(${(v1.x + 1) * w / 2}px, ${(1 - v1.y) * h / 2}px)`;
  $('sight').className = aim ? 'locked' : '';
  $('lead').hidden = !aim;
  if (aim) { v1.set(aim.at.x, aim.at.y, aim.at.z).project(camera); $('lead').style.transform = `translate(${(v1.x + 1) * w / 2}px, ${(1 - v1.y) * h / 2}px)`; }
  // An arrow at the edge of the screen for every bandit out of view.
  const box = $('arrows');
  while (box.children.length < g.enemies.length) box.append(document.createElement('b'));
  [...box.children].forEach((el, i) => {
    const e = g.enemies[i];
    el.hidden = true;
    if (!e) return;
    v1.set(e.x, e.y, e.z).applyMatrix4(camera.matrixWorldInverse);
    const behind = v1.z > 0, a = Math.atan2(v1.y, v1.x);
    v1.applyMatrix4(camera.projectionMatrix);
    if (!behind && Math.abs(v1.x) < 0.95 && Math.abs(v1.y) < 0.95) return;
    const r = Math.min(w, h) * 0.36;
    el.hidden = false;
    el.style.transform = `translate(${Math.cos(a) * r}px, ${-Math.sin(a) * r}px) rotate(${Math.PI / 2 - a}rad)`;
  });
  if (performance.now() > messageUntil) $('message').textContent = '';
  $('flash').style.opacity = Math.max(0, $('flash').style.opacity - 0.05);
}

let last = performance.now(), debt = 0;
const DT = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (mode === 'menu' && !$('tune').hidden || mode === 'paused') {
    const s = link.stick(axes);
    if (s) $('dot').style.transform = `translate(${s.x * 40}px, ${-s.y * 40}px)`;
  }
  if (sound.ctx) sound.engineGain.gain.value = mode === 'fly' && sound.on && !game.over ? 0.16 : 0;
  if (mode === 'paused') return;

  let p, height;
  if (mode === 'fly') {
    debt += dt;
    const input = readInput();
    while (debt >= DT) { debt -= DT; react(step(game, input, DT)); input.roll = 0; }
    p = game.player; height = game.height;
    spin = p.roll > 0 ? p.roll / RULES.rollTime : 0;
    pose(mine, p, -p.rollDir * (1 - spin) * Math.PI * 2 * (p.roll > 0 ? 1 : 0));
    const seen = new Set();
    for (const e of game.enemies) {
      seen.add(e.id);
      if (!bandits.has(e.id)) { const m = makePlane(0x7a2f2c, 0xf0b23a, false); bandits.set(e.id, m); scene.add(m); }
      const m = bandits.get(e.id); pose(m, e); m.scale.setScalar(1.25);
    }
    for (const [id, m] of bandits) if (!seen.has(id)) { scene.remove(m); bandits.delete(id); }
    drawBullets(game.bullets);
    if (sound.engine) sound.engine.frequency.value = 72 + p.pitch * -14 + Math.abs(p.bank) * 5;
    // The camera sits behind and a little above, and leans into turns.
    const f = forward(p);
    v2.set(p.x - f.x * 25, p.y - f.y * 25 + 7, p.z - f.z * 25);
    eye.lerp(v2, 1 - Math.exp(-dt * 11));
    eye.y = Math.max(eye.y, Math.max(0, height(eye.x, eye.z)) + 3);
    shake = Math.max(0, shake - dt * 2.5);
    camera.position.set(eye.x + (Math.random() - 0.5) * shake, eye.y + (Math.random() - 0.5) * shake, eye.z);
    camera.up.set(Math.sin(p.bank * 0.35) * Math.cos(p.yaw), Math.cos(p.bank * 0.35), -Math.sin(p.bank * 0.35) * Math.sin(p.yaw));
    camera.lookAt(look.set(p.x + f.x * 60, p.y + f.y * 60 + 3, p.z + f.z * 60));
  } else {
    // Behind the menu: a slow flight over some islands.
    demo.t += dt; height = demo.height;
    const z = -demo.t * 30, y = Math.max(90, height(0, z - 60) + 60);
    p = { x: 0, y, z, yaw: 0, pitch: 0, bank: Math.sin(demo.t * 0.5) * 0.15 };
    mine.visible = true; pose(mine, p); drawBullets([]);
    bandits.forEach((m) => scene.remove(m)); bandits.clear();
    camera.up.set(0, 1, 0); camera.position.set(17, y + 6, z + 21); camera.lookAt(-4, y, z - 14);
  }
  layGround(height, p.x, p.z, height !== frame.height); frame.height = height;
  sky.position.copy(camera.position); moveClouds(p); drawSparks(dt);
  camera.updateMatrixWorld();
  renderer.render(scene, camera);
  if (mode === 'fly') {
    drawHud(game);
    if (game.over && now - downAt > 2200) finish();
  }
}

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 78 : 62;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
if (onBoard) link.connect(location.hostname);
window.litewingDogfight = { get game() { return game; }, get mode() { return mode; }, link }; // for the headless test
