import { SPEED_CLASSES, RACERS, pickField } from './racers.js';
import { CUPS, TRACKS, mirrored, trackById } from './tracks.js';
import { buildCourse } from './course.js';
import { STEP, createRace, finalStandings, stepRace } from './race.js';
import { BAND, TWO_BANDS, addGhost, burstFor, createStage, drawRace, keepPace, makeRoom, openRace, syncRace, takePortraits } from './view/stage.js';
import { chaseKart, circleKart, craneShot, flyGrid, kiteShot, tracksideShot } from './view/camera.js';
import { buildHuds, narrate, pinTags, shout, showLamps, updateHud } from './hud.js';
import { createMenus, cupScreen, helpScreen, pauseScreen, podiumScreen, racerScreen, resultsScreen, titleScreen, trackScreen } from './menus.js';
import { drawScreen } from './draw.js';
import { unpackPattern } from './pattern.js';
import { listenForDriver } from './input.js';
import { findZip, keepGhost, openSave, recordRace } from './save.js';
import { createSound } from './sound.js';
import { clock } from './maths.js';
import { DUCK, stageShot } from './shots.js';

const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const FLY_TIME = 4.2;
const DUO_KEYS = ['W A S D to drive, Space to drift, E for the item', 'Arrows to drive, right Shift to drift, Enter for the item'];
const $ = (id) => document.getElementById(id);

const save = openSave();
const stage = createStage($('world'));
const driver = listenForDriver($('world'));
const sound = createSound();
const menus = { ...createMenus($('menu'), [], () => { sound.wake(); sound.cue('click'); }) };
/** `huds` has one display for each player, and `wins` the races each has won since two players sat down. */
const game = { mode: 'title', race: null, huds: [], cup: null, wins: [0, 0], paused: false, fly: 0, after: 0, left: 0, trail: [], setup: null };

function applyOptions() {
  driver.mouse.on = save.options.mouse;
  sound.mute(!save.options.sound);
  const chalk = stage.set?.road.getObjectByName('chalk');
  if (chalk) chalk.visible = save.options.chalk;
}

/** Starts a race from a setup: { trackId, mirror, solo, duo, seed }, or { own } for a track you drew. */
function startRace(setup) {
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
  makeRoom(stage, setup.duo ? TWO_BANDS : BAND);
  driver.share(setup.duo);
  menus.hide();
  applyOptions();
  sound.playTune(pattern.cloth);
  for (const hud of game.huds) shout(hud, course.track.name, { small: setup.duo ? DUO_KEYS[hud.seat] : course.track.note, time: 3 });
  announce(`${course.track.name}. ${course.track.note} Three laps.`);
}

function showTitle() {
  Object.assign(game, { mode: 'title', cup: null, huds: [], wins: [0, 0], paused: false });
  $('hud').hidden = true;
  makeRoom(stage);
  runPack(trackById('mitten'), 14);
  const flip = (name) => () => { save.options[name] = !save.options[name]; save.keep(); applyOptions(); drawTitle(); };
  const drawTitle = () => titleScreen(menus, save, {
    cup: () => racerScreen(menus, save, () => cupScreen(menus, save, startCup, drawTitle), drawTitle),
    single: () => racerScreen(menus, save, () => trackScreen(menus, save, { heading: 'Single race' }, (trackId, mirror) => startRace({ trackId, mirror }), drawTitle), drawTitle),
    duo: () => racerScreen(menus, save, () => racerScreen(menus, save, pickDuoTrack, drawTitle, 'mate', 'Player two, pick yours'), drawTitle, 'racer', 'Player one, pick yours'),
    trial: () => racerScreen(menus, save, () => trackScreen(menus, save, { heading: 'Time trial', solo: true },(trackId, mirror) => startRace({ trackId, mirror, solo: true }), drawTitle), drawTitle),
    draw: () => showDrawing(), help: () => helpScreen(menus, drawTitle), mouse: flip('mouse'), sound: flip('sound'), chalk: flip('chalk'),
  });
  drawTitle();
}

const pickDuoTrack = () => trackScreen(menus, save, { heading: 'Two players' }, (trackId, mirror) => startRace({ trackId, mirror, duo: true }), showTitle);

/** Lets twelve rivals race a track by themselves behind the menus, starting `warm` seconds in. */
function runPack(pattern, warm) {
  const course = buildCourse(pattern);
  game.race = createRace({ course, racers: pickField(save.last.racer, 11), speedClass: SPEED_CLASSES[1], you: -1, seed: 11, laps: 99 });
  openRace(stage, game.race);
  for (let i = 0; i < 60 * warm; i++) { stepRace(game.race); game.race.events.length = 0; }
  sound.playTune(pattern.cloth);
  applyOptions();
  return course;
}

/** The drawing paper on the left, the road you drew on the right with the pack already on it. */
function showDrawing(spec) {
  Object.assign(game, { mode: 'draw', cup: null, huds: [], paused: false });
  $('hud').hidden = true;
  makeRoom(stage, { left: 0.5 });
  const start = (solo) => (own) => racerScreen(menus, save, () => startRace({ own, trackId: own.id, solo }), () => showDrawing());
  drawScreen(menus, save, { show: (track) => runPack(track, 9), race: start(false), trial: start(true), back: showTitle, spec });
}

