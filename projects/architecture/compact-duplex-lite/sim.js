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
  // an outside bamboo chick blind (or louvred blind) lets about a quarter of the sun's heat through when it is down;
  // the family is taken to lower it on afternoons from March to June (an assumption about habit, not the building)
  blindFactor: 0.25, blindMonths: [3, 4, 5, 6], blindFrom: 13,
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
// is there a pebble splash bed under the tiled eave's drip line?
const splashBed = () => { const b = P.SITE.splash, drip = -0.375 - (P.SITE.skirt?.depth ?? 0); return !!b && b[0] <= drip && b[2] >= drip; };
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
  if (o.shade) return { kind: 'sunshade', d: o.shade.d, h: o.head + 0.15, fins: o.shade.fins || 0, blind: !!o.shade.blind };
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
  const tall = clamp((Math.min(win.head, shadow) - win.sill) / (win.head - win.sill));
  if (!win.cover.fins) return tall;
  // side fins: the sun's sideways angle along the wall throws one fin's shadow across part of the width
  const side = Math.abs(vec[0] * win.n[1] - vec[1] * win.n[0]) / dot;
  return tall * clamp(1 - win.cover.fins * side / win.w);
}
// is the outside blind down at this month and hour?
export const blindDown = (win, month, hour) => !!win.cover.blind && ASSUME.blindMonths.includes(month) && hour >= ASSUME.blindFrom;
// direct solar heat (W) through one window
export function windowGain(win, sun, month, hour) {
  const dot = sun.vec[0] * win.n[0] + sun.vec[1] * win.n[1];
  if (dot <= 0) return 0;
  const blind = month != null && blindDown(win, month, hour) ? ASSUME.blindFactor : 1;
  return beam(sun.alt) * dot * sunlit(win, sun.vec) * win.area * FT2M2 * (win.grille ? ASSUME.shgcGrille : ASSUME.shgcGlass) * blind;
}
// W of direct sun into each room at one month and hour
export function roomGains(month, hour) {
  const sun = sunPosition(month, hour), out = {};
  for (const w of WINDOWS_OUT) out[w.room] = (out[w.room] || 0) + windowGain(w, sun, month, hour);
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
    const sun = sunPosition(4, r.hour), worst = WINDOWS_OUT.filter(w => w.room === id).map(w => ({ w, W: windowGain(w, sun, 4, r.hour) })).sort((a, b) => b.W - a.W)[0];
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
const coverText = c => c.kind === 'none' ? 'with no sunshade' : c.kind === 'sunshade' ? `under a ${c.d}' sunshade${c.fins ? ' with fins' : ''}${c.blind ? ' and an outside blind' : ''}` : c.kind === 'courtyard' ? 'onto the courtyard' : `under the ${c.kind} (${c.d.toFixed(1)}' deep)`;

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
      if (p.concealed && !p.chase) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at: [p.x, p.y], title: `${names} drains through a pipe hidden in the wall`, why: 'A buried pipe that leaks or chokes shows up as damp plaster inside, and you have to break the wall to fix it.', fix: 'Use a UPVC pipe in a chase with a removable cover, and a cleaning eye at the foot.' });
      if (p.y > P.BLOCK[3] - 1 && !p.concealed) issues.push({ sim: 'rain', room: g.roofs[0].id, level, at: [p.x, p.y], title: `Downpipe ${p.id} comes down the street face`, why: 'Seen from the gate, and the splash stains the front.', fix: 'Move it to a side wall.' });
    }
  }
  // the tiled eave drips just past the thinnai's edge
  if (skirt && P.SITE.floors?.thinnai) {
    const edge = P.SITE.floors.thinnai[0][0], drip = -0.375 - skirt.depth, gap = edge - drip;
    if (splashBed()) notes.push(`The tiled eave drips ${Math.round(gap * 12)}" beyond the thinnai's edge, onto a pebble splash bed.`);
    else if (gap < 1) issues.push({ sim: 'rain', room: 'thinnai', level: 0, at: [edge, 23], title: `The tiled eave drips only ${Math.round(gap * 12)}" beyond the thinnai's edge`, why: 'Rain off the tiles splashes back onto the thinnai edge and the plinth wall below it, which stays damp all monsoon.', fix: 'A 1\'-6" pebble bed along the drip line, or a half-round gutter on the eave.' });
  }
  // wind-driven rain on windows with nothing over them that face a monsoon wind
  const windward = w => ASSUME.winds.some(wd => Math.sin(rad(wd.from)) * w.n[0] + Math.cos(rad(wd.from)) * w.n[1] > 0.35);
  for (const w of WINDOWS_OUT.filter(w => w.cover.kind === 'none' && windward(w))) issues.push({ sim: 'rain', room: w.room, level: w.level, at: [w.o.x, w.o.y], title: `${nm(w.room)}: the ${w.face.toLowerCase()} window takes the monsoon rain on its glass`, why: `Nothing shelters it${w.other ? ` (it opens onto the ${nm(w.other).toLowerCase()})` : ''} and it faces a monsoon wind, so water runs down the frame into the sill.`, fix: 'Add a sunshade with a drip groove, slope the sill outwards with a throating under it.' });
  // the courtyard skylight
  const sky = P.ROOMS.find(r => r.cap);
  if (sky) {
    const ang = deg(Math.atan(sky.cap.overhang / sky.cap.rise));
    notes.push(`The courtyard skylight's cap keeps out rain driven at up to ${Math.round(ang)}° from vertical (design squall ${ASSUME.rainAngle}°).`);
    if (ang < ASSUME.rainAngle) issues.push({ sim: 'rain', room: sky.id, level: sky.level, title: 'Driven rain gets under the skylight cap', why: `It keeps out rain only to ${Math.round(ang)}°.`, fix: 'Widen the overhang to at least its rise.' });
  }
  // the sump in a burst, and over a year
  const roofM2 = C.reduce((s, c) => s + c.m2, 0), burstL = roofM2 * ASSUME.stormMmHr * ASSUME.runoff, yearL = roofM2 * ASSUME.annualMm * ASSUME.runoff;
  const fillMin = ASSUME.sumpL / 2 / (burstL / 60), R = P.RWH;
  if (R?.recharge?.length && R.overflow && R.firstFlush) {
    const wellL = R.recharge.reduce((a, w) => a + Math.PI * (w.d / 2) ** 2 * w.depth * 28.317 * 0.4, 0);   // 40% voids in the fill
    notes.push(`In an hour of heavy rain (about ${Math.round(burstL / 1000)},000 L off the roofs) the half-full sump fills in about ${Math.round(fillMin)} minutes; the overflow goes to the recharge well (about ${Math.round(wellL / 100) * 100} L of space in its fill, plus what soaks away), then to the ${R.overflow}. A first-flush valve keeps the first, dirty rain out of the sump.`);
  } else issues.push({ sim: 'rain', room: 'yard', level: 0, title: `One hour of heavy rain brings about ${Math.round(burstL / 1000)},000 L off the roofs, more than the ${ASSUME.sumpL.toLocaleString('en-IN')} L sump holds`, why: `With the sump half full it overflows in about ${Math.round(fillMin)} minutes, and no recharge pit is drawn to take the rest.`, fix: 'A recharge pit with a filter bed beside the sump for the overflow; a first-flush valve before the sump so the dirty first rain goes to the pit, not into drinking-water storage.' });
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
  // a jali ventilator over a door lets air through with the door shut
  for (const d of P.DOORS.filter(d => d.type === 'arch' || d.type === 'opening' || d.vent)) { const [a, b] = P.doorRooms(d); join(a, b); }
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
    if (r.floor === 'wet' && !a.own && !P.FURNITURE.some(f => f.t === 'exhaustFan' && f.room === id)) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} has no window to the outside`, why: 'Steam and smell stay in; the ceiling and the grout grow mould.', fix: 'An exhaust fan ducted to the outside wall, on its own switch with the light.' });
    if (!lived(id)) continue;
    if (!a.openings && !a.stack) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} has no window or door to the outside`, why: 'It only gets air through the next room.', fix: 'Keep its door and the next room\'s windows open, a ceiling fan, or a ventilator high on a shared wall.' });
    else if (a.faces.length === 1 && !a.stack && a.score.summer < 2 && a.score.ne < 2) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} has windows on one side only (${a.faces[0].toLowerCase()})`, why: 'Air can come in but has no way out, so the room stays warm on still evenings.', fix: 'A ventilator high on an inner wall, or a jali above the door, so air crosses the room.' });
    else if (a.score.summer === 0) issues.push({ sim: 'air', room: id, level: r.level, title: `${r.name} gets no breeze from the summer wind`, why: `Its openings face ${a.faces.join(' and ').toLowerCase()}, away from the south-west wind.`, fix: 'A ceiling fan, and open its windows in the evening when the wind turns.' });
  }
  const good = Object.entries(rooms).filter(([id, a]) => lived(id) && a.score.summer === 2).map(([id]) => nm(id));
  return { rooms, issues, notes: [`Cross breeze in the summer wind: ${good.join(', ') || 'none'}. A rule of thumb from which way each opening faces, not a CFD model.`] };
}

/* ---------------------------------------------------------------- water --- */
const boosted = level => !!P.PLUMBING?.booster?.levels.includes(level);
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
    const lift = (f.lift || 0) + ffl(f.level) + A.showerHead, gravity = (base + 0.5 - lift) * FT2M * 0.0981;
    const bar = boosted(f.level) ? Math.max(gravity, P.PLUMBING.booster.bar) : gravity;
    return { f, room: room?.id, bar, gravity, far: room?.annex || Math.hypot(f.x - (stand?.x ?? 0), f.y - (stand?.y ?? 0)) > 60 };
  });
  for (const s of showers) {
    if (s.far) continue;   // the outbuilding and far baths are on their own line
    if (s.bar < A.minBar) issues.push({ sim: 'water', room: s.room, level: s.f.level, at: [s.f.x, s.f.y], title: `${nm(s.room)}: only about ${s.bar.toFixed(2)} bar at the shower`, why: `The tanks stand only ${((base - (s.f.lift || 0) - ffl(s.f.level) - A.showerHead) * FT2M).toFixed(1)} m above the shower rose; under ${A.minBar} bar the shower is weak and an instant water heater may not switch on.`, fix: 'A small pressure pump (booster) on the upper-floor line, or raise the tank stand by 3 to 4 feet.' });
  }
  if (P.PLUMBING?.booster) notes.push(`A booster pump holds about ${P.PLUMBING.booster.bar} bar on the ${P.PLUMBING.booster.levels.map(l => ['ground-floor', 'first-floor', 'roof'][l]).join(' and ')} lines; by gravity alone the upstairs showers would get ${showers.filter(s => !s.far && s.f.level > 0).reduce((m, s) => Math.min(m, s.gravity), Infinity).toFixed(2)} bar.`);
  const minUp = showers.filter(s => !s.far && s.f.level > 0).reduce((m, s) => Math.min(m, s.bar), Infinity);
  const minDown = showers.filter(s => !s.far && s.f.level === 0).reduce((m, s) => Math.min(m, s.bar), Infinity);
  if (Number.isFinite(minUp) && minUp >= A.minBar && minUp < 0.7) issues.push({ sim: 'water', room: showers.find(s => s.bar === minUp)?.room, level: 1, title: `Upstairs showers get about ${minUp.toFixed(2)} bar, just enough`, why: 'A rain shower or a thermostatic mixer wants more, and the pressure drops further when two run at once.', fix: 'Leave room for a booster pump by the tanks, and use plain mixers upstairs.' });
  notes.push(`Pressure at the showers: ${Number.isFinite(minDown) ? minDown.toFixed(2) : '–'} bar at the ground-floor showers, ${Number.isFinite(minUp) ? minUp.toFixed(2) : '–'} bar upstairs.`);
  // hot water: the solar heater against the household's use, and the cold water wasted before it runs hot
  const hot = A.people * A.hotLpp;
  if (hot > A.heaterL * 0.9) issues.push({ sim: 'water', room: 'service_room', level: 2, title: `The solar heater is tight for ${A.people} people`, why: `About ${hot} L of hot water a day against a ${A.heaterL} L heater, and less on cloudy monsoon days.`, fix: 'Keep the geysers in the baths as backup; a 300 L heater when it is replaced.' });
  const heater = P.FURNITURE.find(f => f.t === 'solarHeater');
  if (heater) {
    const hx = heater.x, hy = heater.y, hz = ffl(heater.level) + (heater.lift || 0);
    const far = showers.filter(s => !s.far).map(s => ({ ...s, run: (Math.abs(s.f.x - hx) + Math.abs(s.f.y - hy) + (hz - ffl(s.f.level))) * FT2M })).filter(s => s.run > 15);
    const loop = P.PLUMBING?.hotLoop;
    if (loop && far.length) notes.push(`The hot-water loop (pump on a timer, ${loop.timer.join(' and ')}) keeps hot water near every bath, so about ${loop.leftInPipe} L runs cold first instead of up to ${Math.max(...far.map(s => s.run * A.pipeLpm)).toFixed(1)} L at the farthest bath.`);
    if (!loop) for (const s of far) issues.push({ sim: 'water', room: s.room, level: s.f.level, at: [s.f.x, s.f.y], title: `${nm(s.room)} waits for solar hot water`, why: `About ${Math.round(s.run)} m of pipe from the heater on the roof, so about ${(s.run * A.pipeLpm).toFixed(1)} L of cold water runs out before it turns hot, every time.`, fix: 'Insulate the hot pipe; use this bath\'s geyser for quick washes, or a return loop with a small timer pump.' });
  }
  // the outside tap on the roof
  const roofTap = base - ffl(2) - 3, rb = boosted(2) ? Math.max(roofTap * FT2M * 0.0981, P.PLUMBING.booster.bar) : roofTap * FT2M * 0.0981;
  if (rb < A.minBar) issues.push({ sim: 'water', room: 'service_room', level: 2, title: `The washing tap in the roof service room gets about ${rb.toFixed(2)} bar`, why: 'It is only a few feet below the tanks, so a washing machine there would fill very slowly.', fix: 'Fine for a bucket and the washing stone; put a washing machine on the ground floor (the wash area) instead.' });
  return { issues, notes, day, tankDays, refillH, showers };
}

/* --------------------------------------------------------- day in the life --- */
// A weekday for a family of six, 5 am to 11 pm (10-year plan, M6): grandparents in the step-free suite 2, the parents
// in the master suite upstairs (the mother works from the studio), two school children sharing bedroom 3. Each person
// walks the shortest way through the doors, arches and the stair from one activity to the next. Out: footfall per room,
// stair climbs and walking per person, bath queues, the kitchen and dining at their busiest, baths running at once.
export const FAMILY = [
  { id: 'thatha', name: 'Grandfather', color: 0x6a4c93, day: [
    ['5:30', 'bed2_bath', 20, 'wash'], ['5:50', 'pooja', 15, 'prayer'], ['6:05', 'sitout', 85, 'newspaper'], ['7:30', 'bed2_bath', 30, 'bath'],
    ['8:00', 'dining', 30, 'breakfast'], ['8:30', 'hall', 120, 'TV and visitors'], ['10:30', 'kitchen_garden', 60, 'garden'], ['11:30', 'oonjal', 60, 'swing'],
    ['12:30', 'dining', 30, 'lunch'], ['13:00', 'bed2_bed', 90, 'nap'], ['14:30', 'family', 120, 'TV'], ['16:30', 'sitout', 90, 'tea and neighbours'],
    ['18:00', 'pooja', 15, 'prayer'], ['18:15', 'family', 120, 'TV'], ['20:15', 'dining', 30, 'dinner'], ['20:45', 'family', 60, 'TV'],
    ['21:45', 'bed2_bath', 15, 'wash'], ['22:00', 'bed2_bed', 60, 'sleep']] },
  { id: 'paati', name: 'Grandmother', color: 0xc8553d, day: [
    ['5:00', 'bed2_bath', 15, 'wash'], ['5:15', 'sitout', 15, 'kolam'], ['5:30', 'pooja', 20, 'prayer'], ['5:50', 'kitchen', 70, 'coffee and breakfast'],
    ['7:00', 'bed2_bath', 20, 'bath'], ['7:20', 'kitchen', 40, 'breakfast'], ['8:00', 'dining', 30, 'breakfast'], ['8:30', 'kitchen', 90, 'lunch'],
    ['10:00', 'out_wash', 30, 'vessels'], ['10:30', 'oonjal', 120, 'rest'], ['12:30', 'dining', 30, 'lunch'], ['13:00', 'bed2_bed', 90, 'nap'],
    ['14:30', 'kitchen_garden', 30, 'herbs'], ['15:00', 'kitchen', 30, 'tea'], ['15:30', 'family', 150, 'TV'], ['18:00', 'pooja', 20, 'lamp'],
    ['18:20', 'kitchen', 115, 'dinner'], ['20:15', 'dining', 30, 'dinner'], ['20:45', 'family', 60, 'TV'], ['21:45', 'bed2_bed', 75, 'sleep']] },
  { id: 'appa', name: 'Father', color: 0x2a6f97, day: [
    ['5:45', 'master_bath', 20, 'wash'], ['6:05', 'roof_ne', 45, 'yoga'], ['6:50', 'master_bath', 25, 'bath'], ['7:15', 'master_wardrobe', 10, 'dress'],
    ['7:25', 'pooja', 5, 'prayer'], ['7:30', 'dining', 20, 'breakfast'], ['7:50', 'sitout', 5, 'shoes'], ['7:55', null, 635, 'at work'],
    ['18:30', 'sitout', 5, 'shoes'], ['18:35', 'master_bath', 15, 'wash'], ['18:50', 'family', 85, 'family time'], ['20:15', 'dining', 30, 'dinner'],
    ['20:45', 'studio', 60, 'email'], ['21:45', 'game', 45, 'film'], ['22:30', 'master_bed', 30, 'sleep']] },
  { id: 'amma', name: 'Mother', color: 0x2e9e5b, day: [
    ['5:15', 'master_bath', 25, 'bath'], ['5:40', 'kitchen', 80, 'breakfast and lunch boxes'], ['7:00', 'bed3_bed', 15, 'wake the children'], ['7:15', 'kitchen', 30, 'lunch boxes'],
    ['7:45', 'dining', 25, 'breakfast'], ['8:10', 'terrace_rear', 30, 'washing machine, hang the clothes'],
    ['8:40', 'studio', 240, 'work'], ['12:40', 'dining', 30, 'lunch'], ['13:10', 'kitchen', 30, 'clear up'], ['13:40', 'studio', 180, 'work'],
    ['16:40', 'terrace_rear', 20, 'bring the clothes in'], ['17:00', 'master_wardrobe', 20, 'fold'], ['17:20', 'kitchen', 20, 'snacks'], ['17:40', 'family', 40, 'homework'],
    ['18:20', 'kitchen', 115, 'dinner'], ['20:15', 'dining', 30, 'dinner'], ['20:45', 'kitchen', 20, 'clean up'], ['21:05', 'out_wash', 20, 'vessels'],
    ['21:25', 'family', 50, 'TV'], ['22:15', 'master_bath', 15, 'wash'], ['22:30', 'master_bed', 30, 'sleep']] },
  { id: 'son', name: 'Son (12)', color: 0xe09f3e, day: [
    ['6:30', 'bed3_bath', 20, 'bath'], ['6:50', 'bed3_bed', 25, 'dress and pack'], ['7:15', 'dining', 20, 'breakfast'], ['7:35', 'sitout', 5, 'shoes'],
    ['7:40', null, 500, 'at school'], ['16:00', 'sitout', 5, 'shoes'], ['16:05', 'bed3_bed', 15, 'wash at the basin'], ['16:20', 'dining', 20, 'snack'],
    ['16:40', 'play_area', 60, 'play'], ['17:40', 'bed3_bed', 90, 'homework'], ['19:10', 'game', 65, 'games'], ['20:15', 'dining', 30, 'dinner'],
    ['20:45', 'family', 45, 'TV'], ['21:30', 'bed3_bed', 10, 'wash at the basin'], ['21:40', 'bed3_bed', 80, 'sleep']] },
  { id: 'daughter', name: 'Daughter (15)', color: 0xd1495b, day: [
    ['6:05', 'bed3_bath', 25, 'bath'], ['6:30', 'bed3_bed', 55, 'dress, pack and revise'], ['7:25', 'dining', 15, 'breakfast'], ['7:40', 'sitout', 5, 'shoes'],
    ['7:45', null, 495, 'at school'], ['16:00', 'sitout', 5, 'shoes'], ['16:05', 'bed3_bath', 15, 'wash'], ['16:20', 'dining', 20, 'snack'],
    ['16:40', 'lounge', 60, 'music'], ['17:40', 'bed3_bed', 90, 'study'], ['19:10', 'family', 65, 'TV'], ['20:15', 'dining', 30, 'dinner'],
    ['20:45', 'game', 45, 'film'], ['21:30', 'bed3_bath', 10, 'wash'], ['21:40', 'bed3_bed', 80, 'sleep']] },
];
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const clock = m => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(Math.round(m % 60)).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`;

