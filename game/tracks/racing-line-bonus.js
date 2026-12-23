import { clamp } from '../maths.js';

const ON_LINE = 2.1; // metres either side of the chalk

/**
 * Grades how you take a bend. Hold the chalk line, or your own seam, from entry to exit:
 * half of it on the line earns a little speed, all of it earns 16 km/h.
 */
export function payForTheLine(race, kart) {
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
