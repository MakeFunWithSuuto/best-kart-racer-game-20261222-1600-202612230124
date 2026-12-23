import { listenForDriver } from './keys-mouse-gamepad.js';
import { openSave } from './medals-and-best-laps.js';
import { createSound } from './sound-and-music.js';
import { createMenus } from '../menus/menu-shell.js';
import { createStage } from '../view/stage.js';

export const $ = (id) => document.getElementById(id);

export const save = openSave();
export const stage = createStage($('world'));
export const driver = listenForDriver($('world'));
export const sound = createSound();
export const menus = createMenus($('menu'), [], () => { sound.wake(); sound.cue('click'); });

/** What is being played. `huds` has one display for each player, and `wins` the races each has won since two players sat down. */
export const game = { mode: 'title', race: null, huds: [], cup: null, wins: [0, 0], paused: false, fly: 0, after: 0, left: 0, trail: [], setup: null };

export function applyOptions() {
  driver.mouse.on = save.options.mouse;
  sound.mute(!save.options.sound);
  const chalk = stage.set?.road.getObjectByName('chalk');
  if (chalk) chalk.visible = save.options.chalk;
}

/** Tells a screen reader what just happened. */
export const announce = (text) => { $('announcer').textContent = text; };