// Walking graph: rooms joined through doors, arches, open edges and the stair, plus the ground outside the house (the
// doors out, the steps, and every garden, court and yard joined by walking round the plot).
export function walkGraph() {
  const G = new Map(), c = id => P.roomCentroid(P.roomById[id]), lv = id => P.roomById[id].level;
  const edge = (a, b, w) => { if (!P.roomById[a] || !P.roomById[b] || a === b) return; const d = w ?? Math.hypot(c(a)[0] - c(b)[0], c(a)[1] - c(b)[1]) + Math.abs(lv(a) - lv(b)) * 20; for (const [x, y] of [[a, b], [b, a]]) { if (!G.has(x)) G.set(x, new Map()); G.get(x).set(y, Math.min(d, G.get(x).get(y) ?? Infinity)); } };
  for (const r of P.ROOMS) for (const o of P.access(r.id)) edge(r.id, o);
  const inside = (x, y, L) => P.ROOMS.find(r => r.level === L && r.rects.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1));
  for (const d of P.DOORS) {                       // a door out to the open ground lands in the court or garden there
    const sp = P.openingSpan(d); if (!sp || (sp.iv.plus && sp.iv.minus)) continue;
    const room = sp.iv.plus || sp.iv.minus, k = sp.iv.plus ? -1 : 1, [x, y] = sp.axis === 'h' ? [d.x, sp.c + k * 1.2] : [sp.c + k * 1.2, d.y], out = inside(x, y, d.level ?? 0);
    if (out) edge(room, out.id);
  }
  for (const [x0, y0, x1, y1, dx, dy] of P.SITE.steps || []) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = inside(mx - dx * 1.2, my - dy * 1.2, 0), b = inside(mx + dx * 1.2, my + dy * 1.2, 0);
    if (a && b) edge(a.id, b.id);
  }
  const ground = P.ROOMS.filter(r => r.level === 0 && r.outdoor && r.id !== 'courtyard');
  for (const a of ground) for (const b of ground) if (a.id < b.id) edge(a.id, b.id, Math.hypot(c(a.id)[0] - c(b.id)[0], c(a.id)[1] - c(b.id)[1]) * 1.3);
  return G;
}
function route(G, from, to) {                      // Dijkstra over the walking graph: [rooms], feet
  const dist = new Map([[from, 0]]), prev = new Map(), todo = new Set([from]);
  while (todo.size) {
    let u = null; for (const x of todo) if (u === null || dist.get(x) < dist.get(u)) u = x;
    todo.delete(u); if (u === to) break;
    for (const [v, w] of G.get(u) || []) { const d = dist.get(u) + w; if (d < (dist.get(v) ?? Infinity)) { dist.set(v, d); prev.set(v, u); todo.add(v); } }
  }
  if (!dist.has(to)) return null;
  const path = [to]; while (path[0] !== from) path.unshift(prev.get(path[0]));
  return { path, ft: dist.get(to) };
}

