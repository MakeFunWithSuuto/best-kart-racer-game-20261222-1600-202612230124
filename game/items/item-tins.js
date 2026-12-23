import { drawItem } from './comeback-odds.js';
import { ITEMS } from './fourteen-items.js';
import { pointOn } from '../tracks/road-geometry.js';

/** Rows of button tins: five across the road, and one alone at the end of each zip cut. */
export function placeTins({ main, cuts, track }) {
  const tins = [];
  for (const f of track.tins) {
    const slot = Math.round(f * main.count);
    for (let k = -2; k <= 2; k++) tins.push(tinAt(main, 0, slot, k * (main.half - 1.6) * 0.48));
  }
  for (const cut of cuts) tins.push(tinAt(cut, cut.id, Math.round(cut.count * 0.62), 0));
  return tins;
}

function tinAt(road, roadId, slot, right) {
  const [x, y, z] = pointOn(road, slot, right);
  return { roadId, slot, right, x, y, z, back: 0 };
}

/** Tins a kart drives through give it a mystery notion, then sew themselves shut for 2.5 s. */
export function collectTins(race, dt) {
  for (const tin of race.course.tins) {
    tin.back = Math.max(0, tin.back - dt);
    if (tin.back > 0) continue;
    for (const k of race.karts) {
      if (k.roadId !== tin.roadId || Math.hypot(k.x - tin.x, k.z - tin.z) > 1.9) continue;
      tin.back = 2.5;
      race.tell('tin', k, { tin });
      if (!k.item && !k.drawing) k.drawing = 0.9;
      break;
    }
  }
  for (const k of race.karts) if (k.drawing) finishDrawing(race, k, dt);
}

function finishDrawing(race, k, dt) {
  k.drawing = Math.max(0, k.drawing - dt);
  if (k.drawing > 0) return;
  k.item = drawItem(k.place, race.dice, race.karts.length);
  k.drawnFrom = k.place;
  k.uses = ITEMS[k.item].uses;
  race.tell('drawn', k, { item: k.item });
}
