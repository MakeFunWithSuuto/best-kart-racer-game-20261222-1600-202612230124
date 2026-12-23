import { aimPoint, bendAhead } from './rival-racing-line.js';
import { chooseCut } from './rival-shortcuts.js';
import { spendItem } from './rival-items.js';
import { keepPackClose } from './keep-the-pack-close.js';
import { tensionOf } from '../kart/drift-boost.js';
import { SLOT } from '../tracks/road-geometry.js';
import { clamp, turnTo } from '../maths.js';

/** Each rival reads the chalk line, rides its own seam, winds drifts and spends items with a plan. */
export function steerRival(race, kart, dt) {
  const mind = (kart.mind ??= makeMind(race, kart));
  const { input } = kart;
  input.gas = 1;
  input.brake = 0;
  input.item = false;

  const ahead = Math.round((7 + kart.speed * 0.36) / SLOT);
  const aim = aimPoint(race, kart, mind, ahead);
  const want = Math.atan2(aim[0] - kart.x, aim[1] - kart.z);
  const off = -turnTo(kart.heading, want);
  const bend = bendAhead(race, kart, 3, 13);
  if (Math.abs(off) > 1.1) mind.cut = null; // missed the mouth: circling back for it would lose the race

  if (kart.drift.dir !== 0) holdDrift(race, kart, mind, off, bend);
  else {
    input.steer = clamp(off * 3.2, -1, 1);
    const sharp = Math.abs(bend) > 0.017 && Math.sign(off) === Math.sign(bend) && Math.abs(off) > 0.05;
    input.drift = sharp && kart.speed > 15 && kart.roadId === 0 && !kart.air;
    if (input.drift) input.steer = Math.sign(bend) * Math.max(0.4, Math.abs(input.steer));
  }
  if (Math.abs(off) > 1 && kart.speed > 14) input.brake = 1;

  spendItem(race, kart, mind, dt);
  chooseCut(race, kart, mind);
  kart.pace = keepPackClose(race, kart);
}

function holdDrift(race, kart, mind, off, bend) {
  const { input } = kart;
  const straightening = Math.abs(bend) < 0.011 || bend * kart.drift.dir < 0;
  const wound = tensionOf(kart) >= mind.patience || straightening;
  input.drift = !(straightening && wound) && Math.abs(off) < 0.9;
  const inside = kart.right * kart.drift.dir - (race.course.main.half - 3.4);
  input.steer = kart.drift.dir * clamp(off * kart.drift.dir * 3.4 - 0.25 - Math.max(0, inside) * 0.9, -1, 1);
  if (inside > 2.6) input.drift = false;
}

function makeMind(race, kart) {
  const lane = kart.id === race.you ? 0 : (((kart.id * 5) % 12) / 11 - 0.5) * 5.6;
  return { lane, patience: race.dice() < 0.5 ? 1 : 2, wait: 0, cut: null, decided: -1, daring: race.dice() };
}
