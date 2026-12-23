import { ITEMS } from '../items/fourteen-items.js';
import { ITEM_ICONS } from '../items/item-icons.js';
import { ROAD_TRICKS } from '../tracks/road-tricks.js';

const KEYS = [
  ['Arrow keys or W A S D', 'Drive and steer'],
  ['Hold Space or Shift in a bend', 'Drift. It sews your seam and winds the thread.'],
  ['Let go of the drift', 'The thread twangs: a boost, bigger the longer you held.'],
  ['E, X or Enter', 'Use your item'],
  ['C', 'Look behind'],
  ['P or Esc', 'Pause'],
  ['Mouse steering on', 'Point to steer, left button drifts, right button uses the item'],
  ['Two players', 'Left: W A S D, Space, E. Right: arrows, right Shift, Enter. Gamepads work too.'],
];

export function helpScreen(menus, back) {
  menus.show('sheet help', `
    <header><h2>How to sew a fast lap</h2><div class="row"><button data-do="back" data-first>Back</button></div></header>
    <dl>${KEYS.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <ul class="rules">
      <li>Your own seam is worth up to 19 km/h. Sew the same line again on a later lap for a double, then a triple stitch.</li>
      <li>Drifting across a rival's seam cuts it. They can cut yours.</li>
      <li>Every bend has a name and a grade. Hold the chalk line, or your seam, right through it for up to 16 km/h.</li>
      <li>Each track hides two zip cuts, short ways through soft batting. They cost speed unless you boost, or have sewn them.</li>
      <li>Striped mats mark where something moves on the road. ${Object.values(ROAD_TRICKS).map((t) => `${t.name}: ${t.hint}`).join(' ')} Shave past one for 22 km/h.</li>
      <li>One hit is one spin. Then nothing can touch you for two seconds.</li>
    </ul>
    <ul class="items">${Object.entries(ITEMS).map(([id, it]) => `<li>${ITEM_ICONS[id]}<b>${it.name}</b><span>${it.hint}</span></li>`).join('')}</ul>`, { back });
}
