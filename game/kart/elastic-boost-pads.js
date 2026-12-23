import { giveBoost } from './drift-boost.js';
import { wrapSlot } from '../tracks/road-geometry.js';

/** Strips of elastic across the road fling any kart that rolls over them. */
export function rideElastic(race, kart) {
  if (kart.roadId !== 0 || kart.air) return;
  for (const pad of race.course.elastic) {
    const gap = wrapSlot(race.course.main, Math.floor(kart.slot) - pad.slot);
    if (gap < 3 && Math.abs(kart.right - pad.side) < 2.6 && kart.boost.time < 0.4) giveBoost(race, kart, 0.8, 7, 2);
  }
}
