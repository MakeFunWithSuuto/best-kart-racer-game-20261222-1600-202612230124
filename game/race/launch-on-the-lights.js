import { players } from './one-or-two-players.js';
import { giveBoost } from '../kart/drift-boost.js';

/** Counts how long each kart has held the pedal while the lights come on. */
export function holdOnGrid(race, inputs, dt) {
  for (const kart of race.karts) {
    const seat = players(race).indexOf(kart.id);
    const gas = seat >= 0 ? inputs[seat]?.gas : race.time > -0.5 - (kart.id % 3) * 0.25 ? 1 : 0;
    kart.revving = gas ? (kart.revving ?? 0) + dt : 0;
  }
}

/** Press the pedal as the second light comes on and the launch snaps. Too early and it bogs. */
export function rewardLaunch(race, kart) {
  if (kart.revving > 0.15 && kart.revving < 1.35) giveBoost(race, kart, 0.9, 7, 2);
  else if (kart.revving >= 2.2) race.tell('bog', kart);
}
