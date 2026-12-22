import { wrapSlot } from './course.js';

export const SEAM_SPEED = [0, 2.4, 3.8, 5.2]; // m/s gained on your own seam, by stitch count

const HALF_WIDTH = 1.7;
const RESEW_REACH = 2.8;

/** One seam per racer per road slot: how far right it runs, and how many times it has been sewn. */
export function createSeams(course, racers) {
  return course.roads.map((road) => Array.from({ length: racers }, () => ({
    right: new Float32Array(road.count),
    stitches: new Uint8Array(road.count),
    lap: new Int8Array(road.count).fill(-1),
    dirty: false,
  })));
}

/** Drifting sews. Sewing over your own seam on a later lap adds a stitch, up to a triple. */
export function sewSeam(seams, course, who, roadId, slot, right, lap, floor = 1) {
  const road = course.roads[roadId];
  const i = wrapSlot(road, Math.floor(slot));
  const seam = seams[roadId][who];
  const near = seam.stitches[i] > 0 && Math.abs(seam.right[i] - right) < RESEW_REACH;
  if (seam.lap[i] === lap && near) {
    if (seam.stitches[i] >= floor) return false;
  }
  const grown = near && seam.lap[i] !== lap ? seam.stitches[i] + 1 : near ? seam.stitches[i] : 1;
  seam.stitches[i] = Math.min(3, Math.max(floor, grown));
  seam.right[i] = near ? (seam.right[i] + right) / 2 : right;
  seam.lap[i] = lap;
  seam.dirty = true;
  return true;
}

/** Stitches under the kart if it is riding its own seam, else 0. */
export function rideSeam(seams, course, who, roadId, slot, right) {
  const i = wrapSlot(course.roads[roadId], Math.floor(slot));
  const seam = seams[roadId][who];
  return seam.stitches[i] > 0 && Math.abs(seam.right[i] - right) < HALF_WIDTH ? seam.stitches[i] : 0;
}

/** A drift that crosses a rival's seam cuts ten metres out of it. Returns whose seam was cut, or -1. */
export function cutSeam(seams, course, who, roadId, slot, before, now) {
  const road = course.roads[roadId];
  const i = wrapSlot(road, Math.floor(slot));
  for (let other = 0; other < seams[roadId].length; other++) {
    const seam = seams[roadId][other];
    if (other === who || seam.stitches[i] === 0) continue;
    if ((before - seam.right[i]) * (now - seam.right[i]) >= 0) continue;
    for (let k = -2; k <= 2; k++) seam.stitches[wrapSlot(road, i + k)] = 0;
    seam.dirty = true;
    return other;
  }
  return -1;
}

/** The Seam Ripper: every rival stitch on the next stretch of road comes undone. */
export function ripAhead(seams, course, who, roadId, slot, slots) {
  const road = course.roads[roadId];
  let cut = 0;
  for (let k = 0; k < slots; k++) {
    const i = wrapSlot(road, Math.floor(slot) + k);
    seams[roadId].forEach((seam, other) => {
      if (other === who || seam.stitches[i] === 0) return;
      seam.stitches[i] = 0;
      seam.dirty = true;
      cut++;
    });
  }
  return cut;
}

/** Share of the lap this racer has sewn, 0 to 1. */
export function sewnShare(seams, who) {
  const { stitches } = seams[0][who];
  let n = 0;
  for (const s of stitches) if (s) n++;
  return n / stitches.length;
}
