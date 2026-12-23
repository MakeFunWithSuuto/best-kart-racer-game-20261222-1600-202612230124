import { SLOT, wrapSlot } from './road-geometry.js';

const TURNING = 0.0118; // curvature at which a road counts as bending
const SHORTEST = 11; // slots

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
