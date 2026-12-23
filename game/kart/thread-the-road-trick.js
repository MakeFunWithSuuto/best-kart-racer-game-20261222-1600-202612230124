import { hitKart } from '../items/one-hit-one-spin.js';
import { giveBoost } from './drift-boost.js';
import { blocksOf } from '../tracks/road-tricks.js';
import { SLOT, wrapSlot } from '../tracks/road-geometry.js';

const DEEP = 1.3; // metres of road a trick covers, either side of its slot
const KART = 0.9; // half a kart
const SHAVE = 1.3; // miss by less than this and it pays

/** Something moves on the road. Touch it and you spin once. Shave past it and the draught flings you on. */
export function threadTheTrick(race, kart) {
  if (kart.roadId !== 0) { kart.threading = null; return; }
  const { main, tricks } = race.course;
  for (const trick of tricks) {
    const from = wrapSlot(main, Math.floor(kart.slot) - trick.slot + 4) - 4 + (kart.slot % 1);
    if (Math.abs(from * SLOT) < DEEP) return pass(race, kart, trick, main.half);
  }
  if (kart.threading) leave(race, kart);
}

function pass(race, kart, trick, half) {
  kart.threading ??= { trick, miss: Infinity };
  for (const block of blocksOf(trick, race.time, half)) {
    if (!block.live) continue;
    const miss = Math.abs(kart.right - block.right) - block.wide - KART;
    if (miss < 0) hitKart(race, kart, trick.type);
    kart.threading.miss = Math.min(kart.threading.miss, miss);
  }
}

function leave(race, kart) {
  const { trick, miss } = kart.threading;
  kart.threading = null;
  if (miss < 0 || miss > SHAVE || kart.spin > 0) return;
  giveBoost(race, kart, 0.7, 6.2, 1);
  race.tell('thread', kart, { trick });
}
