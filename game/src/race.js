import { seededDice } from './maths.js';
import { SLOT, wrapSlot } from './course.js';
import { createSeams } from './seams.js';
import { bumpKarts, createKart, giveBoost, stepKart } from './kart.js';
import { collectTins, stepShots, useItem } from './items.js';
import { steerRival } from './rivals.js';
import { findBends, gradeLine } from './bends.js';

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

/** The kart indexes driven by people, none in a show race. */
export const players = (race) => [race.you, race.mate].filter((i) => i >= 0);

/** You start eighth on the grid: seven to catch, four to hold off. A second player starts beside you, in seventh. */
function gridOrder(count, people, dice) {
  const seats = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    [seats[i], seats[j]] = [seats[j], seats[i]];
  }
  people.forEach((id, n) => {
    const holder = seats.indexOf(Math.min(7, count - 1) - n);
    [seats[holder], seats[id]] = [seats[id], seats[holder]];
  });
  return seats;
}

/** `inputs` holds one steering input for each player. Without one, the autopilot drives. */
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
    gradeLine(race, kart);
    letMagnetGo(race, kart);
  }
  bumpKarts(race, race.karts);
  collectTins(race, dt);
  stepShots(race, dt);
  race.karts.forEach((k) => crossLine(race, k));
  rankKarts(race);
}

function holdOnGrid(race, inputs, dt) {
  for (const kart of race.karts) {
    const seat = players(race).indexOf(kart.id);
    const gas = seat >= 0 ? inputs[seat]?.gas : race.time > -0.5 - (kart.id % 3) * 0.25 ? 1 : 0;
    kart.revving = gas ? (kart.revving ?? 0) + dt : 0;
  }
}

/** Press the pedal as the second light comes on and the launch snaps. Too early and it bogs. */
function rewardLaunch(race, kart) {
  if (kart.revving > 0.15 && kart.revving < 1.35) giveBoost(race, kart, 0.9, 7, 2);
  else if (kart.revving >= 2.2) race.tell('bog', kart);
}

function rideSlipstream(race, kart, dt) {
  const tucked = race.karts.some((k) => {
    const gap = k.metres - kart.metres;
    return k !== kart && gap > 2.5 && gap < 13 && Math.abs(k.right - kart.right) < 1.5 && k.roadId === kart.roadId;
  });
  const was = kart.draft;
  kart.draft = tucked && kart.speed > 16 ? Math.min(1.4, kart.draft + dt) : Math.max(0, kart.draft - dt * 2);
  if (was <= 0.7 && kart.draft > 0.7) race.tell('draft', kart);
}

function rideElastic(race, kart) {
  if (kart.roadId !== 0 || kart.air) return;
  for (const pad of race.course.elastic) {
    const gap = wrapSlot(race.course.main, Math.floor(kart.slot) - pad.slot);
    if (gap < 3 && Math.abs(kart.right - pad.side) < 2.6 && kart.boost.time < 0.4) giveBoost(race, kart, 0.8, 7, 2);
  }
}

/** The Pin Magnet lets go once you are on the bumper of the racer ahead. */
function letMagnetGo(race, kart) {
  if (kart.magnet === 0) return;
  const prey = race.order[kart.place - 2];
  if (!prey || prey.metres - kart.metres < 4) kart.magnet = 0;
}

function crossLine(race, kart) {
  const lap = Math.floor(kart.metres / race.course.length);
  if (lap <= kart.lap - 1 && kart.metres < 0) return;
  if (kart.metres < 0 || kart.finished) return;
  if (kart.lapStart === undefined) kart.lapStart = 0;
  if (lap <= kart.lap) return;
  const took = race.time - kart.lapStart;
  kart.lapStart = race.time;
  kart.lapTimes.push(took);
  kart.bestLap = Math.min(kart.bestLap, took);
  kart.lap = lap;
  if (lap >= race.laps) {
    kart.finished = race.time;
    kart.finalPlace = race.karts.filter((k) => k.finished).length;
    race.tell('finish', kart, { place: kart.finalPlace });
    const people = players(race).map((i) => race.karts[i]);
    if ((people.length ? people : race.karts).every((k) => k.finished)) race.phase = 'done';
  } else race.tell('lap', kart, { lap, took });
}

function rankKarts(race) {
  race.order = [...race.karts].sort((a, b) => (a.finalPlace ?? 99) - (b.finalPlace ?? 99) || b.metres - a.metres);
  race.order.forEach((k, i) => {
    if (k.place > i + 1 && race.time > 3) race.tell('passed', k, { place: i + 1 });
    k.place = i + 1;
  });
  if (race.phase === 'racing') race.karts.forEach((k) => noticeClimb(race, k));
}

/** Four places gained inside ten seconds is a comeback worth shouting about. */
function noticeClimb(race, kart) {
  const second = Math.floor(race.time);
  if (second < 6 || kart.finished) return;
  kart.recent ??= [];
  if (kart.recentAt !== second) {
    kart.recentAt = second;
    kart.recent.push(kart.place);
    if (kart.recent.length > 10) kart.recent.shift();
  }
  const from = Math.max(...kart.recent);
  if (from - kart.place < 4) return;
  kart.recent = [kart.place];
  race.tell('climb', kart, { from, to: kart.place });
}

/** Seconds between two karts on the road, positive when `other` is ahead. */
export const secondsApart = (kart, other) => (other.metres - kart.metres) / Math.max(14, (kart.speed + other.speed) / 2);

/** Seconds from the leader to the last kart still racing. */
export function fieldSpread(race) {
  return secondsApart(race.order.at(-1), race.order[0]);
}

/** When the flag drops for you, the karts still out are timed by the road they have left. */
export function finalStandings(race) {
  const { length } = race.course;
  return race.order.map((k) => ({
    kart: k,
    time: k.finished || race.time + (race.laps * length - k.metres) / (k.handling.top * 0.97),
    best: k.bestLap,
  })).sort((a, b) => a.time - b.time);
}
