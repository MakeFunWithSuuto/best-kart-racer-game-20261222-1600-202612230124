import { SLOT, wrapSlot } from '../tracks/road-geometry.js';

/** A rival dives into a zip cut when it can afford the batting, spool in hand, or on a dare when the cut is very short. */
export function chooseCut(race, kart, mind) {
  if (kart.roadId !== 0) { mind.cut = null; return; }
  const { main, cuts } = race.course;
  for (const cut of cuts) {
    const gap = wrapSlot(main, cut.from - Math.floor(kart.slot));
    const key = cut.id * 100 + kart.lap;
    if (gap > 30 || gap < 8 || mind.decided === key) continue;
    mind.decided = key;
    const armed = kart.item === 'spool' || kart.item === 'triple' || kart.iron > 1 || kart.gold > 2;
    const shortest = cut.count * SLOT < cut.span * 0.7;
    if (armed ? mind.daring > 0.35 : shortest && race.dice() < mind.daring * 0.4) mind.cut = cut;
  }
  if (!mind.cut) return;
  const past = wrapSlot(main, Math.floor(kart.slot) - mind.cut.from);
  if (past > 12 && past < 60) mind.cut = null;
}
