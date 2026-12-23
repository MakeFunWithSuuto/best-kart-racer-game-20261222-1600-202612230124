import { clock, ordinal } from './maths.js';
import { RACERS, SPEED_CLASSES } from './racers.js';
import { CUPS, TRACKS, trackById } from './tracks.js';
import { ITEMS } from './items.js';
import { ITEM_ICONS } from './icons.js';
import { players } from './race.js';
import { medalCount } from './save.js';

const MEDALS = ['', 'bronze', 'silver', 'gold'];

/** Every screen outside a race. Each function draws one screen and calls back with the choice. */
export function createMenus(root, portraits, onClick) {
  const show = (cls, html, wire) => {
    root.className = cls;
    root.innerHTML = html;
    root.hidden = !html;
    root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { onClick(); wire[b.dataset.do]?.(b.dataset.with, b); }));
    root.querySelector('[data-first]')?.focus();
  };
  return { show, portraits, hide: () => show('', '', {}) };
}

export function titleScreen(menus, save, go) {
  menus.show('title', `
    <h1><span>Bobbin</span><span>Derby</span></h1>
    <p class="pitch">Every drift sews a seam in your colour. Ride it next lap and you fly.</p>
    <nav>
      <button data-do="cup" data-first><b>Race a cup</b><span>Three tracks, points, a trophy</span></button>
      <button data-do="single"><b>Single race</b><span>Any of ${TRACKS.length} tracks, or inside out</span></button>
      <button data-do="duo"><b>Two players</b><span>Side by side on one screen</span></button>
      <button data-do="trial"><b>Time trial</b><span>Alone against your ghost</span></button>
      <button data-do="draw"><b>Draw a track</b><span>Chalk a loop, then race it</span></button>
      <button data-do="help"><b>How to sew</b><span>Keys, items, zip cuts</span></button>
    </nav>
    <p class="kept">${medalCount(save)} of ${TRACKS.length * 3} medals. ${Object.keys(save.cups).length} of ${CUPS.length * 3} cups. ${Object.keys(save.zips).length} of ${TRACKS.length * 2} zip cuts found.</p>
    <p class="toggles"><button data-do="mouse">Mouse steering: ${save.options.mouse ? 'on' : 'off'}</button><button data-do="sound">Sound: ${save.options.sound ? 'on' : 'off'}</button><button data-do="chalk">Chalk line: ${save.options.chalk ? 'on' : 'off'}</button></p>`, go);
}

export function helpScreen(menus, back) {
  const keys = [['Arrow keys or W A S D', 'Drive and steer'], ['Hold Space or Shift in a bend', 'Drift. It sews your seam and winds the thread.'], ['Let go of the drift', 'The thread twangs: a boost, bigger the longer you held.'], ['E, X or Enter', 'Use your item'], ['C', 'Look behind'], ['P or Esc', 'Pause'], ['Mouse steering on', 'Point to steer, left button drifts, right button uses the item'], ['Two players', 'Left: W A S D, Space, E. Right: arrows, right Shift, Enter. Gamepads work too.']];
  menus.show('sheet help', `
    <header><h2>How to sew a fast lap</h2><div class="row"><button data-do="back" data-first>Back</button></div></header>
    <dl>${keys.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <ul class="rules">
      <li>Your own seam is worth up to 19 km/h. Sew the same line again on a later lap for a double, then a triple stitch.</li>
      <li>Drifting across a rival's seam cuts it. They can cut yours.</li>
      <li>Every bend has a name and a grade. Hold the chalk line, or your seam, right through it for up to 16 km/h.</li>
      <li>Each track hides two zip cuts, short ways through soft batting. They cost speed unless you boost, or have sewn them.</li>
      <li>One hit is one spin. Then nothing can touch you for two seconds.</li>
    </ul>
    <ul class="items">${Object.entries(ITEMS).map(([id, it]) => `<li>${ITEM_ICONS[id]}<b>${it.name}</b><span>${it.hint}</span></li>`).join('')}</ul>`, { back });
}

