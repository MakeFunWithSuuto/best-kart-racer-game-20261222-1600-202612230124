import { SEAM_SPEED } from '../kart/seam-stitches.js';
import { secondsApart } from '../race/gaps-in-seconds.js';
import { nextBend } from '../tracks/named-bends.js';
import { ROAD_TRICKS, nextTrick } from '../tracks/road-tricks.js';
import { SLOT } from '../tracks/road-geometry.js';

/** The one line that says what your driving is worth right now: [tone, why, what]. */
export function payingNow(hud, you) {
  const { race, earned } = hud;
  const speed = (n) => `+${Math.round(n * 3.6)} km/h`;
  if (race.phase === 'lights') return ['neat', 'Launch on the second light', '+25 km/h'];
  if (earned && race.time < earned.until) return earned.words;
  if (you.roadId !== 0) {
    const cut = race.course.roads[you.roadId];
    return ['good', 'Zip cut: boost through it', `${Math.round(cut.span - cut.count * SLOT)} m shorter`];
  }
  const trick = nextTrick(race.course, you);
  if (trick && trick.gap > 8 && trick.gap < 55 && you.spin <= 0) return ['warn', `${ROAD_TRICKS[trick.trick.type].name} in ${Math.ceil(trick.gap / 10) * 10} m`, 'Shave past it'];
  if (you.magnet > 0) return ['good', 'Pin Magnet', `Hauled in ${speed(6)}`];
  if (you.stitches > 0) return ['seam', `Riding your ${['', 'single', 'double', 'triple'][you.stitches]} seam`, speed(SEAM_SPEED[you.stitches])];
  if (you.drift.dir !== 0) return ['sewing', 'Sewing your seam for next lap', speed(SEAM_SPEED[1])];
  if (you.draft > 0.7) return ['good', 'Tucked in the slipstream', speed(1.8)];
  const ahead = nextBend(race, you);
  if (ahead && ahead.gap < 90) return ['plain', `Hold the chalk line in ${Math.ceil(ahead.gap / 10) * 10} m`, ahead.bend.name];
  return ['plain', 'Drift to sew a seam', 'Ride it next lap'];
}

/** Holds a line on screen for a couple of seconds after you earn it. */
export function earn(hud, tone, why, what) {
  hud.earned = { words: [tone, why, what], until: hud.race.time + 2.2 };
}

/** The winning margin, or the gap to the winner. */
export function earnFinish(hud, kart, place) {
  const { race } = hud;
  if (race.solo) return;
  const margin = secondsApart(race.order.find((k) => k !== kart), kart);
  const first = race.karts.find((k) => k.finalPlace === 1);
  if (place === 1) earn(hud, 'neat', 'You cross the line first', margin < 0.05 ? 'Won by a thread' : `Won by ${margin.toFixed(1)} s`);
  else earn(hud, 'plain', `${first.racer.name} won it`, `${(kart.finished - first.finished).toFixed(1)} s off the win`);
  hud.earned.until += 9;
}
