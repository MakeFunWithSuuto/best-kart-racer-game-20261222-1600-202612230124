import { clamp } from '../maths.js';

/** A light elastic between the pack: leaders ease off a touch, stragglers push. Returns a share of top speed. */
export function keepPackClose(race, kart) {
  if (kart.id === race.you || kart.id === race.mate) return 1;
  const you = race.order.find((k) => k.id === race.you || k.id === race.mate); // with two players, the one in front
  const gap = you ? kart.metres - you.metres : 0;
  return race.speedClass.rivals * (1 - clamp(gap / 1500, -0.035, 0.05)) * (1 - 0.006 * (kart.id % 4));
}
