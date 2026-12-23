import { steerAndDrift } from './drift-boost.js';
import { rideAndSew } from './ride-your-own-seam.js';
import { SEAM_SPEED } from './seam-stitches.js';
import { settleOnRoad } from './stay-on-the-road.js';
import { ease } from '../maths.js';

const ROUGH = 0.6; // share of top speed left on soft ground
const TIMERS = ['safe', 'shield', 'iron', 'gold', 'bumped', 'stiff', 'magnet'];

/** Moves one kart by one step: timers, steering, speed, road, thread. */
export function stepKart(race, kart, dt) {
  const { input, handling, drift } = kart;
  for (const t of TIMERS) kart[t] = Math.max(0, kart[t] - dt);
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
  if (kart.spin === 0) rideAndSew(race, kart);
  kart.was.drift = input.drift;
  handling.last = kart.speed;
}

/** Adds up everything that makes a kart faster or slower right now. */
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
