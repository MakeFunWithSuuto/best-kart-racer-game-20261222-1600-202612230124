import { throwSparks } from './sparks.js';
import { tensionOf } from '../kart/drift-boost.js';
import { players } from '../race/one-or-two-players.js';

const TENSION_COLOURS = ['#fff6df', '#ffe14d', '#ff8a1f', '#ff3fa0'];

/** Lint off soft ground, needle sparks while a drift winds, streaks under boost. */
export function trailSparks(sparks, k, dt) {
  const back = (side, up = 0.25, reach = 1.1) => [k.x - Math.sin(k.heading) * reach - Math.cos(k.heading) * side, k.y + up, k.z - Math.cos(k.heading) * reach + Math.sin(k.heading) * side];
  const chance = (rate) => Math.random() < rate * dt;
  if (k.rough && k.speed > 7 && !k.air) for (const s of [-0.9, 0.9]) if (chance(26)) throwSparks(sparks, 'puff', 1, back(s), { colour: '#fff3da', speed: 1.4, up: 2, size: 0.85, life: 0.6 });
  if (k.drift.dir !== 0 && !k.air) {
    const colour = TENSION_COLOURS[tensionOf(k)];
    for (const s of [-1, 1]) if (chance(48)) throwSparks(sparks, 'spark', 1, back(s, 0.2, 1.2), { colour, speed: 3.4, up: 3.4, size: 0.5 + tensionOf(k) * 0.14, life: 0.34, spread: 0.2 });
    for (const s of [-1, 1]) if (chance(34)) throwSparks(sparks, 'puff', 1, back(s, 0.2, 1.5), { colour: '#fff6e6', speed: 1.4, up: 1.6, size: 1.0, life: 0.7 });
  }
  if (k.boost.time > 0 && chance(40)) throwSparks(sparks, 'spark', 1, back(0, 0.8, 1.9), { colour: '#ffd23f', speed: 2, up: 1, size: 0.7, life: 0.35 });
  if (k.stitches > 0 && k.speed > 12 && chance(26)) throwSparks(sparks, 'snip', 1, back(0, 0.3, 1.4), { colour: k.racer.thread, speed: 1.6, up: 3, size: 0.45, life: 0.5, fall: 5 });
}

/** Shakes the picture of whoever drives this kart. */
function shakeFor(stage, kart, force) {
  const seat = players(stage.set.race).indexOf(kart.id);
  if (seat >= 0) stage.eyes[seat].shake = force;
}

/** One burst per race event, so every hit, pickup and cut can be read at a glance. */
export function burstFor(stage, event) {
  const { sparks } = stage.set;
  const k = event.kart;
  const at = [k.x, k.y + 1, k.z];
  if (event.type === 'spin') {
    throwSparks(sparks, 'star', 14, at, { colour: '#ffe14d', speed: 7, up: 8, size: 0.75, life: 0.9, fall: 9 });
    throwSparks(sparks, 'puff', 7, [k.x, k.y + 0.2, k.z], { colour: '#ffffff', speed: 7, up: 1.5, size: 0.9, life: 0.4 });
    shakeFor(stage, k, 1);
  } else if (event.type === 'tin') {
    for (const colour of ['#ff3f8e', '#ffd23f', '#fffaf0']) throwSparks(sparks, 'star', 5, at, { colour, speed: 6, up: 7, size: 0.5, life: 0.6, fall: 10 });
  } else if (event.type === 'boost') {
    throwSparks(sparks, 'puff', 6, [k.x, k.y + 0.3, k.z], { colour: TENSION_COLOURS[event.level], speed: 5, up: 1.2, size: 0.75, life: 0.35 });
  } else if (event.type === 'snip') {
    throwSparks(sparks, 'snip', 16, [k.x, k.y + 0.4, k.z], { colour: stage.set.race.karts[event.loser].racer.thread, speed: 5, up: 6, size: 0.6, life: 0.7, fall: 9 });
  } else if (event.type === 'land' || event.type === 'bump') {
    throwSparks(sparks, 'puff', 6, [k.x, k.y + 0.2, k.z], { colour: '#fff3da', speed: 3, up: 1.5, size: 0.9, life: 0.4 });
    if (event.type === 'bump') shakeFor(stage, k, 0.5);
  } else if (event.type === 'finish') {
    for (const colour of ['#ffc91f', '#e8303a', '#19b5f1', '#74d420', '#ff4fa3']) throwSparks(sparks, 'star', 26, [k.x, k.y + 3, k.z], { colour, speed: 13, up: 13, size: 0.6, life: 2.4, fall: 7, drag: 1, spread: 3 });
  } else if (event.type === 'cut') {
    throwSparks(sparks, 'puff', 14, at, { colour: '#fff3da', speed: 5, up: 4, size: 1.3, life: 0.6 });
  }
}
