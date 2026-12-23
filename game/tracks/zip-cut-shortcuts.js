import { SLOT, locate, pointOn, wrapSlot } from './road-geometry.js';
import { layRoad, openCurve } from './lay-road.js';
import { lerp } from '../maths.js';

/** A cut that leaves and rejoins along the road's own direction, so both mouths open where the road bends away. */
export function tangentCut(main, from, to) {
  const [a, b] = [from, to].map((share) => Math.round(share * main.count) % main.count);
  const far = Math.hypot(main.x[b] - main.x[a], main.z[b] - main.z[a]) * 0.34;
  const p = [[main.x[a], main.z[a]], [main.x[a] + main.tx[a] * far, main.z[a] + main.tz[a] * far], [main.x[b] - main.tx[b] * far, main.z[b] - main.tz[b] * far], [main.x[b], main.z[b]]];
  const at = (t) => [0, 1].map((k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
  return { from: at(0), to: at(1), via: [0.2, 0.4, 0.6, 0.8].map(at) };
}

/** A zip cut leaves the road at one slot and rejoins it further on, through loose batting. */
export function addZipCut(course, cut) {
  const { main } = course;
  const a = Math.round(locate(main, cut.from[0], cut.from[1], null).slot) % main.count;
  const b = Math.round(locate(main, cut.to[0], cut.to[1], null).slot) % main.count;
  const via = cut.via.map(([x, z]) => [x, z, 0]);
  const mouth = (slot) => { const p = pointOn(main, wrapSlot(main, slot), 0); return [p[0], p[2], p[1]]; };
  const pts = [mouth(a), ...via, mouth(b)];
  pts.forEach((p, i) => { p[2] = lerp(main.y[a], main.y[b], i / (pts.length - 1)); });
  const road = layRoad(openCurve(pts), false, 3.6);
  const id = course.roads.length;
  Object.assign(road, { id, from: a, to: b, span: ((b - a + main.count) % main.count) * SLOT, line: new Float32Array(road.count) });
  course.roads.push(road);
  course.cuts.push(road);
}

/** A kart that leaves the road beside a zip cut's mouth has found it. */
export function cutEntered(course, kart, at) {
  if (Math.abs(at.right) < course.main.half + 0.4) return null;
  for (const cut of course.cuts) {
    const past = wrapSlot(course.main, Math.floor(at.slot) - cut.from + 4);
    if (past > 24) continue;
    const c = locate(cut, kart.x, kart.z, 6, 9);
    if (Math.abs(c.right) < cut.half + 1.2 && c.gap < cut.half + 2) return cut;
  }
  return null;
}

/** Puts a kart back on the main road where its cut meets it. Returns its place there, or null while it is still in the cut. */
export function rejoinRoad(race, kart, at) {
  const { main, roads } = race.course;
  const cut = roads[kart.roadId];
  const back = locate(main, kart.x, kart.z, at.slot < cut.count / 2 ? cut.from : cut.to, 14);
  if (Math.abs(back.right) >= main.half || back.gap >= main.half + 1) return null;
  kart.roadId = 0;
  tellSaving(race, kart, back.slot);
  return back;
}

/** Works out what a zip cut was worth against driving the long way round. */
function tellSaving(race, kart, slot) {
  const { cut, at } = kart.zipped ?? {};
  kart.zipped = null;
  if (!cut || wrapSlot(race.course.main, Math.floor(slot) - cut.to + 20) > 40) return;
  race.tell('unzip', kart, { saved: cut.span / (kart.handling.top * 0.97) - (race.time - at) });
}

/** True beside either end of a cut, where the pins stand open. */
export function nearMouth(course, kart, at) {
  if (kart.roadId !== 0) return false;
  return course.cuts.some((cut) => {
    const c = locate(cut, kart.x, kart.z, wrapSlot(course.main, Math.floor(at.slot) - cut.from + 4) < 24 ? 6 : cut.count - 6, 9);
    return c.gap < cut.half + 2;
  });
}
