import { STEP, stepRace } from './race/race-loop.js';
import { $, driver, game, menus, save, sound, stage } from './app/session.js';
import { FLY_TIME, startRace } from './app/start-a-race.js';
import { showDrawing, showTitle } from './app/game-modes.js';
import { finishRace } from './app/results-and-cup-points.js';
import { reactTo } from './app/react-to-the-race.js';
import { DUCK, stageShot } from './app/screenshots.js';
import { pauseScreen } from './menus/menu-shell.js';
import { unpackPattern } from './draw-a-track/loop-to-track.js';
import { nextTrick } from './tracks/road-tricks.js';
import { updateHud } from './hud/race-display.js';
import { pinTags } from './hud/name-tags.js';
import { showLamps } from './hud/start-lamps.js';
import { RACERS } from './racers/sixteen-racers.js';
import { keepPace, syncRace } from './view/stage.js';
import { drawRace } from './view/split-screen.js';
import { chaseKart, circleKart, craneShot, finishLineShot, flyGrid, kiteShot } from './view/cameras.js';
import { takePortraits } from './view/racer-portraits.js';

function pause() {
  if (game.mode !== 'race' || game.paused) return;
  game.paused = true;
  pauseScreen(menus, { resume: () => { game.paused = false; menus.hide(); }, again: () => startRace(game.setup), quit: showTitle });
}

addEventListener('keydown', (e) => {
  sound.wake();
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (game.paused) { game.paused = false; menus.hide(); } else pause();
  } else if (game.mode === 'race' && game.fly > 0.3 && ['Space', 'Enter'].includes(e.code)) game.fly = 0.3;
});
addEventListener('blur', pause);

/** Runs the race in fixed steps, however fast the screen refreshes. */
function advance(dt) {
  const { race } = game;
  game.left = Math.min(0.1, game.left + dt);
  while (game.left >= STEP) {
    game.left -= STEP;
    const before = race.time;
    stepRace(race, game.mode === 'race' ? driver.read(STEP) : []);
    const lit = (t) => Math.floor(t + 3);
    if (race.phase === 'lights' && lit(before) !== lit(race.time) && race.time > -3) sound.cue('lamp');
    if (race.solo && race.phase === 'racing' && Math.floor(race.time * 10) !== Math.floor(before * 10)) {
      const k = race.karts[0];
      game.trail.push([k.x, k.y, k.z, k.heading].map((v) => Math.round(v * 100) / 100));
    }
    race.events.splice(0).forEach(reactTo);
  }
}

/** The karts on show: each player's in a race, otherwise one from the front of the pack. */
function watched() {
  const { race, mode } = game;
  return mode === 'race' ? game.huds.map((hud) => race.karts[hud.seat]) : [race.karts[race.you] ?? race.order[1]];
}

/** Points the camera of one seat at the kart it watches. */
function frameKart(kart, seat, dt) {
  const { race, mode } = game;
  const eye = stage.eyes[seat];
  if (mode === 'draw') kiteShot(eye, kart, stage.clock, dt);
  else if (mode === 'title') craneShot(eye, kart, stage.clock, dt);
  else if (game.fly > 0) flyGrid(eye, race, kart, 1 - game.fly / FLY_TIME, dt);
  else if (kart.finished && race.time - kart.finished < 0.9) finishLineShot(eye, race, dt);
  else if (kart.finished) circleKart(eye, kart, stage.clock, dt);
  else chaseKart(eye, kart, dt, driver.lookingBack(seat));
}

let then = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - then) / 1000);
  then = now;
  if (!game.race || game.paused) return;
  if (game.mode === 'race' && game.fly > 0) game.fly -= dt;
  else advance(dt);
  if (game.mode === 'race' && game.race.phase === 'done' && (game.after += dt) > 3.4) finishRace();
  const karts = watched();
  karts.forEach((kart, seat) => frameKart(kart, seat, dt));
  const racing = game.mode === 'race';
  const { time, phase, laps } = game.race;
  const lit = phase === 'lights' && game.fly <= 0 && time > -3 ? Math.floor(time + 3) + 1 : phase !== 'lights' && time < 1 ? 'go' : null;
  if (racing) for (const hud of game.huds) { updateHud(hud); showLamps(hud, lit); }
  sound.follow(racing && game.fly <= 0 ? karts[0] : null, karts[0].lap === laps - 1);
  drawRace(stage, dt, karts);
  if (racing) game.huds.forEach((hud, seat) => pinTags(hud, stage.eyes[seat].lens));
  keepPace(stage, dt);
}

/** Boot: fonts first (the banner is painted with them), then portraits, then the title or a staged picture. */
async function boot() {
  await Promise.all(['64px "Bagel Fat One"', '600 20px Gabarito', '800 20px Gabarito'].map((f) => document.fonts.load(f)));
  menus.portraits = takePortraits(stage, RACERS);
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'draw') {
    save.patterns = [];
    showDrawing(unpackPattern(location.hash.slice(3)) ?? unpackPattern(DUCK));
    const toTrick = () => nextTrick(game.race.course, watched()[0])?.gap ?? Infinity;
    for (let i = 0; i < 90 || (i < 3000 && toTrick() !== 16); i++) { advance(STEP); frameKart(watched()[0], 0, STEP); syncRace(stage, STEP, watched()); }
    drawRace(stage, 0, watched());
    document.documentElement.dataset.ready = 'yes';
  } else if (shot) stageShot(shot, { stage, menus, hudRoot: $('hud') });
  else {
    const link = unpackPattern(location.hash.replace('#p=', ''));
    if (link) showDrawing(link);
    else showTitle();
    requestAnimationFrame(frame);
  }
}
boot();
