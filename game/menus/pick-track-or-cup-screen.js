import { CUPS, trackById } from '../tracks/all-tracks-and-cups.js';
import { bestRun } from '../app/medals-and-best-laps.js';
import { SPEED_CLASSES } from '../racers/speed-and-grip.js';
import { clock, ordinal } from '../maths.js';

const MEDALS = ['', 'bronze', 'silver', 'gold'];
const medalOf = (save, id, speed) => MEDALS[save.medals[`${id}/${speed}`] ?? 0];

/** A track drawn small enough for a card. */
function thumb(track) {
  const pts = track.pts.map(([x, z]) => [-x, -z]);
  const xs = pts.map((p) => p[0]);
  const zs = pts.map((p) => p[1]);
  const box = [Math.min(...xs) - 26, Math.min(...zs) - 26, Math.max(...xs) - Math.min(...xs) + 52, Math.max(...zs) - Math.min(...zs) + 52];
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = pts.map((p, i) => `Q${p.join(' ')} ${mid(p, pts[(i + 1) % n]).join(' ')}`).join('');
  const zips = track.cuts.map((c) => `<path class="zip" d="M${[c.from, ...c.via, c.to].map(([x, z]) => `${-x} ${-z}`).join('L')}"/>`).join('');
  return `<svg viewBox="${box.join(' ')}"><path class="hem" d="M${mid(pts[n - 1], pts[0]).join(' ')}${d}Z"/><path class="road" d="M${mid(pts[n - 1], pts[0]).join(' ')}${d}Z"/>${zips}</svg>`;
}

export function trackScreen(menus, save, { heading, solo = false }, done, back) {
  const speed = SPEED_CLASSES[save.last.speed].id;
  const card = (id) => {
    const t = trackById(id);
    const best = solo ? bestRun(save, id, save.last.speed)?.time :save.laps[`${id}/${speed}`];
    return `<button data-do="pick" data-with="${id}" class="track ${t.cloth}" title="${t.note}">${thumb(t)}<b>${t.name}</b><small class="${medalOf(save, id, speed)}">${best ? `Best ${solo ? 'run' : 'lap'} ${clock(best)}` : 'Not raced yet'}</small></button>`;
  };
  menus.show('sheet tracks', `
    <header><h2>${heading}: pick a track</h2>
    <div class="row"><button data-do="flip" class="pill"><b>Inside out:</b> mirror them all</button><button data-do="back">Back</button></div></header>
    <div class="grid twentyfour">${CUPS.flatMap((c) => c.tracks).map(card).join('')}</div>`, {
    pick: (id) => done(id, menus.flipped),
    flip: (_, b) => { menus.flipped = !menus.flipped; b.classList.toggle('on', menus.flipped); },
    back,
  });
  menus.flipped = false;
}

export function cupScreen(menus, save, done, back) {
  const speed = SPEED_CLASSES[save.last.speed].id;
  menus.show('sheet cups', `
    <h2>Pick a cup</h2>
    <div class="grid four">${CUPS.map((c, i) => `<button data-do="pick" data-with="${i}" ${i ? '' : 'data-first'}><b>${c.name}</b>${c.tracks.map((id) => `<span class="track ${trackById(id).cloth}">${thumb(trackById(id))}${trackById(id).name}</span>`).join('')}<small>${save.cups[`${i}/${speed}`] ? `Best finish: ${ordinal(save.cups[`${i}/${speed}`])}` : 'Not won yet'}</small></button>`).join('')}</div>
    <button data-do="back">Back</button>`, { pick: (i) => done(+i), back });
}
