import { SPEED_CLASSES, RACERS } from './racers.js';
import { CUPS, mirrored, trackById } from './tracks.js';
import { buildCourse } from './course.js';
import { STEP, createRace, finalStandings, stepRace } from './race.js';
import { addGhost, burstFor, createStage, drawRace, openRace, takePortraits } from './view/stage.js';
import { chaseKart, circleKart, craneShot, flyGrid } from './view/camera.js';
import { buildHud, shout, showLamps, showSplit, updateHud } from './hud.js';
import { createMenus, cupScreen, helpScreen, pauseScreen, podiumScreen, racerScreen, resultsScreen, titleScreen, trackScreen } from './menus.js';
import { listenForDriver } from './input.js';
import { keepGhost, openSave, recordRace } from './save.js';
import { createSound } from './sound.js';
import { ITEMS } from './items.js';
import { clock } from './maths.js';
import { stageShot } from './shots.js';

const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
const FLY_TIME = 4.2;
const $ = (id) => document.getElementById(id);

RACERS.forEach((r, i) => { r.index = i; });
const save = openSave();
const stage = createStage($('world'));
const driver = listenForDriver($('world'));
const sound = createSound();
const menus = { ...createMenus($('menu'), [], () => { sound.wake(); sound.cue('click'); }) };
const game = { mode: 'title', race: null, hud: null, cup: null, paused: false, fly: 0, after: 0, left: 0, trail: [], setup: null };

function applyOptions() {
  driver.mouse.on = save.options.mouse;
  sound.mute(!save.options.sound);
  const chalk = stage.set?.road.getObjectByName('chalk');
  if (chalk) chalk.visible = save.options.chalk;
}

/** Starts a race from a setup: { trackId, mirror, solo, seed }. */
function startRace(setup) {
  const pattern = trackById(setup.trackId);
  const course = buildCourse(setup.mirror ? mirrored(pattern) : pattern);
  const speedClass = SPEED_CLASSES[save.last.speed];
  Object.assign(game, { mode: 'race', setup, paused: false, fly: FLY_TIME, after: 0, trail: [] });
  game.race = createRace({ course, racers: RACERS, speedClass, you: save.last.racer, seed: setup.seed ?? Math.floor(Math.random() * 1e9), solo: setup.solo });
  openRace(stage, game.race);
  const ghost = save.ghosts[setup.trackId];
  if (setup.solo && ghost && !setup.mirror) addGhost(stage, RACERS[save.last.racer], ghost.trail);
  game.hud = buildHud($('hud'), game.race, menus.portraits);
  $('hud').hidden = false;
  menus.hide();
  applyOptions();
  sound.playTune(pattern.cloth);
  shout(game.hud, course.track.name, { small: course.track.note, time: 3 });
  announce(`${course.track.name}. ${course.track.note} Three laps.`);
}

function showTitle() {
  Object.assign(game, { mode: 'title', cup: null, hud: null, paused: false });
  $('hud').hidden = true;
  const course = buildCourse(trackById('picnic'));
  game.race = createRace({ course, racers: RACERS, speedClass: SPEED_CLASSES[1], you: -1, seed: 11, laps: 99 });
  openRace(stage, game.race);
  for (let i = 0; i < 60 * 14; i++) { stepRace(game.race, null); game.race.events.length = 0; }
  sound.playTune('gingham');
  applyOptions();
  const flip = (name) => () => { save.options[name] = !save.options[name]; save.keep(); applyOptions(); drawTitle(); };
  const drawTitle = () => titleScreen(menus, save, {
    cup: () => racerScreen(menus, save, () => cupScreen(menus, save, startCup, drawTitle), drawTitle),
    single: () => racerScreen(menus, save, () => trackScreen(menus, save, false, (trackId, mirror) => startRace({ trackId, mirror }), drawTitle), drawTitle),
    trial: () => racerScreen(menus, save, () => trackScreen(menus, save, true, (trackId, mirror) => startRace({ trackId, mirror, solo: true }), drawTitle), drawTitle),
    help: () => helpScreen(menus, drawTitle), mouse: flip('mouse'), sound: flip('sound'), chalk: flip('chalk'),
  });
  drawTitle();
}

function startCup(index) {
  game.cup = { index, round: 0, points: RACERS.map(() => 0) };
  startRace({ trackId: CUPS[index].tracks[0] });
}

/** Scores the race, saves records, and shows the finishing order. */
function finishRace() {
  const { race, setup, cup } = game;
  const you = race.karts[race.you];
  const rows = finalStandings(race);
  const news = [];
  const speed = SPEED_CLASSES[save.last.speed].id;
  if (race.solo) {
    const fresh = !setup.mirror && keepGhost(save, setup.trackId, you.finished, game.trail);
    news.push(fresh ? 'New best run. Your ghost now drives this line.' : `Best run ${clock(save.ghosts[setup.trackId]?.time)}.`);
  } else {
    const { newLap, newMedal, medal } = recordRace(save, { trackId: race.course.track.id, speed, place: you.finalPlace, bestLap: you.bestLap });
    if (newMedal) news.push(`New ${['', 'bronze', 'silver', 'gold'][medal]} medal.`);
    news.push(`${newLap ? 'New best lap' : 'Best lap'} ${clock(newLap ? you.bestLap : save.laps[`${race.course.track.id}/${speed}`])}.`);
    if (you.cuts) news.push(`${you.cuts} zip ${you.cuts === 1 ? 'cut' : 'cuts'} taken.`);
  }
  if (cup) rows.forEach((r, i) => { cup.points[r.kart.id] += POINTS[i]; });
  const lastRound = !cup || cup.round === 2;
  $('hud').hidden = true;
  game.mode = 'results';
  resultsScreen(menus, { race, rows, news, points: cup?.points, last: lastRound }, {
    next: () => {
      if (!cup) return showTitle();
      if (lastRound) return finishCup();
      cup.round++;
      return startRace({ trackId: CUPS[cup.index].tracks[cup.round] });
    },
    again: () => { if (cup) rows.forEach((r, i) => { cup.points[r.kart.id] -= POINTS[i]; }); startRace(setup); },
    quit: showTitle,
  });
}

