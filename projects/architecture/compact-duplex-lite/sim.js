// =============================================================================
// COMPACT DUPLEX LITE — SIMULATIONS (10-year plan, M5)
// Rule-of-thumb models over plan.js, for spotting everyday problems before they are built, not for engineering
// sign-off: sun and heat, monsoon rain and drainage, airflow, and water and plumbing load. Pure JS with no viewer
// code, so the same numbers show in the viewer's Simulate panel, in check-plan.mjs and in the generated issue list.
// Every assumption is in ASSUME, with where it comes from; change one there and every result follows.
// Directions: plan +x = North, +y = East (plan.js DIR). Heights in feet above ground unless named otherwise.
// =============================================================================
import * as P from './plan.js';

export const ASSUME = {
  site: { lat: 11.66, lon: 78.15, name: 'Salem, Tamil Nadu' },
  // sun: clear-sky beam from the Meinel air-mass formula; glass lets ~75% of the sun's heat through (clear single
  // glazing), an open grille all of it
  shgcGlass: 0.75, shgcGrille: 1,
  hotGain: 450,             // W of direct sun through the windows of one room at the hottest hour that marks it as hot
  // rain: the plan's design burst (PLAN-10-YEARS.md); about 950 mm a year (approximate long-term average for Salem,
  // most of it in the north-east monsoon, October–December); 80% of what falls on a roof reaches the pipe
  stormMmHr: 100, annualMm: 950, runoff: 0.8,
  pipeLps: 3,               // what one 110 mm roof outlet is taken to pass, conservative (the outlet limits, not the pipe)
  twoOutletsOver: 40,       // m²: a roof bigger than this gets two outlets, so one blocked outlet can't pond it
  rainAngle: 45,            // degrees from vertical for wind-driven rain in a monsoon squall
  sumpL: 10000,             // BUDGET-PLAN.md: 10,000 L sump by the motor room
  // airflow: summer and south-west monsoon winds from the south-west, north-east monsoon winds from the north-east
  winds: [{ id: 'summer', name: 'Summer and SW monsoon', from: 225 }, { id: 'ne', name: 'NE monsoon', from: 45 }],
  // water: NBC 2016 / IS 1172 domestic use, 135 L per person per day, split by use
  people: 6, lpcd: 135,
  use: { drinking: 5, cooking: 5, bathing: 55, clothes: 20, utensils: 10, cleaning: 10, flushing: 30 },
  tankL: 2 * 2000,          // the two roof tanks
  pumpLph: 2000,            // assumed for a 1 HP domestic pump; read the real figure off the pump's plate
  heaterL: 250,             // the solar heater as drawn (tank about 1'-7" across, 6'-2" long): a 250 L a day class
  hotLpp: 35,               // L of hot water a person uses a day (bath, kitchen)
  minBar: 0.5,              // below this a shower is weak and many water heaters won't switch on
  showerHead: 6.5,          // shower rose above its floor
  pipeLpm: 0.28,            // L held per metre of 22 mm hot pipe (19 mm bore)
};

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const FT2M2 = 0.09290304, FT2M = 0.3048;
const FACE = { '+y': [1, 0], '-y': [-1, 0], '+x': [0, 1], '-x': [0, -1] };   // outward normal as [east, north]
const LV = P.LEVELS, ffl = l => LV[l].ffl;


/* ------------------------------------------------------------------ sun --- */
// Sun position on the 15th of a month at a local solar hour: altitude and azimuth (degrees, azimuth from north,
// clockwise) and a unit vector [east, north, up].
export function sunPosition(month, hour, lat = ASSUME.site.lat) {
  const n = Math.round(30.42 * (month - 1) + 15), dec = rad(23.45 * Math.sin(rad(360 / 365 * (284 + n))));
  const H = rad(15 * (hour - 12)), phi = rad(lat);
  const sinAlt = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  const alt = Math.asin(clamp(sinAlt, -1, 1));
  const az = Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(phi) - Math.cos(dec) * Math.cos(H) * Math.sin(phi));
  const A = (deg(az) + 360) % 360;
  return { alt: deg(alt), az: A, vec: [Math.cos(alt) * Math.sin(rad(A)), Math.cos(alt) * Math.cos(rad(A)), Math.sin(alt)] };
}
// clear-sky beam (W/m²) at a sun altitude
export const beam = alt => alt <= 1 ? 0 : 1353 * Math.pow(0.7, Math.pow(1 / Math.sin(rad(alt)), 0.678));

