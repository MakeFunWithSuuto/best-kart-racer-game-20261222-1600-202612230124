import { clamp, ease, lerp, smooth, turnTo } from './maths.js';
import { SLOT, VERGE, headingOn, heightOn, locate, pointOn, wrapSlot, metresAt } from './course.js';
import { SEAM_SPEED, cutSeam, rideSeam, sewSeam } from './seams.js';
import { handlingOf } from './racers.js';

/** Holding a drift winds the thread. Let go and it twangs: three tensions, three boosts. */
export const TENSIONS = [
  { at: 0.65, time: 0.55, power: 6, name: 'Taut' },
  { at: 1.45, time: 1.0, power: 7.6, name: 'Tight' },
  { at: 2.5, time: 1.6, power: 9.4, name: 'Twang' },
];

export const SPIN_TIME = 0.95; // one hit, one full turn, never two
const SAFE_TIME = 2.2;
const ROUGH = 0.6;
const GRAVITY = 30;

export function createKart(id, racer, speedClass, place) {
  return {
    id, racer, handling: handlingOf(racer, speedClass),
    x: place.x, y: place.y, z: place.z, vy: 0, air: false,
    heading: place.heading, lean: 0, speed: 0,
    roadId: 0, slot: place.slot, right: 0, metres: 0, lap: 0, place: id + 1,
    drift: { dir: 0, angle: 0, wound: 0 },
    boost: { time: 0, power: 0 },
    stitches: 0, rough: false, draft: 0,
    spin: 0, safe: 0, shield: 0, iron: 0, gold: 0, bumped: 0, stiff: 0, magnet: 0,
    neat: { time: 0, power: 0 }, bend: null,
    item: null, uses: 0, drawing: 0,
    input: { steer: 0, gas: 0, brake: 0, drift: false, item: false },
    was: { drift: false, item: false },
    lapTimes: [], bestLap: Infinity, finished: 0, hits: 0, cuts: 0,
  };
}

export const tensionOf = (kart) => TENSIONS.filter((t) => kart.drift.wound >= t.at).length;

export function stepKart(race, kart, dt) {
  const { input, handling, drift } = kart;
  for (const t of ['safe', 'shield', 'iron', 'gold', 'bumped', 'stiff', 'magnet']) kart[t] = Math.max(0, kart[t] - dt);
  kart.boost.time = Math.max(0, kart.boost.time - dt);
  kart.neat.time = Math.max(0, kart.neat.time - dt);
  if (kart.boost.time === 0) kart.boost.power = 0;

  if (kart.spin > 0) {
    kart.spin = Math.max(0, kart.spin - dt);
    drift.dir = 0;
    drift.wound = 0;
    kart.speed = ease(kart.speed, 7, 2.4, dt);
  } else {
    steerAndDrift(race, kart, dt);
    kart.speed = nextSpeed(kart, dt);
  }
  drift.angle = ease(drift.angle, drift.dir * 0.5, 9, dt);
  kart.lean = ease(kart.lean, input.steer * 0.5 + drift.dir * 0.5, 8, dt);

  kart.x += Math.sin(kart.heading) * kart.speed * dt;
  kart.z += Math.cos(kart.heading) * kart.speed * dt;
  settleOnRoad(race, kart, dt);
  if (kart.spin === 0) workTheThread(race, kart);
  kart.was.drift = input.drift;
  handling.last = kart.speed;
}

function steerAndDrift(race, kart, dt) {
  const { input, handling, drift } = kart;
  const pressed = input.drift && !kart.was.drift;
  if (pressed && !kart.air) {
    kart.vy = 4.2;
    kart.air = true;
  }
  if (drift.dir === 0 && input.drift && Math.abs(input.steer) > 0.25 && kart.speed > 11 && kart.stiff === 0) {
    drift.dir = Math.sign(input.steer);
    drift.wound = 0;
    race.tell('drift', kart);
  } else if (drift.dir !== 0 && (!input.drift || kart.speed < 9)) {
    letGo(race, kart);
  }
  if (drift.dir !== 0) {
    const into = input.steer * drift.dir;
    const before = tensionOf(kart);
    drift.wound += dt * (0.72 + 0.5 * Math.max(0, into));
    if (tensionOf(kart) > before) race.tell('tension', kart, { level: tensionOf(kart) });
    kart.heading -= drift.dir * (0.76 + 0.74 * into) * handling.drift * dt;
  } else {
    const bite = smooth(0, 9, kart.speed) * (1 - 0.18 * smooth(20, 36, kart.speed));
    kart.heading -= input.steer * handling.turn * bite * dt;
  }
}