export function dayInLife() {
  const G = walkGraph(), issues = [], notes = [], footfall = {}, minutesIn = {}, people = [], baths = {};
  const stairEdge = (a, b) => [a, b].sort().join() === ['stair_upper', 'stairs'].sort().join() || [a, b].sort().join() === ['stair_roof', 'stair_upper'].sort().join();
  for (const f of FAMILY) {
    let at = f.day.at(-1)[1], walk = 0, flights = 0;   // the day starts where the night ended
    const steps = [], lost = [];
    for (const [t, room, dur, act] of f.day) {
      const t0 = mins(t);
      if (room && at && room !== at) {
        const r = route(G, at, room);
        if (!r) lost.push(`${at} → ${room}`);
        else { walk += r.ft; for (let i = 1; i < r.path.length; i++) { footfall[r.path[i]] = (footfall[r.path[i]] || 0) + 1; if (stairEdge(r.path[i - 1], r.path[i])) flights++; } }
      }
      steps.push({ t0, t1: t0 + dur, room, act });
      if (room) {
        minutesIn[room] = (minutesIn[room] || 0) + dur;
        if (P.roomById[room].floor === 'wet' && /bath$/.test(room)) (baths[room] ||= []).push({ who: f.name, t0, t1: t0 + dur, act });
        at = room;
      } else at = 'sitout';                          // leaves by the front and comes back the same way
    }
    for (const l of lost) issues.push({ sim: 'day', room: l.split(' → ')[1], level: 0, title: `${f.name} can't get from one room to the next (${l})`, why: 'No door, arch or stair joins them in the plan.', fix: 'Check the doors on that route.' });
    people.push({ id: f.id, name: f.name, color: f.color, steps, walkFt: walk, flights });
  }
  // bath queues: a person waits until the one before is done
  const waits = [];
  for (const [bath, slots] of Object.entries(baths)) {
    slots.sort((a, b) => a.t0 - b.t0);
    let free = 0;
    for (const s of slots) { if (s.t0 < free) waits.push({ bath, who: s.who, at: s.t0, wait: free - s.t0 }); free = Math.max(free, s.t0) + (s.t1 - s.t0); }
  }
  const byBath = {};
  for (const w of waits.filter(w => w.wait >= 5)) (byBath[w.bath + '|' + w.who] ||= []).push(w);
  for (const ws of Object.values(byBath)) {
    const { bath, who } = ws[0], list = ws.map(w => `${w.wait} min at ${clock(w.at)}`).join(', ');
    issues.push({ sim: 'day', room: bath, level: P.roomById[bath].level, title: `${who} waits for ${nm(bath)} ${ws.length > 1 ? `${ws.length} times a day` : 'in the morning'} (${list})`, why: `${baths[bath].map(s => s.who).filter((v, i, a) => a.indexOf(v) === i).join(' and ')} share it and keep the same hours: before school, after school and at bedtime.`, fix: bath === 'bed3_bath' ? 'Stagger the morning alarms by 25 minutes, or let one child use the common bath off the guest lobby (it has a geyser too).' : 'Stagger the morning, or use the common bath.' });
  }
  // how many at once, minute by minute
  const busy = room => { let max = 0, when = 0; for (let m = 300; m < 1380; m++) { const n = people.filter(p => p.steps.some(s => s.room === room && m >= s.t0 && m < s.t1)).length; if (n > max) [max, when] = [n, m]; } return { max, when }; };
  const kit = busy('kitchen'), din = busy('dining');
  const table = P.FURNITURE.find(f => f.t === 'diningTable'), seats = table ? 6 + 2 : 0;   // three a side and one at each end, as drawn
  notes.push(`Kitchen at its busiest: ${kit.max} people at ${clock(kit.when)}. Dining: ${din.max} at ${clock(din.when)}, ${seats} seats.`);
  if (din.max > seats) issues.push({ sim: 'day', room: 'dining', level: 0, title: `Dinner needs ${din.max} seats and the table has ${seats}`, why: 'Everyone eats together at night.', fix: 'A bigger table, or the breakfast counter as extra seats.' });
  // baths running at once in the morning (water: from the routines, not the NBC average)
  const bathing = people.flatMap(p => p.steps.filter(s => s.act === 'bath'));
  let peak = 0, peakAt = 0; for (let m = 300; m < 600; m++) { const n = bathing.filter(s => m >= s.t0 && m < s.t1).length; if (n > peak) [peak, peakAt] = [n, m]; }
  notes.push(`Most baths running at once: ${peak} at ${clock(peakAt)}, about ${peak * 8} L a minute off the roof tanks.`);
  // stairs and walking
  for (const p of people) {
    const f = FAMILY.find(x => x.id === p.id), lives = P.roomById[f.day.at(-1)[1]];
    if (lives.level === 0 && p.flights && /Grand/.test(p.name)) issues.push({ sim: 'day', room: 'stairs', level: 0, title: `${p.name} has to climb the stair ${p.flights} times`, why: 'The grandparents\' day should stay on the ground floor.', fix: 'Move what they need downstairs.' });
    if (p.flights >= 8) issues.push({ sim: 'day', room: 'stairs', level: 0, title: `${p.name} climbs or comes down a flight ${p.flights} times a day`, why: `Between the ${[...new Set(p.steps.filter(s => s.room && P.roomById[s.room].level > 0).map(s => nm(s.room).toLowerCase()))].slice(0, 3).join(', ')} upstairs and the kitchen, the wash area and the laundry court below.`, fix: 'Keep the day\'s things on one floor where you can: a second laundry basket upstairs, a small fridge in the studio, an intercom between the studio and the kitchen.' });
  }
  const walked = people.map(p => `${p.name} ${Math.round(p.walkFt * FT2M)} m${p.flights ? `, ${p.flights} flights` : ''}`).join('; ');
  notes.push(`Walking inside the plot in a day: ${walked}.`);
  const top = Object.entries(footfall).sort((a, b) => b[1] - a[1]).slice(0, 4);
  notes.push(`Busiest rooms to walk through: ${top.map(([id, n]) => `${nm(id)} (${n})`).join(', ')}.`);
  const hub = top[0];
  if (hub && hub[1] >= 40 && /family|hall/.test(hub[0])) issues.push({ sim: 'day', room: hub[0], level: 0, title: `${nm(hub[0])} is walked through ${hub[1]} times a day`, why: 'It is the hub between the bedrooms, the kitchen, the stair and the front door, so whoever is watching TV is crossed all day; the floor there wears first.', fix: 'Keep the walk line between the doors free of furniture and rugs, and give that strip a hard-wearing floor.' });
  return { people, footfall, minutesIn, waits, issues, notes, kitchen: kit, dining: din, peakBaths: peak };
}
// where each person is at a minute of the day (null when out)
export function whereAt(day, m) {
  return day.people.map(p => { const s = p.steps.find(s => m >= s.t0 && m < s.t1) || [...p.steps].reverse().find(s => s.t0 <= m) || p.steps.at(-1); return { id: p.id, name: p.name, color: p.color, room: s.room, act: s.act }; });
}