const indoor = r => r && !r.outdoor && !r.void;
const skirt = P.SITE.skirt;
// is an opening on the line of the ground-floor tiled eave (it covers it)?
function underSkirt(sp, level) {
  if (level !== 0 || !skirt) return false;
  const pts = skirt.path;
  for (let i = 0; i < pts.length - 1; i++) {
    const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]], horiz = Math.abs(y0 - y1) < 0.01;   // horiz: along x, at y = y0
    if (horiz !== (sp.axis === 'h')) continue;
    const c = horiz ? y0 : x0, [a, b] = horiz ? [Math.min(x0, x1), Math.max(x0, x1)] : [Math.min(y0, y1), Math.max(y0, y1)];
    if (Math.abs(c - sp.c) < 0.6 && sp.s >= a - 0.01 && sp.e <= b + 0.01) return true;
  }
  return false;
}
// what shades an opening from above, as an overhang `d` feet out at `h` feet above its floor; enclosed = in a courtyard
function coverOf(o, sp, other, level) {
  if (!other) return o.head <= 8.5 ? { kind: 'sunshade', d: 1.75, h: o.head + 0.15 } : { kind: 'none', d: 0 };
  if (other.void || other.id === 'courtyard') return { kind: 'courtyard', enclosed: true };
  if (P.roomsAbove(other.id).length) {
    const q = other.rects.find(([x0, y0, x1, y1]) => sp.axis === 'h' ? sp.s >= x0 - 0.5 && sp.e <= x1 + 0.5 : sp.s >= y0 - 0.5 && sp.e <= y1 + 0.5) || other.rects[0];
    return { kind: 'floor above', d: sp.axis === 'h' ? q[3] - q[1] : q[2] - q[0], h: P.WALL_H };
  }
  if (underSkirt(sp, level)) {
    const t = Math.tan(rad(skirt.pitch));
    return { kind: 'tiled eave', d: skirt.depth + 0.375, h: skirt.top - ffl(0) - skirt.depth * t };
  }
  return { kind: 'none', d: 0 };
}
// One entry per opening between an indoor room and the outside (open air or an outdoor room): the room, which way it
// faces, its glass area and its cover.
function outerOpenings(list, kind) {
  return list.map(o => {
    const sp = P.openingSpan(o); if (!sp) return null;
    const R = id => id ? P.roomById[id] : null, [pr, mr] = [R(sp.iv.plus), R(sp.iv.minus)];
    let room, other, dir;
    if (indoor(pr) && !indoor(mr)) [room, other, dir] = [pr, mr, '-'];
    else if (indoor(mr) && !indoor(pr)) [room, other, dir] = [mr, pr, '+'];
    else return null;
    const key = dir + (sp.axis === 'h' ? 'y' : 'x'), level = P.LEVELS.findIndex(L => L.id === (o.level ?? 0));
    const sill = kind === 'door' ? 0 : o.sill ?? 2.5, head = kind === 'door' ? P.DOOR_H : o.head ?? 7;
    return { o, kind, sp, level: o.level ?? 0, room: room.id, other: other?.id ?? null, key, face: P.DIR[key], n: FACE[key],
      sill, head, w: o.w, area: o.w * (head - sill), grille: !!o.grille, cover: coverOf({ ...o, sill, head }, sp, other, o.level ?? 0) };
  }).filter(Boolean);
}
export const WINDOWS_OUT = outerOpenings(P.WINDOWS, 'window');
export const DOORS_OUT = outerOpenings(P.DOORS, 'door');

