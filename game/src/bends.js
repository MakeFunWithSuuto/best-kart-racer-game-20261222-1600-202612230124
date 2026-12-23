import { clamp } from './maths.js';
import { SLOT, wrapSlot } from './course.js';

const TURNING = 0.0118; // curvature at which a road counts as bending
const SHORTEST = 11; // slots
const ON_LINE = 2.1; // metres either side of the chalk

/** Finds every bend on a road and gives it its name: { name, from, to, apex, side, slots }. Side 1 turns right. */
export function findBends(main, names = []) {
  const soft = Array.from({ length: main.count }, (_, i) => {
    let sum = 0;
    for (let k = -3; k <= 3; k++) sum += main.bend[wrapSlot(main, i + k)];
    return sum / 7;
  });
  const side = soft.map((b) => (Math.abs(b) > TURNING ? Math.sign(b) : 0));
  const bends = [];
  for (let i = 0; i < main.count; i++) {
    if (side[i] === 0) continue;
    const from = i;
    while (i + 1 < main.count && side[i + 1] === side[from]) i++;
    if (i - from + 1 < SHORTEST) continue;
    let apex = from;
    for (let s = from; s <= i; s++) if (Math.abs(soft[s]) > Math.abs(soft[apex])) apex = s;
    bends.push({ from, to: i, apex, side: side[from], slots: i - from + 1 });
  }
  return bends.map((b, i) => ({ ...b, name: names[i] ?? `Bend ${i + 1}` }));
}

/**
 * Grades how you take a bend. Hold the chalk line, or your own seam, from entry to exit:
 * half of it on the line earns a little speed, all of it earns 16 km/h.
 */
export function gradeLine(race, kart) {
  const { bends, main } = race.course;
  if (kart.roadId !== 0 || kart.spin > 0) { kart.bend = null; return; }
  const slot = Math.floor(kart.slot);
  const now = kart.bend;
  if (!now) {
    const bend = bends.find((b) => slot >= b.from && slot <= b.from + 3);
    if (bend) kart.bend = { bend, on: 0, all: 0 };
    return;
  }
  now.all++;
  if (kart.stitches > 0 || Math.abs(kart.right - main.line[slot]) < ON_LINE) now.on++;
  if (slot >= now.bend.from && slot <= now.bend.to) return;
  kart.bend = null;
  const share = now.on / now.all;
  if (share < 0.5 || now.all < 20) return;
  const power = 1.6 + 2.85 * clamp((share - 0.5) * 2, 0, 1);
  kart.neat = { time: 1.1, power };
  kart.neatBends = (kart.neatBends ?? 0) + (share > 0.8 ? 1 : 0);
  race.tell('neat', kart, { name: now.bend.name, share, gain: Math.round(power * 3.6) });
}

/** Metres from a kart to the next bend, and which one it is. */
export function nextBend(race, kart) {
  if (kart.roadId !== 0) return null;
  const { bends, main } = race.course;
  let best = null;
  for (const bend of bends) {
    const gap = wrapSlot(main, bend.from - Math.floor(kart.slot)) * SLOT;
    if (!best || gap < best.gap) best = { bend, gap };
  }
  return best;
}
