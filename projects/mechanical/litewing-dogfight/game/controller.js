// Turns the LiteWing's stream, the keyboard and touch into one steering input.
//
// The board sends "roll,pitch,0,fire" 60 times a second over a WebSocket on port 81.
// That line format is Skyflight's (see the README), so either game works with either board.

export const FULL_TILT = 28;  // degrees of tilt for full stick
export const DEAD_ZONE = 2.5; // degrees around the middle that do nothing
export const DOUBLE_TAP = 300; // ms

export const DEFAULT_AXES = { swap: false, flipX: false, flipY: false };

export function parseLine(line) {
  if (typeof line !== 'string' || !line || line[0] === '#') return null;
  const v = line.split(',').map(Number);
  if (v.length < 4 || v.slice(0, 4).some((n) => !Number.isFinite(n))) return null;
  return { roll: v[0], pitch: v[1], fire: v[3] === 1 };
}

const wrapDeg = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

function curve(deg) {
  const size = Math.abs(deg);
  if (size <= DEAD_ZONE) return 0;
  return Math.sign(deg) * Math.min(1, (size - DEAD_ZONE) / (FULL_TILT - DEAD_ZONE));
}

// Right side down is a positive roll, nose down is a positive pitch.
export function tiltToStick(pose, zero, axes = DEFAULT_AXES) {
  let x = wrapDeg(pose.roll - zero.roll), y = -wrapDeg(pose.pitch - zero.pitch);
  if (axes.swap) [x, y] = [y, x];
  return { x: curve(axes.flipX ? -x : x), y: curve(axes.flipY ? -y : y) };
}

// Two presses within DOUBLE_TAP ask for a barrel roll. Call with every sample.
export function makeTapWatcher() {
  let down = false, last = -Infinity;
  return (pressed, now) => {
    let roll = false;
    if (pressed && !down) {
      roll = now - last < DOUBLE_TAP;
      last = roll ? -Infinity : now;
    }
    down = pressed;
    return roll;
  };
}

export class LiteWingLink {
  constructor(onChange) {
    this.onChange = onChange; this.state = 'off'; this.note = '';
    this.pose = null; this.zero = null; this.at = 0; this.fire = false; this.rolls = 0; this.tap = makeTapWatcher();
  }
  set(state, note = '') { this.state = state; this.note = note; this.onChange(this); }
  connect(address) {
    this.close(); this.address = address; this.set('connecting');
    let ws;
    try { ws = new WebSocket(`ws://${address}:81/`); } catch { this.set('failed', 'That address does not work.'); return; }
    this.ws = ws;
    ws.onopen = () => { if (this.ws === ws) this.set('waiting'); };
    ws.onmessage = (e) => {
      if (this.ws !== ws) return;
      if (typeof e.data === 'string' && e.data.startsWith('# ERROR')) { this.set('failed', e.data.slice(8)); return; }
      const line = parseLine(e.data);
      if (!line) return;
      this.pose = line; this.at = performance.now(); this.fire = line.fire;
      if (!this.zero) this.zero = { roll: line.roll, pitch: line.pitch };
      if (this.tap(line.fire, this.at)) this.rolls++;
      if (this.state !== 'live') this.set('live');
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null; this.pose = null; this.fire = false;
      this.set('failed', 'No answer from the LiteWing.');
      this.retry = setTimeout(() => this.connect(address), 3000);
    };
  }
  close() {
    clearTimeout(this.retry);
    const ws = this.ws; this.ws = null; this.pose = null; this.zero = null; this.fire = false;
    if (ws) ws.close();
  }
  // The way it is held now becomes "straight ahead".
  level() { if (this.pose) this.zero = { roll: this.pose.roll, pitch: this.pose.pitch }; }
  // Asks the board to measure the gyro's resting point again. It has to lie still for this.
  calibrate() { if (this.ws && this.ws.readyState === 1) this.ws.send('c'); this.zero = null; }
  stick(axes) {
    if (!this.pose || !this.zero || performance.now() - this.at > 500) return null; // stale: let go of the stick
    return tiltToStick(this.pose, this.zero, axes);
  }
  takeRoll() { const r = this.rolls > 0; this.rolls = 0; return r; }
}
