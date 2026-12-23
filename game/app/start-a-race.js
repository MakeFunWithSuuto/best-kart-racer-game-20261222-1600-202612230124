import { $, announce, applyOptions, driver, game, menus, save, sound, stage } from './session.js';
import { createRace, stepRace } from '../race/race-loop.js';
import { trackById } from '../tracks/all-tracks-and-cups.js';
import { mirrored } from '../tracks/track-shapes.js';
import { buildCourse } from '../tracks/build-course.js';
import { RACERS, pickField } from '../racers/sixteen-racers.js';
import { SPEED_CLASSES } from '../racers/speed-and-grip.js';
import { buildHuds } from '../hud/race-display.js';
import { shout } from '../hud/shout-the-news.js';
import { ONE_VIEW, TWO_VIEWS, makeRoom, openRace } from '../view/stage.js';
import { addGhost } from '../view/time-trial-ghost.js';

export const FLY_TIME = 4.2; // seconds of camera flight over the grid
const DUO_KEYS = ['W A S D to drive, Space to drift, E for the item', 'Arrows to drive, right Shift to drift, Enter for the item'];

/** Starts a race from a setup: { trackId, mirror, solo, duo, seed }, or { own } for a track you drew. */
export function startRace(setup) {
  const pattern = setup.own ?? trackById(setup.trackId);
  const course = buildCourse(setup.mirror ? mirrored(pattern) : pattern);
  const speedClass = SPEED_CLASSES[save.last.speed];
  Object.assign(game, { mode: 'race', setup, paused: false, fly: FLY_TIME, after: 0, trail: [] });
  const seed = setup.seed ?? Math.floor(Math.random() * 1e9);
  const racers = game.cup?.field ?? pickField(save.last.racer, seed, setup.duo ? save.last.mate : null);
  game.race = createRace({ course, racers, speedClass, you: 0, mate: setup.duo ? 1 : -1, seed, solo: setup.solo });
  openRace(stage, game.race);
  const ghost = save.ghosts[setup.trackId];
  if (setup.solo && ghost && !setup.mirror) addGhost(stage, RACERS[save.last.racer], ghost.trail);
  game.huds = buildHuds($('hud'), game.race, menus.portraits);
  makeRoom(stage, setup.duo ? TWO_VIEWS : ONE_VIEW);
  driver.share(setup.duo);
  menus.hide();
  applyOptions();
  sound.playTune(pattern.cloth);
  for (const hud of game.huds) shout(hud, course.track.name, { small: setup.duo ? DUO_KEYS[hud.seat] : course.track.note, time: 3 });
  announce(`${course.track.name}. ${course.track.note} Three laps.`);
}

/** Lets twelve rivals race a track by themselves behind the menus, starting `warm` seconds in. */
export function runPack(pattern, warm) {
  const course = buildCourse(pattern);
  game.race = createRace({ course, racers: pickField(save.last.racer, 11), speedClass: SPEED_CLASSES[1], you: -1, seed: 11, laps: 99 });
  openRace(stage, game.race);
  for (let i = 0; i < 60 * warm; i++) { stepRace(game.race); game.race.events.length = 0; }
  sound.playTune(pattern.cloth);
  applyOptions();
  return course;
}
