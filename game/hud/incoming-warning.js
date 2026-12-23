import { put } from './write-what-changed.js';
import { ITEMS } from '../items/fourteen-items.js';
import { ITEM_ICONS } from '../items/item-icons.js';
import { incomingThreat } from '../items/warn-before-the-hit.js';

/** Shows what is about to hit you, how far back it is, and which side it is on. */
export function showThreat(hud, you) {
  const { race, el } = hud;
  const threat = race.phase === 'racing' ? incomingThreat(race, you) : null;
  put(hud, 'threat', threat ? `${threat.type}${Math.ceil(threat.gap / 3)}${Math.sign(Math.round(threat.right / 2))}` : '', () => {
    el.threat.hidden = !threat;
    if (!threat) return;
    el.threat.innerHTML = `${ITEM_ICONS[threat.type]}<b>${ITEMS[threat.type].name}</b><span>${Math.max(1, Math.round(threat.gap))} m behind</span>`;
    el.threat.style.setProperty('--lean', Math.max(-1, Math.min(1, threat.right / 5)));
  });
}
