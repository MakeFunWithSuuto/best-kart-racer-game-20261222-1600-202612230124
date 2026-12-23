import { hitKart } from '../items/one-hit-one-spin.js';
import { clamp, lerp } from '../maths.js';

/** Soft bumper pads: heavier karts push lighter ones aside, and a Steam Iron flattens whoever it touches. */
export function bumpKarts(race, karts) {
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) bumpPair(race, karts[i], karts[j]);
  }
  for (const k of karts) k.touching = Math.max(0, (k.touching ?? 0) - 1);
}

function bumpPair(race, a, b) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const d = Math.hypot(dx, dz);
  if (d > 2.5 || d < 1e-4 || Math.abs(a.y - b.y) > 2) return;
  if (a.iron > 0 && b.iron === 0) hitKart(race, b, 'iron', a.id);
  if (b.iron > 0 && a.iron === 0) hitKart(race, a, 'iron', b.id);
  const share = b.handling.weight / (a.handling.weight + b.handling.weight);
  const push = (2.5 - d) * 0.5;
  a.x -= (dx / d) * push * share;
  a.z -= (dz / d) * push * share;
  b.x += (dx / d) * push * (1 - share);
  b.z += (dz / d) * push * (1 - share);
  const swap = lerp(0, 0.12, clamp(Math.abs(a.speed - b.speed) / 10, 0, 1));
  const mean = (a.speed + b.speed) / 2;
  a.speed = lerp(a.speed, mean, swap);
  b.speed = lerp(b.speed, mean, swap);
  if (!a.touching && !b.touching) race.tell('nudge', a, { other: b.id });
  a.touching = b.touching = 6;
}
