import { ITEMS } from './fourteen-items.js';
import { lerp } from '../maths.js';

/** Draws an item by place: the leader gets beads and thimbles, the last kart gets the Steam Iron. */
export function drawItem(place, dice, field = 12) {
  const t = (place - 1) / Math.max(1, field - 1);
  const weight = ({ odds: [a, b, c] }) => (t < 0.5 ? lerp(a, b, t * 2) : lerp(b, c, t * 2 - 1));
  const table = Object.entries(ITEMS);
  let roll = dice() * table.reduce((n, [, it]) => n + weight(it), 0);
  for (const [id, it] of table) if ((roll -= weight(it)) <= 0) return id;
  return 'spool';
}
