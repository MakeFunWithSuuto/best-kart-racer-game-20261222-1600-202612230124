import { SLOT, bendAt, wrapSlot } from './road-geometry.js';
import { clamp, lerp } from '../maths.js';

function catmull(p0, p1, p2, p3, t) {
  const a = t * t;
  const b = a * t;
  return p1.map((v, i) => 0.5 * (2 * v + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * v + 4 * p2[i] - p3[i]) * a + (3 * v - p0[i] - 3 * p2[i] + p3[i]) * b));
}

/** A smooth loop through the control points. More `softness`, rounder bends. */
export function closedCurve(pts, softness) {
  const n = pts.length;
  const fine = [];
  for (let i = 0; i < n; i++) {
    const quad = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let k = 0; k < 40; k++) fine.push(catmull(...quad, k / 40));
  }
  return roundOff(fine, true, softness);
}

export function openCurve(pts) {
  const fine = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const quad = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < 40; k++) fine.push(catmull(...quad, k / 40));
  }
  fine.push(pts.at(-1));
  return roundOff(fine, false);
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
export function layRoad(fine, closed, half) {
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