// share of an opening's height in direct sun (0–1) for a sun vector
export function sunlit(win, vec) {
  const dot = vec[0] * win.n[0] + vec[1] * win.n[1];
  if (dot <= 0 || vec[2] <= 0 || win.cover.enclosed) return 0;
  if (!win.cover.d) return 1;
  const shadow = win.cover.h - win.cover.d * vec[2] / dot;          // the overhang's shadow line on the wall
  return clamp((Math.min(win.head, shadow) - win.sill) / (win.head - win.sill));
}
// direct solar heat (W) through one window
export function windowGain(win, sun) {
  const dot = sun.vec[0] * win.n[0] + sun.vec[1] * win.n[1];
  if (dot <= 0) return 0;
  return beam(sun.alt) * dot * sunlit(win, sun.vec) * win.area * FT2M2 * (win.grille ? ASSUME.shgcGrille : ASSUME.shgcGlass);
}
// W of direct sun into each room at one month and hour
export function roomGains(month, hour) {
  const sun = sunPosition(month, hour), out = {};
  for (const w of WINDOWS_OUT) out[w.room] = (out[w.room] || 0) + windowGain(w, sun);
  return out;
}
// kWh of direct sun into each room over one day
export function dayGains(month) {
  const out = {};
  for (let h = 6; h <= 18; h += 0.5) for (const [id, W] of Object.entries(roomGains(month, h))) out[id] = (out[id] || 0) + W * 0.5 / 1000;
  return out;
}
const LIVE = /bed|hall|family|lounge|studio|game|dining|kitchen|oonjal|foyer|worker_room|gate_store/;
const lived = id => LIVE.test(id) && !/bath|wardrobe/.test(id);
const nm = id => P.roomById[id]?.name || id;

export function heatSim() {
  const issues = [], rooms = {};
  // the hottest stretch: April afternoons
  for (let h = 12; h <= 17; h += 0.5) for (const [id, W] of Object.entries(roomGains(4, h))) if (!rooms[id] || W > rooms[id].peak) rooms[id] = { peak: W, hour: h };
  const apr = dayGains(4), dec = dayGains(12);
  for (const [id, r] of Object.entries(rooms)) { r.aprKWh = apr[id] || 0; r.decKWh = dec[id] || 0; }
  for (const [id, r] of Object.entries(rooms).sort((a, b) => b[1].peak - a[1].peak)) {
    if (!lived(id) || r.peak < ASSUME.hotGain) continue;
    const sun = sunPosition(4, r.hour), worst = WINDOWS_OUT.filter(w => w.room === id).map(w => ({ w, W: windowGain(w, sun) })).sort((a, b) => b.W - a.W)[0];
    issues.push({ sim: 'heat', room: id, level: P.roomById[id].level, at: worst && [worst.w.o.x, worst.w.o.y],
      title: `${nm(id)} takes about ${Math.round(r.peak / 10) * 10} W of direct sun on April afternoons (${hh(r.hour)})`,
      why: worst ? `Mostly through its ${worst.w.w}' ${worst.w.face.toLowerCase()} window, ${coverText(worst.w.cover)}.` : '',
      fix: worst && /West|South/.test(worst.w.face)
        ? 'Deepen that window\'s sunshade to 2\'-6" with side fins, or add an outside bamboo chick blind; light-coloured curtains inside.'
        : 'Add an outside blind or a deeper sunshade over that window.' });
  }
  // west and south openings with nothing over them
  for (const w of WINDOWS_OUT.filter(w => w.cover.kind === 'none' && /West|South/.test(w.face) && lived(w.room)))
    issues.push({ sim: 'heat', room: w.room, level: w.level, at: [w.o.x, w.o.y], title: `${nm(w.room)}: a ${w.face.toLowerCase()} window with no sunshade`,
      why: `It ${w.other ? `opens onto the ${nm(w.other).toLowerCase()}, open to the sky` : 'is set high, above the sunshade line'}, so nothing shades it from the afternoon sun.`,
      fix: 'Add a 1\'-9" sunshade with a drip groove over it.' });
  const sunny = Object.entries(rooms).filter(([id, r]) => /bed/.test(id) && r.decKWh > 0.3).map(([id]) => nm(id));
  const notes = [`April afternoon peak per room (W of direct sun) and kWh a day in April and December, from ${WINDOWS_OUT.length} outer windows.`];
  if (sunny.length) notes.push(`Winter sun reaches ${sunny.join(', ')} in December, welcome in the cooler months.`);
  return { rooms, issues, notes };
}
const hh = h => `${Math.floor(h) > 12 ? Math.floor(h) - 12 : Math.floor(h)}${h % 1 ? ':30' : ''} ${h >= 12 ? 'pm' : 'am'}`;
const coverText = c => c.kind === 'none' ? 'with no sunshade' : c.kind === 'sunshade' ? `under a ${c.d}' sunshade` : c.kind === 'courtyard' ? 'onto the courtyard' : `under the ${c.kind} (${c.d.toFixed(1)}' deep)`;