function startCup(index) {
  const field = pickField(save.last.racer, Math.floor(Math.random() * 1e9));
  game.cup = { index, round: 0, field, points: field.map(() => 0) };
  startRace({ trackId: CUPS[index].tracks[0] });
}

/** Saves what one player's race earned, and says so. */
function keepRecords({ race, setup, trail }) {
  const you = race.karts[race.you];
  const news = [];
  if (race.solo) {
    const fresh = !setup.mirror && keepGhost(save, setup.trackId, you.finished, trail);
    return [fresh ? 'New best run. Your ghost now drives this line.' : `Best run ${clock(save.ghosts[setup.trackId]?.time)}.`];
  }
  const speed = SPEED_CLASSES[save.last.speed].id;
  const { newLap, newMedal, medal } = recordRace(save, { trackId: race.course.track.id, speed, place: you.finalPlace, bestLap: you.bestLap });
  if (newMedal) news.push(`New ${['', 'bronze', 'silver', 'gold'][medal]} medal.`);
  news.push(`${newLap ? 'New best lap' : 'Best lap'} ${clock(newLap ? you.bestLap : save.laps[`${race.course.track.id}/${speed}`])}.`);
  if (you.neatBends) news.push(`${you.neatBends} bends held over 80%.`);
  if (you.cuts && !setup.own) news.push(`${you.cuts} zip ${you.cuts === 1 ? 'cut' : 'cuts'} taken, ${Object.keys(save.zips).length} of ${TRACKS.length * 2} found.`);
  return news;
}

/** Two players keep a running score against each other instead of records. */
function settleDuel({ race, wins }) {
  const [one, two] = [race.karts[race.you], race.karts[race.mate]];
  wins[one.finished < two.finished ? 0 : 1]++;
  return [`${Math.abs(one.finished - two.finished).toFixed(2)} seconds apart.`, `Races won: ${one.racer.name} ${wins[0]}, ${two.racer.name} ${wins[1]}.`];
}

/** Scores the race and shows the finishing order. */
function finishRace() {
  const { race, setup, cup } = game;
  const rows = finalStandings(race);
  const news = setup.duo ? settleDuel(game) : keepRecords(game);
  if (cup) rows.forEach((r, i) => { cup.points[r.kart.id] += POINTS[i]; });
  const lastRound = !cup || cup.round === 2;
  $('hud').hidden = true;
  makeRoom(stage);
  game.mode = 'results';
  resultsScreen(menus, { race, rows, news, points: cup?.points, last: lastRound && !setup.duo }, {
    next: () => {
      if (setup.duo) return pickDuoTrack();
      if (setup.own) return showDrawing();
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
  const table = cup.field.map((racer, i) => ({ racer, points: cup.points[i], you: i === 0 })).sort((a, b) => b.points - a.points);
  const place = table.findIndex((t) => t.you) + 1;
  const key = `${cup.index}/${SPEED_CLASSES[save.last.speed].id}`;
  save.cups[key] = Math.min(save.cups[key] ?? 9, place);
  save.keep();
  podiumScreen(menus, { cup: CUPS[cup.index], table }, showTitle);
}

/** Turns what just happened in the race into sound, sparks and a word on screen. */
function reactTo(event) {
  const { race, huds } = game;
  burstFor(stage, event);
  if (!huds.length) return;
  const hud = huds.find((h) => h.seat === event.kart.id);
  const mine = hud !== undefined;
  if (mine || event.type === 'go') sound.cue(event.type, event);
  if (event.type === 'snip' && huds.some((h) => h.seat === event.loser)) sound.cue('snip');
  huds.forEach((h) => narrate(h, event));
  if (mine && event.type === 'cut' && !game.setup.own && findZip(save, race.course.track.id, event.kart.roadId)) shout(hud, 'New zip cut found!', { tone: 'good', small: `${Object.keys(save.zips).length} of ${TRACKS.length * 2}`, aside: true });
  if (mine && event.type === 'lap') announce(`Lap ${event.lap + 1} of ${race.laps}`);
  if (mine && event.type === 'finish') announce(`Finished ${event.place}`);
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
  else if (kart.finished && race.time - kart.finished < 0.9) tracksideShot(eye, race, 'flag', dt);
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
    for (let i = 0; i < 90; i++) { advance(STEP); frameKart(watched()[0], 0, STEP); syncRace(stage, STEP, watched()); }
    drawRace(stage, 0, watched());
    document.documentElement.dataset.ready = 'yes';
  } else if (shot) stageShot(shot, { stage, menus, hudRoot: $('hud'), save });
  else {
    const link = unpackPattern(location.hash.replace('#p=', ''));
    if (link) showDrawing(link);
    else showTitle();
    requestAnimationFrame(frame);
  }
}
boot();