const bars = (n) => `<i class="bars">${'<u></u>'.repeat(n)}${'<s></s>'.repeat(5 - n)}</i>`;

/** `who` is 'racer', or 'mate' when the second player picks. `heading` says whose turn it is. */
export function racerScreen(menus, save, done, back, who = 'racer', heading = 'Pick your thread') {
  const taken = who === 'mate' ? save.last.racer : -1;
  menus.show('sheet racers', `
    <header><h2>${heading}</h2>
    <div class="row">${SPEED_CLASSES.map((s, i) => `<button data-do="speed" data-with="${i}" class="pill ${i === save.last.speed ? 'on' : ''}"><b>${s.name}:</b> ${s.note}</button>`).join('')}<button data-do="back">Back</button></div></header>
    <div class="grid sixteen">${RACERS.map((r, i) => `<button data-do="pick" data-with="${i}" style="--c:${r.thread}" ${i === taken ? 'disabled' : i === save.last[who] ? 'data-first' : ''}>
      <img src="${menus.portraits[i]}" alt=""><b>${r.name}</b>
      <span class="stats">Speed ${bars(r.speed)} Grip ${bars(r.grip)} Zip ${bars(r.zip)} Weight ${bars(r.weight)}</span><span>${r.line}</span></button>`).join('')}</div>`, {
    pick: (i) => { save.last[who] = +i; save.keep(); done(); },
    speed: (i, b) => { save.last.speed = +i; save.keep(); b.parentElement.querySelectorAll('button').forEach((o) => o.classList.toggle('on', o === b)); },
    back,
  });
}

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

const medalOf = (save, id, speed) => MEDALS[save.medals[`${id}/${speed}`] ?? 0];

export function trackScreen(menus, save, { heading, solo = false }, done, back) {
  const speed = SPEED_CLASSES[save.last.speed].id;
  const card = (id) => {
    const t = trackById(id);
    const best = solo ? save.ghosts[id]?.time : save.laps[`${id}/${speed}`];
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

/** The finishing order, with what the race earned you. */
export function resultsScreen(menus, { race, rows, news, points, last }, next) {
  const people = players(race).map((i) => race.karts[i]).sort((a, b) => a.finalPlace - b.finalPlace);
  const [you, other] = people;
  const line = other ? `${you.racer.name} beats ${other.racer.name}` : race.solo ? 'Run complete' : you.finalPlace === 1 ? 'You won by a thread!' : `You finished ${ordinal(you.finalPlace)}`;
  menus.show('results', `
    <h2>${line}</h2>
    <ol>${rows.map((r, i) => `<li class="${people.includes(r.kart) ? 'you' : ''}" style="--c:${r.kart.racer.thread}"><b>${i + 1}</b><img src="${menus.portraits[r.kart.racer.index]}" alt=""><span>${r.kart.racer.name}</span><time>${clock(r.time)}</time>${points ? `<em>${points[r.kart.id]} pts</em>` : ''}</li>`).join('')}</ol>
    <p class="news">${news.join(' ')}</p>
    <nav><button data-do="next" data-first class="main">${race.course.track.id.startsWith('own-') ? 'Draw again' : last ? 'Finish' : 'Next track'}</button><button data-do="again">Race again</button><button data-do="quit">Quit to title</button></nav>`, next);
}

export function podiumScreen(menus, { cup, table }, done) {
  menus.show('results podium', `
    <h2>${cup.name}</h2>
    <ol>${table.map((t, i) => `<li class="${t.you ? 'you' : ''}" style="--c:${t.racer.thread}"><b>${i + 1}</b><img src="${menus.portraits[t.racer.index]}" alt=""><span>${t.racer.name}</span><em>${t.points} pts</em></li>`).join('')}</ol>
    <nav><button data-do="done" data-first class="main">Back to title</button></nav>`, { done });
}

export function pauseScreen(menus, go) {
  menus.show('sheet pause', '<h2>Paused</h2><nav><button data-do="resume" data-first class="main">Keep racing</button><button data-do="again">Restart race</button><button data-do="quit">Quit to title</button></nav>', go);
}