function letGo(race, kart) {
  const level = tensionOf(kart);
  kart.drift.dir = 0;
  kart.drift.wound = 0;
  if (level === 0) return;
  const { time, power } = TENSIONS[level - 1];
  giveBoost(race, kart, time, power, level);
}

export function giveBoost(race, kart, time, power, level = 3) {
  kart.boost.time = Math.max(kart.boost.time, time);
  kart.boost.power = Math.max(kart.boost.power, power);
  kart.speed = Math.max(kart.speed, kart.handling.top * 0.9);
  race.tell('boost', kart, { level });
}

function nextSpeed(kart, dt) {
  const { input, handling, boost } = kart;
  let target = handling.top * (kart.pace ?? 1);
  const boosting = boost.time > 0 || kart.iron > 0;
  if (kart.rough && !boosting) target *= ROUGH;
  target += SEAM_SPEED[kart.stitches] + (kart.draft > 0.7 ? 1.8 : 0) + (kart.gold > 0 ? 2 : 0) + (kart.neat.time > 0 ? kart.neat.power : 0) + (kart.magnet > 0 ? 6 : 0);
  if (kart.iron > 0) target += 8;
  else if (boost.time > 0) target += boost.power;
  if (kart.drift.dir === 0) target *= 1 - 0.07 * Math.abs(input.steer);
  if (input.brake > 0) return ease(kart.speed, input.gas > 0 ? target * 0.55 : -5, 1.7, dt);
  if (input.gas === 0) return ease(kart.speed, 0, 0.55, dt);
  const rate = boosting ? 4.5 : kart.speed > target ? 1.3 : handling.pull;
  return ease(kart.speed, target * input.gas, rate, dt);
}

/** Finds the kart's place on the road, holds it inside the pins, and swaps roads at zip cuts. */
function settleOnRoad(race, kart, dt) {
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
    const back = locate(course.main, kart.x, kart.z, at.slot < road.count / 2 ? road.from : road.to, 14);
    if (Math.abs(back.right) < course.main.half && back.gap < course.main.half + 1) {
      kart.roadId = 0;
      road = course.main;
      at = back;
      leaveCut(race, kart, back.slot);
    }
  }
  const limit = road.half + (kart.roadId === 0 ? VERGE : 1.4);
  if (Math.abs(at.right) > limit && !nearMouth(course, kart, at)) {
    const side = Math.sign(at.right);
    [kart.x, , kart.z] = pointOn(road, at.slot, side * limit);
    at.right = side * limit;
    const along = headingOn(road, at.slot);
    const off = turnTo(along, kart.heading);
    if (off * side < 0) {
      kart.heading = along + off * 0.35;
      if (kart.bumped === 0) {
        kart.speed *= 1 - Math.min(0.45, Math.abs(Math.sin(off)) * 0.8);
        race.tell('bump', kart);
      }
      kart.bumped = 0.4;
    }
  }
  kart.before = kart.right;
  kart.slot = at.slot;
  kart.right = at.right;
  const travelled = metresAt(course, kart.roadId, at.slot);
  const step = travelled - (((kart.metres % course.length) + course.length) % course.length);
  kart.metres += step - Math.round(step / course.length) * course.length;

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

/** Works out what a zip cut was worth against driving the long way round. */
function leaveCut(race, kart, slot) {
  const { cut, at } = kart.zipped ?? {};
  kart.zipped = null;
  if (!cut || wrapSlot(race.course.main, Math.floor(slot) - cut.to + 20) > 40) return;
  race.tell('unzip', kart, { saved: cut.span / (kart.handling.top * 0.97) - (race.time - at) });
}