function finishCup() {
  const { cup } = game;
  const table = RACERS.map((racer, i) => ({ racer, points: cup.points[i], you: i === save.last.racer })).sort((a, b) => b.points - a.points);
  const place = table.findIndex((t) => t.you) + 1;
  const key = `${cup.index}/${SPEED_CLASSES[save.last.speed].id}`;
  save.cups[key] = Math.min(save.cups[key] ?? 9, place);
  save.keep();
  podiumScreen(menus, { cup: CUPS[cup.index], table }, showTitle);
}

/** Turns what just happened in the race into sound, sparks and a word on screen. */
function reactTo(event) {
  const { race, hud } = game;
  burstFor(stage, event);
  const mine = event.kart.id === race.you;
  if (!hud) return;
  if (mine || event.type === 'go') sound.cue(event.type, event);
  if (event.type === 'snip' && event.loser === race.you) {
    sound.cue('snip');
    shout(hud, 'Seam cut!', { tone: 'bad', small: `${event.kart.racer.name} drifted across it` });
  }
  if (event.type === 'spin' && event.by === race.you && !mine) shout(hud, `${event.kart.racer.name} spins!`, { tone: 'good', small: ITEMS[event.cause].name });
  if (!mine) return;
  const says = {
    cut: () => shout(hud, 'Zip cut!', { tone: 'good', small: 'Boost through the batting' }),
    snip: () => shout(hud, 'Snip!', { small: `You cut ${race.karts[event.loser]?.racer.name}'s seam` }),
    spin: () => shout(hud, 'Spun!', { tone: 'bad', small: `${ITEMS[event.cause].name}. One spin, then you are safe.` }),
    blocked: () => shout(hud, 'Blocked!', { tone: 'good', small: 'The thimble took it' }),
    ride: () => { if (event.level > 1) shout(hud, event.level === 3 ? 'Triple stitch!' : 'Double stitch!', { tone: 'seam', small: 'Riding your own seam' }); },
    lap: () => {
      showSplit(hud, event.took, Math.min(event.kart.bestLap, event.took));
      shout(hud, event.lap === race.laps - 1 ? 'Final lap!' : `Lap ${event.lap + 1}`, { small: 'Your seams are waiting', time: 2 });
      announce(`Lap ${event.lap + 1} of ${race.laps}`);
    },
    finish: () => { shout(hud, 'Finish!', { tone: 'seam', small: `${clock(event.kart.finished)}`, time: 6 }); announce(`Finished ${event.place}`); },
  };
  says[event.type]?.();
}

const announce = (text) => { $('announcer').textContent = text; };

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
    stepRace(race, game.mode === 'title' ? null : driver.read(STEP));
    const lit = (t) => Math.floor(t + 3);
    if (race.phase === 'lights' && lit(before) !== lit(race.time) && race.time > -3) sound.cue('lamp');
    if (race.solo && race.phase === 'racing' && Math.floor(race.time * 10) !== Math.floor(before * 10)) {
      const k = race.karts[0];
      game.trail.push([k.x, k.y, k.z, k.heading].map((v) => Math.round(v * 100) / 100));
    }
    race.events.splice(0).forEach(reactTo);
  }
}

function frameCamera(dt) {
  const { race, mode } = game;
  const focus = race.karts[race.you] ?? race.order[1] ?? race.karts[0];
  if (mode === 'title') craneShot(stage.camera, focus, stage.clock, dt);
  else if (game.fly > 0) flyGrid(stage.camera, race, 1 - game.fly / FLY_TIME, dt);
  else if (focus.finished) circleKart(stage.camera, focus, stage.clock, dt);
  else chaseKart(stage.camera, focus, dt, driver.lookingBack());
  return focus;
}

let then = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - then) / 1000);
  then = now;
  if (!game.race || game.paused) return;
  if (game.mode === 'race' && game.fly > 0) game.fly -= dt;
  else advance(dt);
  const focus = frameCamera(dt);
  if (game.hud && game.mode === 'race') {
    updateHud(game.hud);
    const { time, phase } = game.race;
    showLamps(game.hud, phase === 'lights' && game.fly <= 0 && time > -3 ? Math.floor(time + 3) + 1 : phase !== 'lights' && time < 1 ? 'go' : null);
    if (game.race.phase === 'done' && (game.after += dt) > 3.4) finishRace();
  }
  sound.follow(game.mode === 'race' && game.fly <= 0 ? focus : null, focus.lap === game.race.laps - 1);
  drawRace(stage, dt, focus);
}

/** Boot: fonts first (the banner is painted with them), then portraits, then the title or a staged picture. */
async function boot() {
  await Promise.all(['64px "Bagel Fat One"', '600 20px Gabarito', '800 20px Gabarito'].map((f) => document.fonts.load(f)));
  menus.portraits = takePortraits(stage, RACERS);
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) stageShot(shot, { stage, menus, hudRoot: $('hud'), save });
  else {
    showTitle();
    requestAnimationFrame(frame);
  }
}
boot();
