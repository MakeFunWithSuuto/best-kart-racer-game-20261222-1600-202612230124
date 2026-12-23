import { clamp, lerp } from './maths.js';

export const SLOT = 2; // metres between two neighbouring cross-sections of a road
export const VERGE = 5; // soft batting between the hem and the pins

/** Turns a track's control points into a drivable course: road, zip cuts, racing line, tins, grid. */
export function buildCourse(pattern) {
  const track = cutToSize(pattern);
  const main = layMain(pattern);
  const course = { track, main, roads: [main], cuts: [], length: main.count * SLOT };
  for (const cut of track.cuts) addZipCut(course, cut);
  for (const [from, to] of track.zips ?? []) addZipCut(course, tangentCut(main, from, to));
  main.line = racingLine(main);
  course.tins = placeTins(course);
  course.elastic = track.elastic.map((f) => ({ slot: Math.round(f * main.count) % main.count, side: 0 }));
  course.grid = startingGrid(course);
  return course;
}

/** The road alone, without its cuts and furniture. */
export function layMain(pattern) {
  const { pts, zips, softness = zips ? 26 : 7, width } = cutToSize(pattern);
  return layRoad(closedCurve(pts, softness), true, width / 2);
}

/** The patterns in tracks.js are drawn small, like paper patterns, and enlarged here. */
function cutToSize(track, scale = 1.3) {
  const grow = ([x, z, ...rest]) => [x * scale, z * scale, ...rest];
  const cuts = track.cuts.map((c) => ({ from: grow(c.from), to: grow(c.to), via: c.via.map(grow) }));
  return { ...track, pts: track.pts.map(grow), cuts };
}

function catmull(p0, p1, p2, p3, t) {
  const a = t * t;
  const b = a * t;
  return p1.map((v, i) => 0.5 * (2 * v + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * v + 4 * p2[i] - p3[i]) * a + (3 * v - p0[i] - 3 * p2[i] + p3[i]) * b));
}

function closedCurve(pts, softness) {
  const n = pts.length;
  const fine = [];
  for (let i = 0; i < n; i++) {
    const quad = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let k = 0; k < 40; k++) fine.push(catmull(...quad, k / 40));
  }
  return roundOff(fine, true, softness);
}

function openCurve(pts) {
  const fine = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const quad = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < 40; k++) fine.push(catmull(...quad, k / 40));
  }
  fine.push(pts.at(-1));
  return fine;
}

/** Relaxes kinks so no bend is tighter than a drift can hold. */
function roundOff(fine, closed, softness = 7) {
  const n = fine.length;
  let pts = fine;
  for (let pass = 0; pass < softness; pass++) {
    pts = pts.map((p, i) => {
      const a = pts[closed ? (i + n - 6) % n : Math.max(0, i - 6)];
      const b = pts[closed ? (i + 6) % n : Math.min(n - 1, i + 6)];
      return p.map((v, k) => v * 0.6 + (a[k] + b[k]) * 0.2);
    });
  }
  return pts;
}

/** Resamples a polyline every SLOT metres and stores one cross-section per slot. */
function layRoad(fine, closed, half) {
  const pts = closed ? [...fine, fine[0]] : fine;
  const run = [0];
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = run.at(-1);
  const count = Math.max(4, Math.round(total / SLOT)) + (closed ? 0 : 1);
  const step = total / (closed ? count : count - 1);
  const road = { closed, half, count, x: new Float32Array(count), y: new Float32Array(count), z: new Float32Array(count), tx: new Float32Array(count), tz: new Float32Array(count), bend: new Float32Array(count) };
  for (let i = 0, j = 1; i < count; i++) {
    const at = Math.min(total, i * step);
    while (j < run.length - 1 && run[j] < at) j++;
    const t = clamp((at - run[j - 1]) / (run[j] - run[j - 1] || 1), 0, 1);
    road.x[i] = lerp(pts[j - 1][0], pts[j][0], t);
    road.z[i] = lerp(pts[j - 1][1], pts[j][1], t);
    road.y[i] = lerp(pts[j - 1][2], pts[j][2], t);
  }
  for (let i = 0; i < count; i++) {
    const a = wrapSlot(road, i - 1);
    const b = wrapSlot(road, i + 1);
    const dx = road.x[b] - road.x[a];
    const dz = road.z[b] - road.z[a];
    const l = Math.hypot(dx, dz) || 1;
    road.tx[i] = dx / l;
    road.tz[i] = dz / l;
  }
  for (let i = 0; i < count; i++) road.bend[i] = bendAt(road, i, 0);
  return road;
}

export const wrapSlot = (road, i) => (road.closed ? ((i % road.count) + road.count) % road.count : clamp(i, 0, road.count - 1));

/** Signed curvature of the road, or of a line drawn on it. Positive bends right. */
function bendAt(road, i, reach = 0, line = null) {
  const r = 2 + reach;
  const p = [i - r, i, i + r].map((k) => {
    const s = wrapSlot(road, k);
    return pointOn(road, s, line ? line[s] : 0);
  });
  const ax = p[1][0] - p[0][0];
  const az = p[1][2] - p[0][2];
  const bx = p[2][0] - p[1][0];
  const bz = p[2][2] - p[1][2];
  const turn = Math.atan2(bx * -az + bz * ax, ax * bx + az * bz);
  return turn / (Math.hypot(ax, az) || 1);
}

/** World position of (slot, metres right of centre). */
export function pointOn(road, slot, right) {
  const i = wrapSlot(road, Math.floor(slot));
  const j = wrapSlot(road, i + 1);
  const t = slot - Math.floor(slot);
  return [
    lerp(road.x[i], road.x[j], t) - lerp(road.tz[i], road.tz[j], t) * right,
    lerp(road.y[i], road.y[j], t),
    lerp(road.z[i], road.z[j], t) + lerp(road.tx[i], road.tx[j], t) * right,
  ];
}