/* ---------------------------------------------------------- damp and ageing --- */
// Where problems show first by year 10 (10-year plan, M6), room by room, from the rules: wet over dry, an open terrace
// or a roof garden overhead, the weather faces, splash zones and timber at floor level (plan.js AGEING), each with
// roughly when it shows and the step that heads it off.
// a cause whose construction detail is in the plan's SPEC keeps a quarter of its weight: what is left if upkeep slips
const spec = (keys, pts) => [keys].flat().every(k => P.SPEC?.[k]) ? pts / 4 : pts;
export function dampSim() {
  const risk = {}, add = (id, pts, why, fix, year) => {
    if (!P.roomById[id]) return;
    const r = (risk[id] ||= { score: 0, reasons: [] });
    if (r.reasons.some(x => x.why === why)) return;          // one cause counts once per room, however many walls it marks
    r.score += pts; r.reasons.push({ why, fix, year, pts });
  };
  const inner = m => { const v = P.wallIntervals(m.level).find(v => v.axis === m.axis && Math.abs(v.c - m.c) < 0.01 && v.a < m.b - 0.01 && v.b > m.a + 0.01); return v && (m.side < 0 ? v.plus : v.minus); };
  for (const r of P.ROOMS.filter(r => r.level > 0)) {
    const below = P.roomsBelow(r.id).map(id => P.roomById[id]).filter(b => indoor(b));
    if (r.floor === 'wet' && !r.outdoor) for (const b of below.filter(b => b.floor !== 'wet')) add(b.id, spec('wetRoomMembrane', 2), `${r.name} stands over it: a failed floor trap or tile joint shows as a damp patch on this ceiling`, 'Waterproof the bath floor with a membrane turned 1\' up the walls, test it with 48 hours of standing water before tiling, and keep the floor traps cleaned.', 5);
    if (r.outdoor && !r.void) for (const b of below) add(b.id, r.floor === 'lawn' ? spec('rootBarrier', 3) : spec('terraceMembrane', 2), `It sits under the ${r.name.toLowerCase()}, open to the sky${r.floor === 'lawn' ? ' with soil and roots on it' : ''}: when that waterproofing ages, the leak shows on this ceiling`, r.floor === 'lawn' ? 'Root-barrier membrane and a drainage mat under the planters, outlets kept clear; check the ceiling below after each monsoon.' : 'Re-coat the terrace waterproofing every 8 to 10 years, keep the outlets clear, and fix cracks at the parapet joint each summer.', r.floor === 'lawn' ? 4 : 7);
  }
  for (const m of P.AGEING) {
    if (m.kind === 'damp' && inner(m)) add(inner(m), spec(['dpc', 'apron'], 1), 'Its west or north wall gets the monsoon rain and little sun to dry it: damp rises at the foot', 'A damp-proof course at the plinth, a 3\' sloped apron outside, and breathable lime or silicate paint on the lower wall.', 6);
    if (m.kind === 'streak' && m.room && indoor(P.roomById[m.room])) add(m.room, spec('dripGrooves', 0.5), 'Water runs down its outer wall from the bath or the parapet above and leaves dark streaks', 'Drip grooves under every sunshade and coping; repaint the outside with an elastomeric paint every 5 to 6 years.', 4);
  }
  if (!splashBed()) add('thinnai', 1, 'The tiled eave drips just past its edge, so the edge and the plinth stay wet', 'A pebble bed along the drip line, or a gutter on the eave.', 3);
  if (P.FURNITURE.some(f => f.t === 'keralaColumn')) add('thinnai', spec('pillarBases', 1), 'Its timber pillars stand on stone at floor level, where termites and splash get at the foot', 'Pillars on granite bases with a copper or DPC sheet under the timber, a yearly termite check, oil the foot every year.', 5);
  const rows = Object.entries(risk).map(([id, r]) => ({ id, ...r, level: P.roomById[id].level, band: r.score >= 3 ? 'high' : r.score >= 1.5 ? 'medium' : 'low', year: Math.min(...r.reasons.map(x => x.year)) })).sort((a, b) => b.score - a.score);
  const issues = rows.filter(r => r.band !== 'low').map(r => {
    const top = [...r.reasons].sort((a, b) => b.pts - a.pts || a.year - b.year)[0], n = r.reasons.length;
    return { sim: 'damp', room: r.id, level: r.level, title: `${nm(r.id)}: ${r.band} damp risk, likely to show by about year ${top.year}`, why: top.why + (n > 1 ? ` (and ${n - 1} more cause${n > 2 ? 's' : ''})` : '') + '.', fix: top.fix };
  });
  const specNote = P.SPEC ? [`With the construction spec in the plan (${Object.keys(P.SPEC).length} details: membranes, damp-proof course, apron, root barrier, drip grooves, pillar bases) each cause keeps a quarter of its weight: what is left is the risk of the upkeep slipping, which the maintenance calendar covers.`] : [];
  return { rows, issues, notes: [...specNote, `${rows.length} rooms carry some ageing risk; ${rows.filter(r => r.band === 'high').length} high, ${rows.filter(r => r.band === 'medium').length} medium. Turn on "10 years later" to see the marks.`] };
}

