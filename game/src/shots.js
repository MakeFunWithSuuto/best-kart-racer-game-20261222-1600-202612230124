import { RACERS, SPEED_CLASSES } from './racers.js';
import { trackById } from './tracks.js';
import { buildCourse, pointOn, wrapSlot } from './course.js';
import { STEP, createRace, stepRace } from './race.js';
import { burstFor, drawRace, openRace, syncRace } from './view/stage.js';
import { chaseKart } from './view/camera.js';
import { buildHud, shout, showLamps, updateHud } from './hud.js';

/** Real moments from real races: a track, a seed, a racer, and the second at which to press the shutter. */
const SHOTS = {
  race: { track: 'picnic', seed: 4, you: 0, until: 52 },
  grid: { track: 'doily', seed: 3, you: 0, until: -0.9, lens: 'grid', lamps: 3 },
  cut: { track: 'corduroy', seed: 4, you: 0, until: 30 },
  finish: { track: 'slipway', seed: 4, you: 0, until: 999, lens: 'flag' },
};

/** Runs the race on autopilot to the chosen second, drawing the last stretch so sparks and cameras settle. */
export function stageShot(name, { stage, menus, hudRoot }) {
  const query = Object.fromEntries(new URLSearchParams(location.search));
  const shot = { ...SHOTS[name], ...query };
  for (const k of ['seed', 'you', 'until']) shot[k] = Number(shot[k]);
  const course = buildCourse(trackById(shot.track));
  const race = createRace({ course, racers: RACERS, speedClass: SPEED_CLASSES[Number(shot.speed ?? 1)], you: shot.you, seed: shot.seed });
  openRace(stage, race);
  const hud = buildHud(hudRoot, race, menus.portraits);
  menus.hide();
  hudRoot.hidden = false;
  const you = race.karts[shot.you];
  while (race.time < shot.until - 1.6 && race.phase !== 'done') { stepRace(race, null); race.events.length = 0; }
  while (race.time < shot.until && race.phase !== 'done') {
    stepRace(race, null);
    race.events.splice(0).forEach((e) => burstFor(stage, e));
    aim(stage, race, you, shot);
    syncRace(stage, STEP, you);
  }
  drawRace(stage, 0, you);
  if (shot.say) shout(hud, shot.say, { tone: shot.tone ?? 'seam', small: shot.small ?? '', time: 99 });
  if (shot.lamps) showLamps(hud, shot.lamps === 'go' ? 'go' : Number(shot.lamps));
  updateHud(hud);
  document.documentElement.dataset.ready = 'yes';
  window.shotRace = race;
}

function aim(stage, race, you, shot) {
  const { camera } = stage;
  if (!shot.lens) { chaseKart(camera, you, STEP); return; }
  const { main } = race.course;
  const place = {
    grid: { eye: [6, 6.5, 5.2], look: [-9, -0.5, 0.6], fov: 50 },
    flag: { eye: [-9, 5, 4.4], look: [6, 0, 2.4], fov: 58 },
  }[shot.lens];
  const [x, y, z] = pointOn(main, wrapSlot(main, place.eye[0]) + 0, place.eye[1]);
  camera.lens.position.set(x, y + place.eye[2], z);
  const [lx, ly, lz] = pointOn(main, wrapSlot(main, place.look[0]), place.look[1]);
  camera.lens.fov = place.fov;
  camera.lens.updateProjectionMatrix();
  camera.lens.lookAt(lx, ly + place.look[2], lz);
}
