import { cutEntered, nearMouth, rejoinRoad } from '../tracks/zip-cut-shortcuts.js';
import { VERGE, headingOn, heightOn, locate, metresAt, pointOn } from '../tracks/road-geometry.js';
import { smooth, turnTo } from '../maths.js';

const GRAVITY = 30;

/** Finds the kart's place on the road, holds it inside the pins, and swaps roads at zip cuts. */
export function settleOnRoad(race, kart, dt) {
  const { course } = race;
  let road = course.roads[kart.roadId];
  let at = locate(road, kart.x, kart.z, Math.floor(kart.slot));
  if (kart.roadId === 0) {
    const cut = cutEntered(course, kart, at);
    if (cut) {
      kart.roadId = cut.id;
      road = cut;
      at = locate(cut, kart.x, kart.z, null);
      race.tell('cut', kart);
      kart.zipped = { cut, at: race.time };
      kart.cuts++;
    }
  } else {
    const back = rejoinRoad(race, kart, at);
    if (back) {
      road = course.main;
      at = back;
    }
  }
  const limit = road.half + (kart.roadId === 0 ? VERGE : 1.4);
  if (Math.abs(at.right) > limit && !nearMouth(course, kart, at)) bounceOffPins(race, kart, road, at, limit);
  kart.before = kart.right;
  kart.slot = at.slot;
  kart.right = at.right;
  const travelled = metresAt(course, kart.roadId, at.slot);
  const step = travelled - (((kart.metres % course.length) + course.length) % course.length);
  kart.metres += step - Math.round(step / course.length) * course.length;
  fallToGround(race, kart, road, at, dt);
}

function bounceOffPins(race, kart, road, at, limit) {
  const side = Math.sign(at.right);
  [kart.x, , kart.z] = pointOn(road, at.slot, side * limit);
  at.right = side * limit;
  const along = headingOn(road, at.slot);
  const off = turnTo(along, kart.heading);
  if (off * side >= 0) return;
  kart.heading = along + off * 0.35;
  if (kart.bumped === 0) {
    kart.speed *= 1 - Math.min(0.45, Math.abs(Math.sin(off)) * 0.8);
    race.tell('bump', kart);
  }
  kart.bumped = 0.4;
}

function fallToGround(race, kart, road, at, dt) {
  const overEdge = Math.abs(at.right) - road.half;
  const ground = heightOn(road, at.slot) - (kart.roadId === 0 ? 0.35 * smooth(0, VERGE, overEdge) : 0);
  kart.rough = kart.roadId === 0 ? overEdge > 0.4 : true;
  kart.vy -= GRAVITY * dt;
  kart.y += kart.vy * dt;
  if (kart.y <= ground || (!kart.air && kart.y < ground + 0.5)) {
    if (kart.air && kart.vy < -3) race.tell('land', kart);
    kart.y = ground;
    kart.vy = 0;
    kart.air = false;
  } else kart.air = true;
}