/** A kart that leaves the road beside a zip cut's mouth has found it. */
function cutEntered(course, kart, at) {
  if (Math.abs(at.right) < course.main.half + 0.4) return null;
  for (const cut of course.cuts) {
    const past = wrapSlot(course.main, Math.floor(at.slot) - cut.from + 4);
    if (past > 24) continue;
    const c = locate(cut, kart.x, kart.z, 6, 9);
    if (Math.abs(c.right) < cut.half + 1.2 && c.gap < cut.half + 2) return cut;
  }
  return null;
}

function nearMouth(course, kart, at) {
  if (kart.roadId !== 0) return false;
  return course.cuts.some((cut) => {
    const c = locate(cut, kart.x, kart.z, wrapSlot(course.main, Math.floor(at.slot) - cut.from + 4) < 24 ? 6 : cut.count - 6, 9);
    return c.gap < cut.half + 2;
  });
}

/** Rides, sews and cuts seams for the slot under the kart. */
function workTheThread(race, kart) {
  const { course, seams } = race;
  const { roadId, slot, right } = kart;
  const before = kart.stitches;
  kart.stitches = rideSeam(seams, course, kart.id, roadId, slot, right);
  if (kart.stitches > 0) kart.rough = false;
  if (kart.stitches > before && before === 0) race.tell('ride', kart, { level: kart.stitches });
  const sewing = kart.gold > 0 || (kart.drift.dir !== 0 && kart.drift.wound > 0.12);
  kart.sewing = sewing;
  if (!sewing) return;
  const [bx, , bz] = [kart.x - Math.sin(kart.heading) * SLOT * 0.6, 0, kart.z - Math.cos(kart.heading) * SLOT * 0.6];
  const tail = locate(course.roads[roadId], bx, bz, Math.floor(slot), 3);
  if (Math.abs(tail.right) > course.roads[roadId].half + 1) return;
  sewSeam(seams, course, kart.id, roadId, tail.slot, tail.right, kart.lap, kart.gold > 0 ? 3 : 1);
  const loser = cutSeam(seams, course, kart.id, roadId, slot, kart.before ?? right, right);
  if (loser >= 0) race.tell('snip', kart, { loser });
}

/** One hit is one spin. Nothing can touch a kart again until it is rolling. */
export function hitKart(race, kart, cause, by) {
  if (kart.spin > 0 || kart.safe > 0 || kart.iron > 0) return false;
  if (kart.shield > 0) {
    kart.shield = 0;
    kart.safe = 0.8;
    race.tell('blocked', kart, { cause });
    return false;
  }
  kart.spin = SPIN_TIME;
  kart.safe = SPIN_TIME + SAFE_TIME;
  kart.boost.time = 0;
  kart.hits++;
  kart.vy = 5;
  kart.air = true;
  race.tell('spin', kart, { cause, by });
  return true;
}

/** How far round its one spin a hit kart is, in radians. */
export const spinAngle = (kart) => {
  const t = 1 - kart.spin / SPIN_TIME;
  return kart.spin > 0 ? Math.PI * 2 * (1 - (1 - t) ** 2) : 0;
};

/** Soft bumper pads: heavier karts push lighter ones aside. */
export function bumpKarts(race, karts) {
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i];
      const b = karts[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d > 2.5 || d < 1e-4 || Math.abs(a.y - b.y) > 2) continue;
      if (a.iron > 0 && b.iron === 0) hitKart(race, b, 'iron', a.id);
      if (b.iron > 0 && a.iron === 0) hitKart(race, a, 'iron', b.id);
      const share = b.handling.weight / (a.handling.weight + b.handling.weight);
      const push = (2.5 - d) * 0.5;
      a.x -= (dx / d) * push * share;
      a.z -= (dz / d) * push * share;
      b.x += (dx / d) * push * (1 - share);
      b.z += (dz / d) * push * (1 - share);
      const swap = lerp(0, 0.12, clamp(Math.abs(a.speed - b.speed) / 10, 0, 1));
      const mean = (a.speed + b.speed) / 2;
      a.speed = lerp(a.speed, mean, swap);
      b.speed = lerp(b.speed, mean, swap);
      if (!a.touching && !b.touching) race.tell('nudge', a, { other: b.id });
      a.touching = b.touching = 6;
    }
  }
  for (const k of karts) k.touching = Math.max(0, (k.touching ?? 0) - 1);
}
