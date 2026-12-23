import { gridOrder } from './twelve-kart-grid.js';
import { crossLine } from './lap-counter-and-finish-line.js';
import { findBends } from '../tracks/named-bends.js';
import { payForTheLine } from '../tracks/racing-line-bonus.js';
import { stepKart } from '../kart/steering-and-speed.js';
import { createSeams } from '../kart/seam-stitches.js';
import { collectTins } from '../items/item-tins.js';
import { stepShots } from '../items/flying-items.js';
import { letMagnetGo, useItem } from '../items/use-item.js';
import { steerRival } from '../rivals/rival-driver.js';
import { rideSlipstream } from '../kart/slipstream-tow.js';
import { rideElastic } from '../kart/elastic-boost-pads.js';
import { threadTheTrick } from '../kart/thread-the-road-trick.js';
import { bumpKarts } from '../kart/bump-by-weight.js';
import { createKart } from '../kart/new-kart.js';
import { holdOnGrid, rewardLaunch } from './launch-on-the-lights.js';
import { rankKarts } from './places-and-comebacks.js';
import { players } from './one-or-two-players.js';
import { SLOT } from '../tracks/road-geometry.js';
import { seededDice } from '../maths.js';

export const STEP = 1 / 60;
export const LAPS = 3;
export const COUNT_IN = 3.6; // seconds of lights before the flag

/** phase: 'lights' -> 'racing' -> 'done'. `you` is the player's kart index, or -1 for a show race. `mate` is the second player's. */
export function createRace({ course, racers, speedClass, you, mate = -1, seed, laps = LAPS, solo = false }) {
  const dice = seededDice(seed);
  course.bends ??= findBends(course.main, course.track.bends);
  const field = solo ? [racers[you]] : racers;
  const race = {
    course, speedClass, dice, laps, solo, you: solo ? 0 : you, mate,
    phase: 'lights', time: -COUNT_IN, seams: createSeams(course, field.length),
    karts: [], shots: [], events: [], order: [],
    tell(type, kart, more) { race.events.push({ type, kart, ...more }); },
  };
  const seats = gridOrder(field.length, players(race), dice);
  race.karts = field.map((racer, i) => {
    const place = course.grid[seats[i]];
    const kart = createKart(i, racer, speedClass, place);
    kart.metres = place.slot * SLOT - course.length;
    kart.place = seats[i] + 1;
    return kart;
  });
  rankKarts(race);
  return race;
}

/** One sixtieth of a second. `inputs` holds one steering input for each player. Without one, the autopilot drives. */
export function stepRace(race, inputs = []) {
  const dt = STEP;
  race.time += dt;
  if (race.phase === 'lights') {
    holdOnGrid(race, inputs, dt);
    if (race.time < 0) return;
    race.phase = 'racing';
    race.tell('go', race.karts[Math.max(0, race.you)]);
    race.karts.forEach((k) => rewardLaunch(race, k));
  }
  for (const kart of race.karts) {
    const input = inputs[players(race).indexOf(kart.id)];
    if (input && !kart.finished) Object.assign(kart.input, input);
    else steerRival(race, kart, dt);
    if (kart.finished) kart.pace = 0.8;
    if (kart.input.item && !kart.was.item && !kart.finished) useItem(race, kart);
    kart.was.item = kart.input.item;
    stepKart(race, kart, dt);
    rideSlipstream(race, kart, dt);
    rideElastic(race, kart);
    threadTheTrick(race, kart);
    payForTheLine(race, kart);
    letMagnetGo(race, kart);
  }
  bumpKarts(race, race.karts);
  collectTins(race, dt);
  stepShots(race, dt);
  race.karts.forEach((k) => crossLine(race, k));
  rankKarts(race);
}
