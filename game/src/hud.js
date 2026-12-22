import { clock } from './maths.js';
import { SEAM_SPEED, sewnShare } from './seams.js';
import { TENSIONS, tensionOf } from './kart.js';
import { ITEMS, incomingThreat } from './items.js';
import { ITEM_ICONS } from './icons.js';

const PLACE_TAIL = ['st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th'];

/** Lap counter, place, running order, item, drift tension, seam speed, map and incoming warning. */
export function buildHud(root, race, portraits) {
  const you = race.karts[Math.max(0, race.you)];
  root.style.setProperty('--thread', you.racer.thread);
  root.innerHTML = `
    <div class="place" ${race.solo ? 'hidden' : ''}><b></b><i></i></div>
    <ol class="order" ${race.solo ? 'hidden' : ''}></ol>
    <div class="item patch"><span class="picture"></span><em></em></div>
    <div class="laps patch"><small>Lap</small><b></b><time></time><p class="split"></p></div>
    <div class="map">${mapOf(race)}</div>
    <div class="needle"><div class="speed"><b></b> km/h</div><div class="seam"></div><div class="share"></div></div>
    <div class="tension"><b>Drift boost</b>${TENSIONS.map((t) => `<span><i></i>${t.name}</span>`).join('')}</div>
    <div class="threat" hidden></div>
    <div class="shout" aria-hidden="true"></div>
    <div class="lamps" aria-hidden="true"></div>`;
  const $ = (q) => root.querySelector(q);
  const order = $('.order');
  order.innerHTML = race.solo ? '' : race.karts.map((k) => `<li style="--c:${k.racer.thread}"><img src="${portraits[k.racer.index]}" alt=""><span>${k.racer.name}</span></li>`).join('');
  return {
    root, race, rows: [...order.children], dots: [...root.querySelectorAll('.map .dot')], own: $('.map .own'), shoutUntil: 0, shown: {},
    el: { place: $('.place b'), tail: $('.place i'), item: $('.item'), picture: $('.picture'), itemName: $('.item em'), lap: $('.laps b'), time: $('.laps time'), split: $('.split'), speed: $('.speed b'), seam: $('.seam'), share: $('.share'), bars: [...root.querySelectorAll('.tension span')], tension: $('.tension'), threat: $('.threat'), shout: $('.shout'), lamps: $('.lamps') },
  };
}

const at = (x, z) => `${(-x).toFixed(1)} ${(-z).toFixed(1)}`;

/** The whole road from above, with both zip cuts dotted in. */
function mapOf(race) {
  const { main, cuts } = race.course;
  const xs = [...main.x].map((x) => -x);
  const zs = [...main.z].map((z) => -z);
  const pad = 22;
  const box = [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...zs) - Math.min(...zs) + pad * 2];
  const path = (r) => Array.from({ length: r.count }, (_, i) => at(r.x[i], r.z[i])).join('L');
  const nx = main.tz[0] * 13;
  const nz = main.tx[0] * 13;
  return `<svg viewBox="${box.join(' ')}"><path class="hem" d="M${path(main)}Z"/><path class="road" d="M${path(main)}Z"/>${cuts.map((c) => `<path class="zip" d="M${path(c)}"/>`).join('')}<path class="own" d=""/>
    <path class="flag" d="M${at(main.x[0] - nx, main.z[0] + nz)}L${at(main.x[0] + nx, main.z[0] - nz)}"/>
    ${race.karts.map((k) => `<circle class="dot" r="${k.id === race.you ? 12 : 8.5}" fill="${k.racer.thread}"/>`).join('')}</svg>`;
}

/** Writes to the page only what changed since the last frame. */
function put(hud, key, value, write) {
  if (hud.shown[key] === value) return;
  hud.shown[key] = value;
  write(value);
}

export function updateHud(hud) {
  const { race, el } = hud;
  const you = race.karts[Math.max(0, race.you)];
  put(hud, 'place', you.place, (p) => { el.place.textContent = p; el.tail.textContent = PLACE_TAIL[p - 1]; });
  put(hud, 'lap', Math.min(race.laps, you.lap + 1), (n) => { el.lap.innerHTML = `${n}<s>/${race.laps}</s>`; el.lap.parentElement.classList.toggle('last', n === race.laps); });
  put(hud, 'time', clock(Math.max(0, you.finished || race.time)), (t) => { el.time.textContent = t; });
  put(hud, 'speed', Math.round(Math.abs(you.speed) * 3.6), (s) => { el.speed.textContent = s; });
  put(hud, 'seam', you.stitches, (n) => {
    el.seam.className = `seam on${n}`;
    el.seam.textContent = n ? `${['', 'Single', 'Double', 'Triple'][n]} stitch  +${Math.round(SEAM_SPEED[n] * 3.6)} km/h` : 'Drift to sew. Ride your seam next lap.';
  });
  put(hud, 'share', Math.round(sewnShare(race.seams, you.id) * 100), (n) => { el.share.style.setProperty('--sewn', `${n}%`); el.share.textContent = `${n}% of the road sewn`; });
  put(hud, 'item', you.drawing > 0 ? `draw${Math.floor(you.drawing * 12)}` : `${you.item}:${you.uses}`, () => drawItemPatch(hud, you));
  put(hud, 'tension', you.drift.dir === 0 ? -1 : tensionOf(you), (n) => {
    el.tension.classList.toggle('winding', n >= 0);
    el.bars.forEach((b, i) => b.classList.toggle('full', n > i));
  });
  const threat = race.phase === 'racing' ? incomingThreat(race, you) : null;
  put(hud, 'threat', threat ? `${threat.type}${Math.ceil(threat.gap / 3)}${Math.sign(Math.round(threat.right / 2))}` : '', () => {
    el.threat.hidden = !threat;
    if (threat) {
      el.threat.innerHTML = `${ITEM_ICONS[threat.type]}<b>${ITEMS[threat.type].name}</b><span>${Math.max(1, Math.round(threat.gap))} m behind</span>`;
      el.threat.style.setProperty('--lean', Math.max(-1, Math.min(1, threat.right / 5)));
    }
  });
  race.order.forEach((k, i) => {
    const row = hud.rows[k.id];
    if (row) put(hud, `row${k.id}`, i, () => { row.style.setProperty('--row', i); row.classList.toggle('you', k.id === race.you); });
  });
  race.karts.forEach((k, i) => hud.dots[i].setAttribute('transform', `translate(${at(k.x, k.z)})`));
  drawOwnSeam(hud, you);
  if (hud.shoutUntil && race.time > hud.shoutUntil) { el.shout.className = 'shout'; hud.shoutUntil = 0; }
}

