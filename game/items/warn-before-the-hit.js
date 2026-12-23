import { SLOT, metresAt, wrapSlot } from '../tracks/road-geometry.js';

/** The nearest thing about to hit this kart from behind, so it can be read before it lands. */
export function incomingThreat(race, kart) {
  let worst = null;
  for (const s of race.shots) {
    if (s.owner === kart.id || s.pace === 0 || s.roadId !== kart.roadId) continue;
    const road = race.course.roads[s.roadId];
    const gap = wrapSlot(road, Math.floor(kart.slot - s.slot)) * SLOT;
    const mine = s.type === 'moth' ? s.prey === kart.id : Math.abs(s.right - kart.right) < 3;
    if (mine && gap < 70 && (!worst || gap < worst.gap)) worst = { type: s.type, gap, right: s.right - kart.right };
  }
  for (const k of race.karts) {
    if (k.id === kart.id || k.iron === 0) continue;
    const gap = metresAt(race.course, kart.roadId, kart.slot) - metresAt(race.course, k.roadId, k.slot);
    if (gap > 0 && gap < 60 && (!worst || gap < worst.gap)) worst = { type: 'iron', gap, right: k.right - kart.right };
  }
  return worst;
}
