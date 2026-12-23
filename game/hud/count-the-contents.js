import { CUPS, TRACKS } from '../tracks/all-tracks-and-cups.js';
import { RACERS } from '../racers/sixteen-racers.js';
import { ITEMS } from '../items/fourteen-items.js';

const total = (list) => list.reduce((n, x) => n + x, 0);

/** What is in the box, counted from the game's own tables so the label can never be out of date. */
const TALLY = [
  [TRACKS.length, 'tracks + your own'],
  [total(TRACKS.map((t) => t.bends.length)), 'named bends'],
  [total(TRACKS.map((t) => t.cuts.length + (t.zips?.length ?? 0))), 'zip cuts'],
  [RACERS.length, 'racers'],
  [Object.keys(ITEMS).length, 'items'],
  [CUPS.length, 'cups'],
  ['1 or 2', 'players'],
];

export const tallyLabel = () => TALLY.map(([n, what]) => `<span><b>${n}</b> ${what}</span>`).join('');