/* ----------------------------------------------------------------- rain --- */
// Roofs that collect rain: every roof-terrace space, the cabin roofs over the indoor rooms up there, and every open
// first-floor terrace with nothing above it. The ground-floor tiled eave sheds its water off its edge.
export function catchments() {
  const top = LV.length - 1;
  return P.ROOMS.filter(r => r.level === top || (r.outdoor && !r.grade && !r.void && r.level > 0 && !P.roomsAbove(r.id).length))
    .map(r => ({ id: r.id, name: r.name, level: r.level, m2: P.roomArea(r) * FT2M2, roofOf: indoor(r) }));
}
const lps = m2 => m2 * ASSUME.stormMmHr / 3600 * ASSUME.runoff;     // litres a second off a roof in the design storm

export function rainSim() {
  const issues = [], notes = [], C = catchments(), pipes = P.DOWNPIPES || [];
  // group roofs by the outlets that serve them
  const groups = new Map();
  for (const c of C) {
    const serving = pipes.filter(p => p.serves.includes(c.id)).map(p => p.id).sort().join('+');
    if (!serving) { issues.push({ sim: 'rain', room: c.id, level: c.level, title: `${c.name} has no rain-water outlet`, why: `About ${Math.round(c.m2)} m² of roof with nowhere to drain.`, fix: 'Give it an outlet and a downpipe on a back or side wall.' }); continue; }
    const g = groups.get(serving) || { pipes: serving.split('+'), roofs: [], m2: 0 };
    g.roofs.push(c); g.m2 += c.m2; groups.set(serving, g);
  }
  const rows = [];
  for (const g of groups.values()) {
    const flow = lps(g.m2), each = flow / g.pipes.length, ps = g.pipes.map(id => pipes.find(p => p.id === id)), names = g.roofs.map(r => r.name).join(' + ');
    rows.push({ pipes: g.pipes, roofs: g.roofs.map(r => r.id), m2: g.m2, lps: flow, each });
    const at = [ps[0].x, ps[0].y], level = Math.max(...g.roofs.map(r => r.level));
    if (each > ASSUME.pipeLps) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at, title: `${names}: the outlets can't keep up in a ${ASSUME.stormMmHr} mm/hr storm`, why: `${flow.toFixed(1)} L/s on ${g.pipes.length} outlet(s), ${each.toFixed(1)} L/s each against about ${ASSUME.pipeLps}.`, fix: 'Add another outlet and downpipe.' });
    if (g.m2 > ASSUME.twoOutletsOver && g.pipes.length < 2) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at, title: `${names}: one outlet for ${Math.round(g.m2)} m² of roof`, why: 'A single outlet blocked by leaves or a plastic cover ponds the whole terrace and the water finds the cracks.', fix: 'Add a second outlet at the other end, and a dome grating on each.' });
    for (const p of ps) {
      if (p.spout) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at: [p.x, p.y], title: `${names} throws its water out of a spout onto the tiled roof`, why: `${each.toFixed(1)} L/s lands on one spot of the clay tiles; the tiles under it crack, moss grows and the eave below overflows onto the thinnai.`, fix: 'Run a downpipe from the spout down the wall to the ground, through a lead collar where it passes the tiles, or line that strip of roof with a sheet channel.' });
      if (p.concealed) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at: [p.x, p.y], title: `${names} drains through a pipe hidden in the wall`, why: 'A buried pipe that leaks or chokes shows up as damp plaster inside, and you have to break the wall to fix it.', fix: 'Use a UPVC pipe in a chase with a removable cover, and a cleaning eye at the foot.' });
      if (p.y > P.BLOCK[3] - 1 && !p.concealed) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at: [p.x, p.y], title: `Downpipe ${p.id} comes down the street face`, why: 'Seen from the gate, and the splash stains the front.', fix: 'Move it to a side wall.' });
    }
  }
  // the tiled eave drips just past the thinnai's edge
  if (skirt && P.SITE.floors?.thinnai) {
    const edge = P.SITE.floors.thinnai[0][0], drip = -0.375 - skirt.depth, gap = edge - drip;
    if (gap < 1) issues.push({ sim: 'rain', room: 'thinnai', level: 0, at: [edge, 23], title: `The tiled eave drips only ${Math.round(gap * 12)}" beyond the thinnai's edge`, why: 'Rain off the tiles splashes back onto the thinnai edge and the plinth wall below it, which stays damp all monsoon.', fix: 'A 1\'-6" pebble bed along the drip line, or a half-round gutter on the eave.' });
  }
  // wind-driven rain on windows with nothing over them that face a monsoon wind
  const windward = w => ASSUME.winds.some(wd => Math.sin(rad(wd.from)) * w.n[0] + Math.cos(rad(wd.from)) * w.n[1] > 0.35);
  for (const w of WINDOWS_OUT.filter(w => w.cover.kind === 'none' && windward(w))) issues.push({ sim: 'rain', room: w.room, level: w.level, at: [w.o.x, w.o.y], title: `${nm(w.room)}: the ${w.face.toLowerCase()} window takes the monsoon rain on its glass`, why: `Nothing over it${w.other ? `, onto the ${nm(w.other).toLowerCase()}` : ''}, and it faces a monsoon wind, so water runs down the frame into the sill.`, fix: 'Add a sunshade with a drip groove, slope the sill outwards with a throating under it.' });
  // the courtyard skylight
  const sky = P.ROOMS.find(r => r.cap);
  if (sky) {
    const ang = deg(Math.atan(sky.cap.overhang / sky.cap.rise));
    notes.push(`The courtyard skylight's cap keeps out rain driven at up to ${Math.round(ang)}° from vertical (design squall ${ASSUME.rainAngle}°).`);
    if (ang < ASSUME.rainAngle) issues.push({ sim: 'rain', room: sky.id, level: sky.level, title: 'Driven rain gets under the skylight cap', why: `It keeps out rain only to ${Math.round(ang)}°.`, fix: 'Widen the overhang to at least its rise.' });
  }
  // the sump in a burst, and over a year
  const roofM2 = C.reduce((s, c) => s + c.m2, 0), burstL = roofM2 * ASSUME.stormMmHr * ASSUME.runoff, yearL = roofM2 * ASSUME.annualMm * ASSUME.runoff;
  const fillMin = ASSUME.sumpL / 2 / (burstL / 60);
  issues.push({ sim: 'rain', room: 'yard', level: 0, title: `One hour of heavy rain brings about ${Math.round(burstL / 1000)},000 L off the roofs, more than the ${ASSUME.sumpL.toLocaleString('en-IN')} L sump holds`, why: `With the sump half full it overflows in about ${Math.round(fillMin)} minutes, and no recharge pit is drawn to take the rest.`, fix: 'A recharge pit with a filter bed beside the sump for the overflow; a first-flush valve before the sump so the dirty first rain goes to the pit, not into drinking-water storage.' });
  notes.push(`Roofs: ${Math.round(roofM2)} m² in ${C.length} parts. In a ${ASSUME.stormMmHr} mm/hr storm they shed ${lps(roofM2).toFixed(1)} L/s; in an average year about ${Math.round(yearL / 1000)},000 L, roughly ${Math.round(yearL / (ASSUME.people * ASSUME.lpcd))} days of the household's water.`);
  return { rows, issues, notes, roofM2, burstL, yearL };
}