export const headingOn = (road, slot) => {
  const i = wrapSlot(road, Math.floor(slot));
  return Math.atan2(road.tx[i], road.tz[i]);
};

/** Where a world point sits on a road, searching only near its last slot. */
export function locate(road, x, z, near, reach = 7) {
  let best = -1;
  let bestD = Infinity;
  const from = near === null ? 0 : near - reach;
  const to = near === null ? road.count - 1 : near + reach;
  for (let k = from; k <= to; k++) {
    if (!road.closed && (k < 0 || k >= road.count)) continue;
    const i = wrapSlot(road, k);
    const d = (road.x[i] - x) ** 2 + (road.z[i] - z) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  const dx = x - road.x[best];
  const dz = z - road.z[best];
  const along = dx * road.tx[best] + dz * road.tz[best];
  const right = -dx * road.tz[best] + dz * road.tx[best];
  let slot = best + clamp(along / SLOT, -0.999, 0.999);
  if (road.closed && slot < 0) slot += road.count;
  return { slot, right, gap: Math.sqrt(bestD) };
}

export function heightOn(road, slot) {
  const i = wrapSlot(road, Math.floor(slot));
  return lerp(road.y[i], road.y[wrapSlot(road, i + 1)], slot - Math.floor(slot));
}

/** A cut that leaves and rejoins along the road's own direction, so both mouths open where the road bends away. */
function tangentCut(main, from, to) {
  const [a, b] = [from, to].map((share) => Math.round(share * main.count) % main.count);
  const far = Math.hypot(main.x[b] - main.x[a], main.z[b] - main.z[a]) * 0.34;
  const p = [[main.x[a], main.z[a]], [main.x[a] + main.tx[a] * far, main.z[a] + main.tz[a] * far], [main.x[b] - main.tx[b] * far, main.z[b] - main.tz[b] * far], [main.x[b], main.z[b]]];
  const at = (t) => [0, 1].map((k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
  return { from: at(0), to: at(1), via: [0.2, 0.4, 0.6, 0.8].map(at) };
}

/** A zip cut leaves the road at one slot and rejoins it further on, through loose batting. */
function addZipCut(course, cut) {
  const { main } = course;
  const a = Math.round(locate(main, cut.from[0], cut.from[1], null).slot) % main.count;
  const b = Math.round(locate(main, cut.to[0], cut.to[1], null).slot) % main.count;
  const via = cut.via.map(([x, z]) => [x, z, 0]);
  const lead = (slot, d) => { const p = pointOn(main, wrapSlot(main, slot), 0); return [p[0], p[2], p[1] + d]; };
  const pts = [lead(a, 0), ...via, lead(b, 0)];
  pts.forEach((p, i) => { p[2] = lerp(main.y[a], main.y[b], i / (pts.length - 1)); });
  const road = layRoad(roundOff(openCurve(pts), false), false, 3.6);
  const id = course.roads.length;
  Object.assign(road, { id, from: a, to: b, span: ((b - a + main.count) % main.count) * SLOT, line: new Float32Array(road.count) });
  course.roads.push(road);
  course.cuts.push(road);
}

/** Pulls a thread tight between the hems: the shortest-turning path is the line worth learning. */
function racingLine(main) {
  const n = main.count;
  const room = main.half - 3;
  let line = new Float32Array(n);
  for (let pass = 0; pass < 420; pass++) {
    const next = new Float32Array(n);
    const gap = pass < 220 ? 9 : 4;
    for (let i = 0; i < n; i++) {
      const p = pointOn(main, wrapSlot(main, i - gap), line[wrapSlot(main, i - gap)]);
      const q = pointOn(main, wrapSlot(main, i + gap), line[wrapSlot(main, i + gap)]);
      const mx = (p[0] + q[0]) / 2 - main.x[i];
      const mz = (p[2] + q[2]) / 2 - main.z[i];
      const right = -mx * main.tz[i] + mz * main.tx[i];
      next[i] = clamp(lerp(line[i], right, 0.5), -room, room);
    }
    line = next;
  }
  main.lineBend = Float32Array.from({ length: n }, (_, i) => bendAt(main, i, 2, line));
  return line;
}

/** Rows of button tins: five across the road, and one alone at the end of each zip cut. */
function placeTins(course) {
  const tins = [];
  const { main } = course;
  for (const f of course.track.tins) {
    const slot = Math.round(f * main.count);
    for (let k = -2; k <= 2; k++) tins.push(tinAt(course.main, 0, slot, k * (main.half - 1.6) * 0.48));
  }
  for (const cut of course.cuts) tins.push(tinAt(cut, cut.id, Math.round(cut.count * 0.62), 0));
  return tins;
}

function tinAt(road, roadId, slot, right) {
  const [x, y, z] = pointOn(road, slot, right);
  return { roadId, slot, right, x, y, z, back: 0 };
}

/** Twelve places in two staggered columns behind the line. */
function startingGrid(course) {
  const { main } = course;
  return Array.from({ length: 12 }, (_, i) => {
    const slot = wrapSlot(main, main.count - 3 - Math.floor(i * 1.6));
    const right = (i % 2 ? 1 : -1) * main.half * 0.4;
    const [x, y, z] = pointOn(main, slot, right);
    return { x, y, z, slot, heading: headingOn(main, slot) };
  });
}

/** Metres from the start line along the main road, for a kart on any road. */
export function metresAt(course, roadId, slot) {
  if (roadId === 0) return slot * SLOT;
  const cut = course.roads[roadId];
  const t = clamp(slot / (cut.count - 1), 0, 1);
  return (cut.from * SLOT + t * cut.span) % course.length;
}
