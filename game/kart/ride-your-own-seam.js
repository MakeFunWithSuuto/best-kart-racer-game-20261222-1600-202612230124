import { cutSeam, rideSeam, sewSeam } from './seam-stitches.js';
import { SLOT, locate } from '../tracks/road-geometry.js';

/** Drift to sew a seam, ride it next lap to go faster, and cross a rival's to cut it. */
export function rideAndSew(race, kart) {
  const { course, seams } = race;
  const { roadId, slot, right } = kart;
  const before = kart.stitches;
  kart.stitches = rideSeam(seams, course, kart.id, roadId, slot, right);
  if (kart.stitches > 0) kart.rough = false;
  if (kart.stitches > before && before === 0) race.tell('ride', kart, { level: kart.stitches });
  const sewing = kart.gold > 0 || (kart.drift.dir !== 0 && kart.drift.wound > 0.12);
  kart.sewing = sewing;
  if (!sewing) return;
  const bx = kart.x - Math.sin(kart.heading) * SLOT * 0.6;
  const bz = kart.z - Math.cos(kart.heading) * SLOT * 0.6;
  const tail = locate(course.roads[roadId], bx, bz, Math.floor(slot), 3);
  if (Math.abs(tail.right) > course.roads[roadId].half + 1) return;
  sewSeam(seams, course, kart.id, roadId, tail.slot, tail.right, kart.lap, kart.gold > 0 ? 3 : 1);
  const loser = cutSeam(seams, course, kart.id, roadId, slot, kart.before ?? right, right);
  if (loser >= 0) race.tell('snip', kart, { loser });
}