/* --------------------------------------------------------------- fixes --- */
// What the first round of simulations found and how FIX-PLAN.md fixed it. `was` is the old issue as it read; the check
// in check-plan.mjs makes sure none of these comes back.
const fx = (ms, sim, room, was, fix) => ({ ms, sim, room, was, fix });
export const FIXES = [
  fx('F1', 'heat', 'master_bed', 'Master Bedroom took about 2,390 W of sun on April afternoons, mostly through the west windows', 'Sunshades deepened to 2\'-6" with side fins, outside chick blinds; the bedside window made a high window and the sitting-corner window 3\' (was 4\')'),
  fx('F1', 'heat', 'bed2_bed', 'Bedroom 2 took about 1,710 W through its west windows', '2\'-6" sunshades with side fins and outside chick blinds'),
  fx('F1', 'heat', 'game', 'Game & Theatre took about 790 W through its west windows', '2\'-6" sunshades with side fins and outside chick blinds'),
  fx('F1', 'heat', 'bed3_bed', 'Bedroom 3 took about 690 W through its west window', '2\'-6" sunshade with side fins and an outside chick blind'),
  fx('F1', 'heat', 'lounge', 'Upper Lounge: south window onto the porch terrace with no sunshade', '1\'-9" sunshade with a drip groove'),
  fx('F1', 'heat', 'studio', 'Work Studio: south window onto the balcony with no sunshade', '1\'-9" sunshade with a drip groove'),
  fx('F1', 'rain', 'wash_store', 'Tool Store: south window open to the monsoon rain', '1\'-9" sunshade with a drip groove'),
  fx('F1', 'rain', 'dog_shelter', 'Dog Room: south and west grille openings open to the monsoon rain (2 issues)', '1\'-9" sunshades with drip grooves'),
  fx('F1', 'rain', 'stair_upper', 'Stairwell: the high south window open to the monsoon rain', '1\'-9" sunshade just above it'),
  fx('F1', 'rain', 'lounge', 'Upper Lounge: three windows onto the porch terrace and balcony open to the monsoon rain (3 issues)', '1\'-9" sunshades with drip grooves'),
  fx('F1', 'rain', 'studio', 'Work Studio: south window onto the balcony open to the monsoon rain', 'Covered by its new sunshade'),
  fx('F1', 'rain', 'mens_bath', 'Men\'s Bath: north ventilator onto the studio terrace open to the monsoon rain', '1\'-9" sunshade with a drip groove'),
  fx('F2', 'rain', 'balcony', 'Front Balcony drained through a pipe hidden in the wall', 'The pipe now sits in an open chase in the sit-out corner, with a removable cover and a cleaning eye at the foot'),
  fx('F2', 'rain', 'terrace_porch', 'Porch Terrace threw its water out of a spout onto the tiled roof', 'A downpipe through a lead collar in the tiled roof, down a chase in the south wall behind a timber cover, under the thinnai floor to the kitchen garden'),
  fx('F2', 'rain', 'thinnai', 'The tiled eave dripped only 6" beyond the thinnai\'s edge, onto the plinth', 'A pebble splash bed along the drip line'),
  fx('F2', 'rain', 'yard', 'An hour of heavy rain overflowed the 10,000 L sump in about 16 minutes, with no recharge pit', 'First-flush valve and filter chamber before the sump, a recharge well for its overflow, last overflow to the street drain'),
  fx('F2', 'damp', 'thinnai', 'Thinnai Verandah: medium damp risk from the eave drip and the timber pillars\' feet', 'The pebble splash bed takes the drip; the pillars stand on granite bases with a DPC sheet under the timber (F4 spec)'),
  fx('F3', 'air', 'utility', 'Utility had no window to the outside', 'A wall exhaust fan ducted over the wash area to the back wall, on the light switch'),
  fx('F3', 'air', 'bed3_bed', 'Bedroom 3 had windows on the west only', 'A jali ventilator over its door to the family hall, so air crosses to the courtyard'),
  fx('F3', 'air', 'worker_room', 'Worker Room had windows on one side only', 'A jali ventilator over the door to the worker kitchen pairs its west window with the kitchen\'s north one'),
  fx('F3', 'air', 'worker_kitchen', 'Worker Kitchen had windows on one side only', 'The same jali ventilator'),
  fx('F3', 'air', 'game', 'Game & Theatre had windows on the west only', 'A jali ventilator over its door to the upper lounge, which draws air up the courtyard opening'),
  fx('F3', 'water', 'master_bath', 'Upstairs showers got about 0.51 bar, just enough', 'A booster pump by the tanks holds about 1.5 bar on the first-floor and roof lines'),
  fx('F3', 'water', 'common_bath', 'Common Bath, Suite 2 Bath and Bedroom 3 Bath ran 4.5 to 6.4 L of cold water before the solar hot water arrived (3 issues)', 'An insulated hot-water return loop past every bath, its small pump on a timer for the morning and evening'),
  fx('F3', 'water', 'service_room', 'The roof service room\'s washing tap got about 0.27 bar', 'On the booster line'),
  fx('F4', 'day', 'bed3_bath', 'Daughter (15) waited for Bedroom 3 Bath three times a day', 'A basin in bedroom 3 outside the bath, on its wet wall, for the son\'s washes; the daughter\'s morning bath moved to 6:05 (a household habit)'),
  fx('F4', 'day', 'stairs', 'Mother took the stairs 10 times a day', 'An upstairs washing machine under the terrace\'s covered walk and drying lines on the studio terrace, and her bath first thing: 6 flights now'),
  fx('F4', 'damp', 'studio', 'Work Studio: high damp risk under the terrace garden', 'Planters on pedestals over a root-barrier membrane and a drainage mat (SPEC)'),
  fx('F4', 'damp', 'lounge', 'Upper Lounge: high damp risk under the roof service room\'s wet floor', 'Membrane under every wet floor, turned up the walls and pond-tested (SPEC)'),
  fx('F4', 'damp', 'master_bed', 'Master Bedroom and Dressing & Walk-in: medium damp risk under the service room (2 issues)', 'The same wet-floor membrane'),
  fx('F4', 'damp', 'master_wardrobe', 'Dressing & Walk-in under the service room', 'Counted with the master bedroom above'),
  fx('F4', 'damp', 'kitchen', 'Kitchen, Dining, Store, Guest Lobby, Linen Store and Common Bath: high or medium damp risk under the porch and studio terraces (6 issues)', 'A membrane on every terrace slab under a sloped screed, coved up the parapets; damp-proof course and a 3\' apron outside; drip grooves (SPEC)'),
  fx('F4', 'damp', 'dining', 'Dining under the porch terrace', 'Counted with the kitchen above'),
  fx('F4', 'damp', 'store', 'Store under the studio terrace', 'Counted with the kitchen above'),
  fx('F4', 'damp', 'guest_lobby', 'Guest Lobby under the studio terrace', 'Counted with the kitchen above'),
  fx('F4', 'damp', 'linen', 'Linen Store under the studio terrace', 'Counted with the kitchen above'),
  fx('F4', 'damp', 'common_bath', 'Common Bath under the studio terrace', 'Counted with the kitchen above'),
  fx('F4', 'damp', 'ladies_bath', 'Ladies\' Bath, Men\'s Bath and Game & Theatre: medium damp risk under the open roof terrace (3 issues)', 'The same terrace membrane'),
  fx('F4', 'damp', 'mens_bath', 'Men\'s Bath under the roof terrace', 'Counted with the ladies\' bath above'),
  fx('F4', 'damp', 'game', 'Game & Theatre under the roof terrace', 'Counted with the ladies\' bath above'),
];
// issues left open on purpose, with the reason, shown beside the issue in ISSUES.md
export const LEFT = [
  { sim: 'day', room: 'family', why: 'the courtyard hall is meant to be the hub of the house. Its walk lines are kept clear of furniture and rugs, and the red-oxide floor is re-polished along them when it dulls (in the maintenance calendar)' },
];
// how many of the first round's 46 issues each entry stands for
export const fixedCount = f => /^Counted with/.test(f.fix) ? 0 : +(/\((\d+) issues\)/.exec(f.was)?.[1] ?? 1);