/* -------------------------------------------------------------- airflow --- */
// A ventilation score per room for each wind: 2 = air crosses the room (an opening facing the wind and one on another
// face), 1 = some air (one windward face, or one opening plus the courtyard drawing air up), 0 = still air.
const isVoid = id => P.roomById[id]?.void || id === 'courtyard';
const STACK = new Set(P.OPEN.flatMap(([a, b]) => isVoid(a) && !isVoid(b) ? [b] : isVoid(b) && !isVoid(a) ? [a] : []));
// Rooms joined by an arch, a wide opening or no wall at all share their air, so a room scores with its open-plan
// neighbours; a room behind a door scores on its own windows (doors shut at night).
export function openGroups() {
  const link = new Map(P.ROOMS.filter(indoor).map(r => [r.id, new Set([r.id])]));
  const join = (a, b) => { if (!link.has(a) || !link.has(b) || a === b) return; const m = new Set([...link.get(a), ...link.get(b)]); for (const id of m) link.set(id, m); };
  for (const d of P.DOORS.filter(d => d.type === 'arch' || d.type === 'opening')) { const [a, b] = P.doorRooms(d); join(a, b); }
  for (const L of P.LEVELS) for (const v of P.wallIntervals(L.id)) if (v.t <= 0 && v.plus && v.minus) join(v.plus, v.minus);
  return link;
}
export function airSim() {
  const issues = [], rooms = {}, groups = openGroups();
  const all = [...WINDOWS_OUT, ...DOORS_OUT];
  for (const r of P.ROOMS.filter(r => indoor(r))) {
    const g = groups.get(r.id), ops = all.filter(o => g.has(o.room)), faces = [...new Set(ops.map(o => o.key))], stack = [...g].some(id => STACK.has(id));
    const score = {};
    for (const wd of ASSUME.winds) {
      const s = [Math.sin(rad(wd.from)), Math.cos(rad(wd.from))], d = o => s[0] * o.n[0] + s[1] * o.n[1];
      const inlet = ops.filter(o => d(o) > 0.35), other = ops.filter(o => !inlet.length || o.key !== inlet[0].key);
      score[wd.id] = inlet.length && other.length ? 2 : inlet.length || (ops.length && stack) ? 1 : 0;
    }
    rooms[r.id] = { faces: faces.map(k => P.DIR[k]), openings: ops.length, own: all.filter(o => o.room === r.id).length, shared: g.size > 1 ? [...g].filter(id => id !== r.id) : [], stack, score };
  }
  for (const [id, a] of Object.entries(rooms)) {
    const r = P.roomById[id];
    if (r.floor === 'wet' && !a.own) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} has no window to the outside`, why: 'Steam and smell stay in; the ceiling and the grout grow mould.', fix: 'An exhaust fan ducted to the outside wall, on its own switch with the light.' });
    if (!lived(id)) continue;
    if (!a.openings && !a.stack) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} has no window or door to the outside`, why: 'It only gets air through the next room.', fix: 'Keep its door and the next room\'s windows open, a ceiling fan, or a ventilator high on a shared wall.' });
    else if (a.faces.length === 1 && !a.stack && a.score.summer < 2 && a.score.ne < 2) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} has windows on one side only (${a.faces[0].toLowerCase()})`, why: 'Air can come in but has no way out, so the room stays warm on still evenings.', fix: 'A ventilator high on an inner wall, or a jali above the door, so air crosses the room.' });
    else if (a.score.summer === 0) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} gets no breeze from the summer wind`, why: `Its openings face ${a.faces.join(' and ').toLowerCase()}, away from the south-west wind.`, fix: 'A ceiling fan, and open its windows in the evening when the wind turns.' });
  }
  const good = Object.entries(rooms).filter(([id, a]) => lived(id) && a.score.summer === 2).map(([id]) => nm(id));
  return { rooms, issues, notes: [`Cross breeze in the summer wind: ${good.join(', ') || 'none'}. A rule of thumb from which way each opening faces, not a CFD model.`] };
}

