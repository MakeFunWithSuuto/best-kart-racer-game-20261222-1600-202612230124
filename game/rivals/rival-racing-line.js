import { pointOn, wrapSlot } from '../tracks/road-geometry.js';
import { blocksOf, nextTrick } from '../tracks/road-tricks.js';
import { clamp } from '../maths.js';

/** The spot a rival steers for: its own seam where it has one, else its lane beside the chalk line, or the mouth of a zip cut. */
export function aimPoint(race, kart, mind, ahead) {
  const { main, roads } = race.course;
  if (kart.roadId !== 0) {
    const cut = roads[kart.roadId];
    const s = kart.slot + ahead;
    if (s < cut.count - 1) return flat(pointOn(cut, s, 0));
    return flat(pointOn(main, cut.to + (s - cut.count + 1), 0));
  }
  if (mind.cut) {
    const gap = wrapSlot(main, mind.cut.from - Math.floor(kart.slot) + 6) - 6;
    if (gap < ahead) return flat(pointOn(mind.cut, clamp(ahead - gap + 2, 0, mind.cut.count - 1), 0));
  }
  const s = wrapSlot(main, Math.floor(kart.slot) + ahead);
  const own = race.seams[0][kart.id];
  let right = main.line[s] + mind.lane * (1 - Math.min(0.35, Math.abs(main.lineBend[s]) * 14));
  if (own.stitches[s]) right = own.right[s];
  right = roundTheTrick(race, kart, mind, dodge(race, kart, right));
  return flat(pointOn(main, s, clamp(right, -main.half + 1.3, main.half - 1.3)));
}

const flat = (p) => [p[0], p[2]];

/** How hard the road turns over the next stretch. Positive bends right. */
export function bendAhead(race, kart, from, to) {
  const { main } = race.course;
  if (kart.roadId !== 0) return 0;
  let sum = 0;
  for (let k = from; k < to; k++) sum += main.bend[wrapSlot(main, Math.floor(kart.slot) + k)];
  return sum / (to - from);
}

/** Works out what a road trick will cover around the moment of arrival. The daring shave past it, the rest go wide. */
function roundTheTrick(race, kart, mind, right) {
  const next = nextTrick(race.course, kart);
  if (!next || next.gap > 44) return right;
  const { half } = race.course.main;
  const due = race.time + next.gap / Math.max(8, kart.speed);
  const shut = [-0.2, 0, 0.2].flatMap((off) => blocksOf(next.trick, due + off, half)).filter((b) => b.live);
  const berth = mind.daring > 0.7 ? 1.7 : 2.8;
  const free = (at) => Math.abs(at) < half - 1 && shut.every((b) => Math.abs(at - b.right) >= b.wide + berth - 0.01);
  if (free(right)) return right;
  const gaps = shut.flatMap((b) => [b.right - b.wide - berth, b.right + b.wide + berth]).filter(free);
  return gaps.sort((a, b) => Math.abs(a - right) - Math.abs(b - right))[0] ?? 0;
}

/** Steers round beads and slower karts. */
function dodge(race, kart, right) {
  for (const s of race.shots) {
    if (s.type !== 'beads' || s.roadId !== kart.roadId) continue;
    const gap = wrapSlot(race.course.main, Math.floor(s.slot - kart.slot));
    if (gap < 12 && Math.abs(s.right - right) < 2) right += s.right > right ? -2.6 : 2.6;
  }
  for (const k of race.karts) {
    const gap = k.metres - kart.metres;
    if (k === kart || gap < 1 || gap > 9 || k.speed > kart.speed + 1) continue;
    if (Math.abs(k.right - right) < 2) right += k.right > right ? -2.4 : 2.4;
  }
  return right;
}
