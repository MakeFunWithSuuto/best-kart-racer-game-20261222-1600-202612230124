import { put } from './write-what-changed.js';
import { fieldSpread, secondsApart } from '../race/gaps-in-seconds.js';

/** Who is just ahead, who is just behind, and how tight the whole field is. Refreshed four times a second. */
export function showGaps(hud, you) {
  const { race, faces, el } = hud;
  put(hud, 'gaps', you.finished ? 'over the line' : `${Math.floor(race.time * 4)}/${you.place}`, () => {
    const near = [[race.order[you.place - 2], 'ahead'], [race.order[you.place], 'behind']];
    const row = ([k, where]) => (k ? `<span class="${where}"><img src="${faces[k.racer.index]}" alt="">${k.racer.name}<i>${race.time < 1 ? '' : `${Math.abs(secondsApart(you, k)).toFixed(1)} s`}</i></span>` : `<span class="${where}">${where === 'ahead' ? 'Nobody ahead' : 'Nobody behind'}</span>`);
    el.pack.innerHTML = `<b>${race.karts.length} karts ${race.time < 1 ? 'lined up' : `in ${fieldSpread(race).toFixed(1)} s`}</b>${near.map(row).join('')}`;
  });
}