/* ---------------------------------------------------------------- water --- */
export function waterSim() {
  const A = ASSUME, issues = [], notes = [], day = A.people * A.lpcd;
  const tankDays = A.tankL / day, refillH = A.tankL / A.pumpLph, sumpDays = A.sumpL / day;
  const morning = A.people * (A.use.bathing + A.use.flushing * 0.4);           // 6–8 am: every bath and some flushing
  notes.push(`${A.people} people × ${A.lpcd} L = ${day} L a day (bathing ${A.people * A.use.bathing}, flushing ${A.people * A.use.flushing}, clothes ${A.people * A.use.clothes}).`);
  notes.push(`The two roof tanks (${A.tankL.toLocaleString('en-IN')} L) last about ${tankDays.toFixed(1)} days; the pump fills them from empty in about ${refillH.toFixed(1)} hours; the sump alone lasts ${Math.round(sumpDays)} days.`);
  notes.push(`Morning rush, 6 to 8 am: about ${Math.round(morning)} L, roughly ${Math.round(morning / A.tankL * 100)}% of the roof tanks.`);
  // pressure at every shower from the tanks on the service room roof
  const stand = P.FURNITURE.find(f => f.t === 'tankStand'), base = stand ? ffl(stand.level) + (stand.lift || 0) + (stand.leg || 0) : 0;
  const showers = P.FURNITURE.filter(f => f.t === 'shower').map(f => {
    const room = P.ROOMS.find(r => r.level === f.level && r.rects.some(([x0, y0, x1, y1]) => f.x >= x0 && f.x <= x1 && f.y >= y0 && f.y <= y1));
    const lift = (f.lift || 0) + ffl(f.level) + A.showerHead, bar = (base + 0.5 - lift) * FT2M * 0.0981;
    return { f, room: room?.id, bar, far: room?.annex || Math.hypot(f.x - (stand?.x ?? 0), f.y - (stand?.y ?? 0)) > 60 };
  });
  for (const s of showers) {
    if (s.far) continue;   // the outbuilding and far baths are on their own line
    if (s.bar < A.minBar) issues.push({ sim: 'water', room: s.room, level: s.f.level, at: [s.f.x, s.f.y], title: `${nm(s.room)}: only about ${s.bar.toFixed(2)} bar at the shower`, why: `The tanks stand only ${((base - (s.f.lift || 0) - ffl(s.f.level) - A.showerHead) * FT2M).toFixed(1)} m above the shower rose; under ${A.minBar} bar the shower is weak and an instant water heater may not switch on.`, fix: 'A small pressure pump (booster) on the upper-floor line, or raise the tank stand by 3 to 4 feet.' });
  }
  const minUp = showers.filter(s => !s.far && s.f.level > 0).reduce((m, s) => Math.min(m, s.bar), Infinity);
  const minDown = showers.filter(s => !s.far && s.f.level === 0).reduce((m, s) => Math.min(m, s.bar), Infinity);
  if (Number.isFinite(minUp) && minUp >= A.minBar && minUp < 0.7) issues.push({ sim: 'water', room: showers.find(s => s.bar === minUp)?.room, level: 1, title: `Upstairs showers get about ${minUp.toFixed(2)} bar, just enough`, why: 'A rain shower or a thermostatic mixer wants more, and the pressure drops further when two run at once.', fix: 'Leave room for a booster pump by the tanks, and use plain mixers upstairs.' });
  notes.push(`Gravity pressure from the tanks: ${Number.isFinite(minDown) ? minDown.toFixed(2) : '–'} bar at the ground-floor showers, ${Number.isFinite(minUp) ? minUp.toFixed(2) : '–'} bar upstairs.`);
  // hot water: the solar heater against the household's use, and the cold water wasted before it runs hot
  const hot = A.people * A.hotLpp;
  if (hot > A.heaterL * 0.9) issues.push({ sim: 'water', room: 'service_room', level: 2, title: `The solar heater is tight for ${A.people} people`, why: `About ${hot} L of hot water a day against a ${A.heaterL} L heater, and less on cloudy monsoon days.`, fix: 'Keep the geysers in the baths as backup; a 300 L heater when it is replaced.' });
  const heater = P.FURNITURE.find(f => f.t === 'solarHeater');
  if (heater) {
    const hx = heater.x, hy = heater.y, hz = ffl(heater.level) + (heater.lift || 0);
    const far = showers.filter(s => !s.far).map(s => ({ ...s, run: (Math.abs(s.f.x - hx) + Math.abs(s.f.y - hy) + (hz - ffl(s.f.level))) * FT2M })).filter(s => s.run > 15);
    for (const s of far) issues.push({ sim: 'water', room: s.room, level: s.f.level, at: [s.f.x, s.f.y], title: `${nm(s.room)} waits for solar hot water`, why: `About ${Math.round(s.run)} m of pipe from the heater on the roof, so about ${(s.run * A.pipeLpm).toFixed(1)} L of cold water runs out before it turns hot, every time.`, fix: 'Insulate the hot pipe; use this bath\'s geyser for quick washes, or a return loop with a small timer pump.' });
  }
  // the outside tap on the roof
  const roofTap = base - ffl(2) - 3, rb = roofTap * FT2M * 0.0981;
  if (rb < A.minBar) issues.push({ sim: 'water', room: 'service_room', level: 2, title: `The washing tap in the roof service room gets about ${rb.toFixed(2)} bar`, why: 'It is only a few feet below the tanks, so a washing machine there would fill very slowly.', fix: 'Fine for a bucket and the washing stone; put a washing machine on the ground floor (the wash area) instead.' });
  return { issues, notes, day, tankDays, refillH, showers };
}

/* ---------------------------------------------------------- everything --- */
export const SIMS = [
  { id: 'heat', name: 'Sun and heat', run: heatSim },
  { id: 'rain', name: 'Rain and drainage', run: rainSim },
  { id: 'air', name: 'Airflow', run: airSim },
  { id: 'water', name: 'Water and plumbing', run: waterSim },
];
export function runAll() {
  const out = {};
  for (const s of SIMS) out[s.id] = s.run();
  return out;
}
