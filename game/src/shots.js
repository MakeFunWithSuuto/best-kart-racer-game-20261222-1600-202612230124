import { RACERS, SPEED_CLASSES } from './racers.js';
import { trackById } from './tracks.js';
import { buildCourse } from './course.js';
import { STEP, createRace, stepRace } from './race.js';
import { burstFor, drawRace, openRace, syncRace } from './view/stage.js';
import { chaseKart, tracksideShot } from './view/camera.js';
import { buildHud, narrate, showLamps, updateHud } from './hud.js';

/** Real moments from real races: a track, a seed, a racer, and the second at which to press the shutter. */
const SHOTS = {
  race: { track: 'slipway', seed: 2, you: 5, until: 64.6 },
  grid: { track: 'doily', seed: 3, you: 0, until: -0.9, lens: 'grid', lamps: 3 },
  cut: { track: 'bunting', seed: 4, you: 0, until: 38.6 },
  finish: { track: 'grandhem', seed: 4, you: 0, past: 0.2, lens: 'flag' },
};
const LEAD_IN = 1.6; // seconds simulated with sparks and camera before the picture

/** Runs the race on autopilot to the chosen second and draws that one frame, display and all. */
export function stageShot(name, { stage, menus, hudRoot }) {
  const shot = { ...SHOTS[name], ...Object.fromEntries(new URLSearchParams(location.search)) };
  for (const k of ['seed', 'you', 'until', 'past', 'lamps']) if (shot[k] !== undefined) shot[k] = Number(shot[k]);
  const course = buildCourse(trackById(shot.track));
  const race = createRace({ course, racers: RACERS, speedClass: SPEED_CLASSES[Number(shot.speed ?? 1)], you: shot.you, seed: shot.seed });
  openRace(stage, race);
  const hud = buildHud(hudRoot, race, menus.portraits);
  menus.hide();
  hudRoot.hidden = false;
  const you = race.karts[shot.you];
  const left = () => (shot.past === undefined ? shot.until - race.time : you.finished ? shot.past - (race.time - you.finished) : (race.laps * course.length - you.metres) / 26 + shot.past);
  while (left() > LEAD_IN) { stepRace(race, null); race.events.length = 0; }
  while (left() > 0) {
    stepRace(race, null);
    updateHud(hud);
    race.events.splice(0).forEach((e) => { burstFor(stage, e); narrate(hud, e); });
    if (shot.lens) tracksideShot(stage.camera, race, shot.lens, STEP);
    else chaseKart(stage.camera, you, STEP);
    syncRace(stage, STEP, you);
  }
  drawRace(stage, 0, you);
  showLamps(hud, shot.lamps ?? null);
  updateHud(hud);
  document.documentElement.dataset.ready = 'yes';
}
