import { put } from './write-what-changed.js';

/** Three lamps and a count. `lit` is how many are on, 'go' for the start, or null to clear them away. */
export function showLamps(hud, lit) {
  put(hud, 'lamps', lit, () => {
    hud.el.lamps.className = `lamps ${lit === 'go' ? 'go' : ''} ${lit === null ? 'gone' : ''}`;
    const discs = [1, 2, 3].map((n) => `<i class="${lit === 'go' || n <= lit ? 'on' : ''}"></i>`).join('');
    hud.el.lamps.innerHTML = lit === null ? '' : `<div>${discs}</div><strong>${lit === 'go' ? 'GO!' : 4 - lit}</strong>`;
    hud.el.item.style.visibility = lit === null || lit === 'go' ? '' : 'hidden';
  });
}