/* ------------------------------------------------------ maintenance calendar --- */
// The upkeep that heads off the issues above (10-year plan, M6). when = months, or how often.
export const MAINTENANCE = [
  { task: 'Clean the two roof tanks and the sump', when: 'Every 6 months (April and October)', why: 'Silt and algae in drinking water' },
  { task: 'Clear the roof outlets, the dome gratings, the downpipe shoes and the rain-water filter', when: 'May, before the south-west monsoon, and September, before the north-east monsoon', why: 'A blocked outlet ponds the terrace and leaks through the slab' },
  { task: 'Check the first-flush valve and the recharge pit\'s filter bed', when: 'Every September', why: 'Keeps the first, dirty rain out of the sump' },
  { task: 'Wash the courtyard skylight and check its insect mesh', when: 'Every 3 months, and after the monsoon', why: 'Dust cuts the light; torn mesh lets in mosquitoes and birds' },
  { task: 'Empty the grease trap', when: 'Every month', why: 'Grease that gets past it chokes the banana pit' },
  { task: 'Empty the septic tank', when: 'Every 2 to 3 years', why: 'A full tank overflows into the soak pit and smells' },
  { task: 'Termite check of the timber pillars, door frames and the wardrobe backs; oil the pillar feet', when: 'Every year, after the monsoon (December)', why: 'Termites start at the foot of timber that touches the floor' },
  { task: 'Re-coat the terrace and roof-garden waterproofing', when: 'Every 8 to 10 years; check the parapet joints every summer', why: 'Ceiling damp under the terraces and baths' },
  { task: 'Repaint the outside walls', when: 'Every 5 to 6 years', why: 'Streaks, moss on the north parapets, damp at the foot of the west and north walls' },
  { task: 'Repaint the grilles, railings and gate', when: 'Every 3 years', why: 'Rust runs down from the west and south windows' },
  { task: 'Wash the solar panels; descale the solar water heater', when: 'Panels every month in the dry season; heater every year if the water is hard', why: 'Dust cuts the power; scale cuts the hot water' },
  { task: 'Service the ACs and clean the ceiling fans', when: 'Every March, before summer', why: 'Dust and a blocked drain line cost cooling and drip on the wall' },
  { task: 'Clean the bath floor traps and re-grout where the joints have opened', when: 'Every 6 months', why: 'Water through a joint shows on the ceiling below' },
  { task: 'Top up and test the inverter battery', when: 'Every 3 months', why: 'A dry battery fails in the first power cut' },
  { task: 'Service the booster and hot-water loop pumps; check the loop timer', when: 'Every year', why: 'A stuck booster leaves the upstairs showers weak; a loop left running wastes power' },
  { task: 'Clean the jali ventilators and the utility\'s exhaust fan', when: 'Every 6 months', why: 'Dust and cobwebs close a jali; a greasy fan stops pulling the steam out' },
  { task: 'Lift the terrace-garden planters and clear the drainage mat', when: 'Every 2 years, in the dry season', why: 'Silt in the mat ponds water on the membrane under the soil' },
  { task: 'Re-polish the red-oxide floor along the family hall\'s walk lines', when: 'Every 3 to 4 years', why: 'The busiest floor in the house wears first' },
];

