import { smooth } from '../maths.js';

/** Holding a drift winds the thread. Let go and it twangs: three tensions, three boosts. */
export const TENSIONS = [
  { at: 0.65, time: 0.55, power: 6, name: 'Taut' },
  { at: 1.45, time: 1.0, power: 7.6, name: 'Tight' },
  { at: 2.5, time: 1.6, power: 9.4, name: 'Twang' },
];

export const tensionOf = (kart) => TENSIONS.filter((t) => kart.drift.wound >= t.at).length;

/** Turns the kart. Drift and a held corner hop into a slide that tightens as you steer into it. */
export function steerAndDrift(race, kart, dt) {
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

/** Seconds of extra speed. A new boost never shortens or weakens one that is still running. */
export function giveBoost(race, kart, time, power, level = 3) {
  kart.boost.time = Math.max(kart.boost.time, time);
  kart.boost.power = Math.max(kart.boost.power, power);
  kart.speed = Math.max(kart.speed, kart.handling.top * 0.9);
  race.tell('boost', kart, { level });
}
