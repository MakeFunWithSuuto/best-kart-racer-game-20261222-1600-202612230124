import { CLOTH_NAMES, packPattern, sewPattern, traceLoop } from './loop-to-track.js';
import { findBends } from '../tracks/named-bends.js';
import { ROAD_TRICKS } from '../tracks/road-tricks.js';

const PAPER = [480, 400]; // the drawing area, in its own units
const MARGIN = 38;
const KEPT = 8; // patterns remembered

/**
 * Draw a loop with the chalk and it becomes a track. `show(track)` races it live beside the paper,
 * `race(track)` and `trial(track)` put you in it. Pass `spec` to open a pattern that was drawn before.
 */
export function drawScreen(menus, save, { show, race, trial, back, spec }) {
  const now = { spec: null, track: null };
  const latest = spec ?? save.patterns[0] ?? null;
  menus.show('draw', `
    <section>
      <h2>Draw a track</h2>
      <p class="pitch">Chalk one loop. We sew the road, hide its zip cuts and send rivals. The cloth picks what moves on it.</p>
      <svg class="paper" viewBox="0 0 ${PAPER.join(' ')}" role="img" aria-label="Cloth to draw on"><g></g><path class="chalk" d=""/></svg>
      <p class="facts" role="status">Hold the button down and draw a loop.</p>
      <div class="cloths">${CLOTH_NAMES.map((c) => `<button data-do="cloth" data-with="${c}" class="swatch ${c}" aria-label="${c}" title="${c}"></button>`).join('')}</div>
      <nav><button data-do="race" class="main" disabled>Race it</button><button data-do="trial" disabled>Time trial</button><button data-do="link" disabled>Copy link</button><button data-do="back">Back</button></nav>
    </section>`, {
    race: () => now.track && race(now.track),
    trial: () => now.track && trial(now.track),
    cloth: (cloth) => { now.cloth = cloth; if (now.spec) settle({ ...now.spec, cloth }); else markCloth(); },
    link: async (_, button) => {
      const url = `${location.origin}${location.pathname}#p=${packPattern(now.spec)}`;
      history.replaceState(null, '', url);
      try { await navigator.clipboard.writeText(url); button.textContent = 'Link copied'; } catch { button.textContent = 'Link is in the address bar'; }
    },
    back: () => { history.replaceState(null, '', location.pathname + location.search); back(); },
  });
  const $ = (q) => document.querySelector(`#menu ${q}`);
  const [paper, chalk, picture, facts] = ['.paper', '.chalk', '.paper g', '.facts'].map($);
  now.cloth = latest?.cloth ?? 'gingham';

  const markCloth = () => { paper.setAttribute('class', `paper ${now.cloth}`); document.querySelectorAll('#menu .swatch').forEach((b) => b.classList.toggle('on', b.dataset.with === now.cloth)); };
  const say = (text, bad = false) => { facts.textContent = text; facts.classList.toggle('bad', bad); };
  const place = ([x, y], size) => [MARGIN + (PAPER[0] - MARGIN * 2 - size[0]) / 2 + x, MARGIN + (PAPER[1] - MARGIN * 2 - size[1]) / 2 + y];

  function refuse({ fault, at }) {
    now.track = now.spec = null;
    say(fault, true);
    picture.innerHTML = at ? `<circle class="fault" cx="${at[0]}" cy="${at[1]}" r="17"/>` : '';
    document.querySelectorAll('#menu nav [data-do]:not([data-do="back"])').forEach((b) => { b.disabled = true; });
  }

  /** Sews the outline, shows the finished road on the paper and starts the pack on it. */
  function settle(next) {
    const sewn = sewPattern(next);
    const scale = Math.min((PAPER[0] - MARGIN * 2) / Math.max(...next.outline.map((p) => p[0])), (PAPER[1] - MARGIN * 2) / Math.max(...next.outline.map((p) => p[1])));
    if (sewn.fault) return refuse({ fault: sewn.fault, at: place(sewn.at.map((v) => v * scale), [0, 1].map((k) => Math.max(...next.outline.map((p) => p[k])) * scale)) });
    Object.assign(now, { spec: next, track: sewn.track, cloth: next.cloth });
    chalk.setAttribute('d', '');
    markCloth();
    const code = packPattern(next);
    save.patterns = [next, ...save.patterns.filter((p) => packPattern(p) !== code)].slice(0, KEPT);
    save.keep();
    const course = show(sewn.track);
    picture.innerHTML = roadPicture(course);
    const bends = findBends(course.main).length;
    const zips = course.cuts.length;
    say(`${(Math.round(course.length / 10) * 10).toLocaleString('en')} metres, ${bends || 'no'} ${bends === 1 ? 'bend' : 'bends'}, ${zips || 'no'} zip ${zips === 1 ? 'cut' : 'cuts'}, ${ROAD_TRICKS[course.tricks[0].type].name}.`);
    document.querySelectorAll('#menu nav [data-do]').forEach((b) => { b.disabled = false; });
    return true;
  }

  /** The course as the map shows it, fitted to the paper. */
  function roadPicture({ main, cuts, tricks }) {
    const xs = [...main.x].map((x) => -x);
    const ys = [...main.z].map((z) => -z);
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const [wide, tall] = [Math.max(...xs) - left, Math.max(...ys) - top];
    const scale = Math.min((PAPER[0] - MARGIN * 2) / wide, (PAPER[1] - MARGIN * 2) / tall);
    const dot = (x, z) => place([(-x - left) * scale, (-z - top) * scale], [wide * scale, tall * scale]).map((v) => v.toFixed(1)).join(' ');
    const line = (r) => Array.from({ length: r.count }, (_, i) => dot(r.x[i], r.z[i])).join('L');
    const [nx, nz] = [main.tz[0] * 12, main.tx[0] * 12];
    return `<path class="hem" d="M${line(main)}Z"/><path class="road" d="M${line(main)}Z"/>${cuts.map((c) => `<path class="zip" d="M${line(c)}"/>`).join('')}
      <path class="flag" d="M${dot(main.x[0] - nx, main.z[0] + nz)}L${dot(main.x[0] + nx, main.z[0] - nz)}"/>${tricks.map(({ slot }) => `<circle class="trick" r="9" transform="translate(${dot(main.x[slot], main.z[slot])})"/>`).join('')}`;
  }

  let stroke = null;
  const spot = (e) => { const box = paper.getBoundingClientRect(); return [((e.clientX - box.left) / box.width) * PAPER[0], ((e.clientY - box.top) / box.height) * PAPER[1]]; };
  paper.addEventListener('pointerdown', (e) => {
    paper.setPointerCapture(e.pointerId);
    stroke = [spot(e)];
    picture.classList.add('old');
    say('Bring the chalk back to where you started.');
  });
  paper.addEventListener('pointermove', (e) => {
    if (!stroke) return;
    const at = spot(e);
    if (Math.hypot(at[0] - stroke.at(-1)[0], at[1] - stroke.at(-1)[1]) < 4) return;
    stroke.push(at);
    chalk.setAttribute('d', `M${stroke.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`);
  });
  const lift = () => {
    if (!stroke) return;
    const loop = traceLoop(stroke);
    stroke = null;
    picture.classList.remove('old');
    if (loop.fault) refuse(loop);
    else settle({ outline: loop.outline, cloth: now.cloth });
  };
  paper.addEventListener('pointerup', lift);
  paper.addEventListener('pointercancel', lift);

  markCloth();
  if (latest) settle(latest);
}
