import { clamp, lerp } from '../maths.js';

export const SLOT = 2; // metres between two neighbouring cross-sections of a road
export const VERGE = 5; // soft batting between the hem and the pins

export const wrapSlot = (road, i) => (road.closed ? ((i % road.count) + road.count) % road.count : clamp(i, 0, road.count - 1));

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

export function heightOn(road, slot) {
  const i = wrapSlot(road, Math.floor(slot));
  return lerp(road.y[i], road.y[wrapSlot(road, i + 1)], slot - Math.floor(slot));
}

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

/** Signed curvature of the road, or of a line drawn on it. Positive bends right. */
export function bendAt(road, i, reach = 0, line = null) {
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

/** Metres from the start line along the main road, for a kart on any road. */
export function metresAt(course, roadId, slot) {
  if (roadId === 0) return slot * SLOT;
  const cut = course.roads[roadId];
  const t = clamp(slot / (cut.count - 1), 0, 1);
  return (cut.from * SLOT + t * cut.span) % course.length;
}
