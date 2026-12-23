import { $, applyOptions, game, menus, save, stage } from './session.js';
import { runPack, startRace } from './start-a-race.js';
import { titleScreen } from '../menus/title-screen.js';
import { helpScreen } from '../menus/how-to-play-screen.js';
import { racerScreen } from '../menus/pick-racer-screen.js';
import { cupScreen, trackScreen } from '../menus/pick-track-or-cup-screen.js';
import { drawScreen } from '../draw-a-track/chalk-screen.js';
import { CUPS, trackById } from '../tracks/all-tracks-and-cups.js';
import { pickField } from '../racers/sixteen-racers.js';
import { makeRoom } from '../view/stage.js';

/** The title, and the way into each mode: cup, single race, two players, time trial, draw a track. */
export function showTitle() {
  Object.assign(game, { mode: 'title', cup: null, huds: [], wins: [0, 0], paused: false });
  $('hud').hidden = true;
  makeRoom(stage);
  runPack(trackById('mitten'), 14);
  drawTitle();
}

function drawTitle() {
  const flip = (name) => () => { save.options[name] = !save.options[name]; save.keep(); applyOptions(); drawTitle(); };
  titleScreen(menus, save, {
    cup: () => racerScreen(menus, save, () => cupScreen(menus, save, startCup, drawTitle), drawTitle),
    single: () => racerScreen(menus, save, () => trackScreen(menus, save, { heading: 'Single race' }, (trackId, mirror) => startRace({ trackId, mirror }), drawTitle), drawTitle),
    duo: () => racerScreen(menus, save, () => racerScreen(menus, save, pickDuoTrack, drawTitle, 'mate', 'Player two, pick yours'), drawTitle, 'racer', 'Player one, pick yours'),
    trial: () => racerScreen(menus, save, () => trackScreen(menus, save, { heading: 'Time trial', solo: true }, (trackId, mirror) => startRace({ trackId, mirror, solo: true }), drawTitle), drawTitle),
    draw: () => showDrawing(), help: () => helpScreen(menus, drawTitle), mouse: flip('mouse'), sound: flip('sound'), chalk: flip('chalk'),
  });
}

export const pickDuoTrack = () => trackScreen(menus, save, { heading: 'Two players' }, (trackId, mirror) => startRace({ trackId, mirror, duo: true }), showTitle);

/** The drawing paper on the left, the road you drew on the right with the pack already on it. */
export function showDrawing(spec) {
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