/* ------------------------------------------------------------- issue list --- */
// ISSUES.md, written next to this plan by sim-report.mjs from the simulations above (and checked by check-plan.mjs, so
// it can't fall out of date).
export function issuesMarkdown(R = runAll()) {
  const L = ['# Compact Duplex Lite: issues found by the simulations', '',
    'Generated by `sim-report.mjs` from `sim.js` (`npm run sim:issues`); do not edit by hand. Rules of thumb for spotting',
    'everyday problems before they are built, not engineering sign-off. Every assumption is in `ASSUME` in `sim.js`.', ''];
  let total = 0;
  for (const s of SIMS) {
    const r = R[s.id]; total += r.issues.length;
    L.push(`## ${s.name} (${r.issues.length})`, '');
    for (const n of r.notes) L.push(`- ${n}`);
    if (r.notes.length) L.push('');
    r.issues.forEach((i, k) => { const left = LEFT.find(x => x.sim === i.sim && x.room === i.room); L.push(`${k + 1}. **${i.title}.** ${i.why} *Fix:* ${i.fix}${left ? ` *Left by design:* ${left.why}.` : ''}`); });
    if (!r.issues.length) L.push('No issues found.');
    L.push('');
  }
  const fixed = FIXES.reduce((a, f) => a + fixedCount(f), 0);
  L.splice(5, 0, `${total} open issue${total === 1 ? '' : 's'} in ${SIMS.length} simulations${fixed ? `, and ${fixed} fixed in the first round (listed below, from [FIX-PLAN.md](FIX-PLAN.md))` : ''}. Open the viewer's Simulate panel to see each open one on the model.`, '');
  if (fixed) {
    L.push(`## Fixed in the first round (${fixed})`, '');
    for (const ms of [...new Set(FIXES.map(f => f.ms))]) {
      L.push(`### ${ms}`, '');
      for (const f of FIXES.filter(f => f.ms === ms && fixedCount(f))) L.push(`- ~~${f.was}.~~ ${f.fix}.`);
      L.push('');
    }
  }
  L.push('## Maintenance calendar', '', '| Task | When | Heads off |', '| --- | --- | --- |', ...MAINTENANCE.map(m => `| ${m.task} | ${m.when} | ${m.why} |`), '');
  return L.join('\n');
}

/* ---------------------------------------------------------- everything --- */
export const SIMS = [
  { id: 'heat', name: 'Sun and heat', run: heatSim },
  { id: 'rain', name: 'Rain and drainage', run: rainSim },
  { id: 'air', name: 'Airflow', run: airSim },
  { id: 'water', name: 'Water and plumbing', run: waterSim },
  { id: 'day', name: 'Day in the life', run: dayInLife },
  { id: 'damp', name: 'Damp and ageing', run: dampSim },
];
export function runAll() {
  const out = {};
  for (const s of SIMS) out[s.id] = s.run();
  return out;
}
