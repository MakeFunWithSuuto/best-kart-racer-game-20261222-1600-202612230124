import { SPEED_CLASSES, pickField } from './racers.js';
import { trackById } from './tracks.js';
import { buildCourse } from './course.js';
import { STEP, createRace, stepRace } from './race.js';
import { BAND, TWO_BANDS, burstFor, drawRace, makeRoom, openRace, syncRace } from './view/stage.js';
import { chaseKart, tracksideShot } from './view/camera.js';
import { buildHuds, narrate, pinTags, showLamps, updateHud } from './hud.js';

/** Real moments from real races: a track, a seed, a racer, and the second at which to press the shutter. */
const SHOTS = {
  race: { track: 'boot', seed: 1, you: 3, until: 89.23, hold: 1 },
  grid: { track: 'mitten', seed: 5, you: 0, until: -0.9, lens: 'grid', lamps: 3 },
  cut: { track: 'cat', seed: 4, you: 2, until: 21.0 },
  duo: { track: 'mitten', seed: 5, you: 3, mate: 1, until: -0.9, lamps: 3 },
  finish: { track: 'bow', seed: 14, you: 3, past: 0.2, lens: 'flag' },
};
/** A duck, chalked by hand on the drawing screen. Open `/#p=` with this code to race it. */
export const DUCK = 'Ag-xB6IDkQaBDnQbbCtrPG9NdF12bXJ4Z3xYe0d3N3cnfRiJDJgFqAO4B8YR0B3bKegx9Dn2Q-5M4VTXX9Vu2n3hjeSd467cvdDJwdKx2KDcjt183mrdWdtH2DfSKMoavw';
const LEAD_IN = 1.6; // seconds simulated with sparks and camera before the picture

/** Runs the race on autopilot to the chosen second and draws that one frame, display and all. */
export function stageShot(name, { stage, menus, hudRoot }) {
  const shot = { ...SHOTS[name], ...Object.fromEntries(new URLSearchParams(location.search)) };
  for (const k of ['seed', 'you', 'mate', 'until', 'past', 'lamps']) if (shot[k] !== undefined) shot[k] = Number(shot[k]);
  const course = buildCourse(trackById(shot.track));
  const duo = shot.mate !== undefined;
  const race = createRace({ course, racers: pickField(shot.you, shot.seed, duo ? shot.mate : null), speedClass: SPEED_CLASSES[Number(shot.speed ?? 1)], you: 0, mate: duo ? 1 : -1, seed: shot.seed });
  openRace(stage, race);
  const huds = buildHuds(hudRoot, race, menus.portraits);
  menus.hide();
  makeRoom(stage, duo ? TWO_BANDS : BAND);
  const watched = huds.map((hud) => race.karts[hud.seat]);
  const [you] = watched;
  const left = () => (shot.past === undefined ? shot.until - race.time : you.finished ? shot.past - (race.time - you.finished) : (race.laps * course.length - you.metres) / 26 + shot.past);
  const drive = () => {
    if (shot.hold && you.mind && you.item) you.mind.wait = 5; // saves the item for the last straight, as a player would
    stepRace(race);
  };
  while (left() > LEAD_IN) { drive(); race.events.length = 0; }
  while (left() > 0) {
    drive();
    huds.forEach(updateHud);
    race.events.splice(0).forEach((e) => { burstFor(stage, e); huds.forEach((hud) => narrate(hud, e)); });
    if (shot.lens) tracksideShot(stage.camera, race, shot.lens, STEP);
    else watched.forEach((kart, seat) => chaseKart(stage.eyes[seat], kart, STEP));
    syncRace(stage, STEP, watched);
  }
  drawRace(stage, 0, watched);
  huds.forEach((hud, seat) => {
    showLamps(hud, shot.lamps ?? null);
    updateHud(hud);
    pinTags(hud, stage.eyes[seat].lens);
  });
  document.documentElement.dataset.ready = 'yes';
}