function drawItemPatch(hud, you) {
  const { item, picture, itemName } = hud.el;
  const ids = Object.keys(ITEMS);
  const rolling = you.drawing > 0;
  const id = rolling ? ids[Math.floor(you.drawing * 12) % ids.length] : you.item;
  item.classList.toggle('empty', !id);
  item.classList.toggle('rolling', rolling);
  picture.innerHTML = id ? ITEM_ICONS[id] : '';
  itemName.textContent = rolling ? 'Drawing...' : id ? `${ITEMS[id].name}${you.uses > 1 ? ` x${you.uses}` : ''}` : 'No item';
}

/** Your seam, traced on the map in your thread colour. Refreshed twice a second. */
function drawOwnSeam(hud, you) {
  const { race } = hud;
  if (Math.abs(race.time - (hud.seamAt ?? -9)) < 0.5) return;
  hud.seamAt = race.time;
  const { main } = race.course;
  const { stitches } = race.seams[0][you.id];
  let d = '';
  for (let i = 0, pen = false; i < main.count; i++) {
    if (stitches[i]) d += `${pen ? 'L' : 'M'}${at(main.x[i], main.z[i])}`;
    pen = stitches[i] > 0;
  }
  hud.own.setAttribute('d', d);
}

/** Big news fills the middle of the screen. Pass `aside` to keep small news out of the way of the road. */
export function shout(hud, text, { tone = 'plain', small = '', time = 1.5, aside = false } = {}) {
  hud.el.shout.innerHTML = `<b>${text}</b>${small ? `<span>${small}</span>` : ''}`;
  hud.el.shout.className = 'shout';
  void hud.el.shout.offsetWidth;
  hud.el.shout.className = `shout show ${tone} ${aside ? 'aside' : ''}`;
  hud.shoutUntil = hud.race.time + time;
}

/** Says in two words what just happened to you, or what you did to someone. */
export function narrate(hud, event) {
  const { race } = hud;
  const { type, kart } = event;
  const { name } = kart.racer;
  if (type === 'snip' && (kart.id === race.you || event.loser === race.you)) {
    if (race.time < (hud.quietUntil ?? 0)) return; // seams cross all the time, so mention it now and then
    hud.quietUntil = race.time + 7;
  }
  if (kart.id !== race.you) {
    if (type === 'snip' && event.loser === race.you) shout(hud, 'Seam cut!', { tone: 'bad', small: `${name} drifted across it`, aside: true });
    if (type === 'spin' && event.by === race.you) shout(hud, `${name} spins!`, { tone: 'good', small: `Your ${ITEMS[event.cause].name}` });
    return;
  }
  const says = {
    cut: () => shout(hud, 'Zip cut!', { tone: 'good', small: 'Boost through the shortcut', aside: true }),
    snip: () => shout(hud, 'Snip!', { small: `You cut ${race.karts[event.loser].racer.name}'s seam`, aside: true }),
    spin: () => shout(hud, 'Spun!', { tone: 'bad', small: `${ITEMS[event.cause].name}. One spin, then you are safe.` }),
    blocked: () => shout(hud, 'Blocked!', { tone: 'good', small: 'The thimble took it' }),
    ride: () => event.level > 1 && shout(hud, event.level === 3 ? 'Triple stitch!' : 'Double stitch!', { tone: 'stitch', small: 'Riding your own seam', aside: true }),
    lap: () => {
      showSplit(hud, event.took, Math.min(kart.bestLap, event.took));
      shout(hud, event.lap === race.laps - 1 ? 'Final lap!' : `Lap ${event.lap + 1}`, { small: 'Your seams are waiting', time: 2 });
    },
    finish: () => shout(hud, 'Finish!', { tone: 'stitch', small: `${event.place === 1 ? 'First' : `Place ${event.place}`} in ${clock(kart.finished)}`, time: 6 }),
  };
  says[type]?.();
}

export function showLamps(hud, lit) {
  put(hud, 'lamps', lit, () => {
    hud.el.lamps.className = `lamps ${lit === 'go' ? 'go' : ''} ${lit === null ? 'gone' : ''}`;
    const discs = [1, 2, 3].map((n) => `<i class="${lit === 'go' || n <= lit ? 'on' : ''}"></i>`).join('');
    hud.el.lamps.innerHTML = lit === null ? '' : `<div>${discs}</div><strong>${lit === 'go' ? 'GO!' : 4 - lit}</strong>`;
    hud.el.item.style.visibility = lit === null || lit === 'go' ? '' : 'hidden';
  });
}

function showSplit(hud, took, best) {
  hud.el.split.textContent = took <= best ? `${clock(took)} best lap` : `${clock(took)}  +${(took - best).toFixed(2)}`;
}
