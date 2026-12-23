import { clock, ordinal } from './maths.js';
import { SEAM_SPEED } from './seams.js';
import { TENSIONS, tensionOf } from './kart.js';
import { ITEMS, incomingThreat } from './items.js';
import { ITEM_ICONS } from './icons.js';
import { fieldSpread, players, secondsApart } from './race.js';
import { nextBend } from './bends.js';
import { SLOT } from './course.js';
import { tallyLabel } from './tally.js';

/** One display for each player, side by side when there are two. */
export function buildHuds(box, race, portraits) {
  box.replaceChildren();
  box.hidden = false;
  const people = players(race);
  box.classList.toggle('duo', people.length > 1);
  return people.map((seat) => buildHud(box.appendChild(document.createElement('div')), race, portraits, seat));
}

/** Lap counter, place, running order with gaps, item, drift tension, what your driving just earned, map and incoming warning. */
function buildHud(root, race, portraits, seat) {
  root.className = 'seat';
  root.style.setProperty('--thread', race.karts[seat].racer.thread);
  root.innerHTML = `
    <div class="item patch"><span class="picture"></span><em></em></div>
    <div class="map">${mapOf(race, seat)}<b>${race.course.track.name}</b></div>
    <div class="tags" aria-hidden="true"></div>
    <div class="tension"><b>Drift boost</b>${TENSIONS.map((t) => `<span>${t.name} <i>+${Math.round(t.power * 3.6)}</i></span>`).join('')}</div>
    <div class="band">
      <div class="place"><b></b><i></i><u>${race.solo ? '' : `of ${race.karts.length}`}</u></div>
      <div class="laps"><b></b><time></time><p class="split"></p></div>
      <div class="pay"><small></small><b></b></div>
      <div class="pack"></div>
      <div class="speed"><b></b> km/h</div>
    </div>
    <div class="tally">${tallyLabel()}</div>
    <div class="threat" hidden></div>
    <div class="shout" aria-hidden="true"></div>
    <div class="lamps" aria-hidden="true"></div>`;
  const $ = (q) => root.querySelector(q);
  const tags = race.solo ? [] : race.karts.map((k) => {
    const tag = document.createElement('p');
    tag.style.setProperty('--c', k.racer.thread);
    $('.tags').append(tag);
    return tag;
  });
  return {
    root, race, seat, tags, faces: portraits, earned: null, dots: [...root.querySelectorAll('.map .dot')], own: $('.map .own'), shoutUntil: 0, shown: {},
    el: { place: $('.place b'), tail: $('.place i'), item: $('.item'), picture: $('.picture'), itemName: $('.item em'), lap: $('.laps b'), time: $('.laps time'), split: $('.split'), speed: $('.speed b'), pack: $('.pack'), pay: $('.pay'), payWhy: $('.pay small'), payWhat: $('.pay b'), bars: [...root.querySelectorAll('.tension span')], tension: $('.tension'), threat: $('.threat'), shout: $('.shout'), lamps: $('.lamps') },
  };
}

const at = (x, z) => `${(-x).toFixed(1)} ${(-z).toFixed(1)}`;

/** The whole road from above, with both zip cuts dotted in. */
function mapOf(race, seat) {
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
    ${race.karts.map((k) => `<circle class="dot" r="${k.id === seat ? 12 : 8.5}" fill="${k.racer.thread}"/>`).join('')}</svg>`;
}

/** Writes to the page only what changed since the last frame. */
function put(hud, key, value, write) {
  if (hud.shown[key] === value) return;
  hud.shown[key] = value;
  write(value);
}

export function updateHud(hud) {
  const { race, el } = hud;
  const you = race.karts[hud.seat];
  put(hud, 'place', you.place, (p) => { el.place.textContent = p; el.tail.textContent = ordinal(p).slice(-2); });
  put(hud, 'lap', Math.min(race.laps, you.lap + 1), (n) => { el.lap.innerHTML = `Lap ${n}<s>/${race.laps}</s>`; el.lap.parentElement.classList.toggle('last', n === race.laps); });
  put(hud, 'time', clock(Math.max(0, you.finished || race.time)), (t) => { el.time.textContent = t; });
  put(hud, 'speed', Math.round(Math.abs(you.speed) * 3.6), (s) => { el.speed.textContent = s; });
  const pay = payingNow(hud, you);
  put(hud, 'pay', pay.join('|'), () => { [el.pay.className, el.payWhy.textContent, el.payWhat.textContent] = [`pay ${pay[0]} ${pay[2].length > 11 ? 'long' : ''}`, pay[1], pay[2]]; });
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
  if (!race.solo) showGaps(hud, you);
  race.karts.forEach((k, i) => hud.dots[i].setAttribute('transform', `translate(${at(k.x, k.z)})`));
  drawOwnSeam(hud, you);
  if (hud.shoutUntil && race.time > hud.shoutUntil) { el.shout.className = 'shout'; hud.shoutUntil = 0; }
}

/** The one line that says what your driving is worth right now: [tone, why, what]. */
function payingNow(hud, you) {
  const { race, earned } = hud;
  const speed = (n) => `+${Math.round(n * 3.6)} km/h`;
  if (race.phase === 'lights') return ['neat', 'Launch on the second light', '+25 km/h'];
  if (earned && race.time < earned.until) return earned.words;
  if (you.roadId !== 0) {
    const cut = race.course.roads[you.roadId];
    return ['good', 'Zip cut: boost through it', `${Math.round(cut.span - cut.count * SLOT)} m shorter`];
  }
  if (you.magnet > 0) return ['good', 'Pin Magnet', `Hauled in ${speed(6)}`];
  if (you.stitches > 0) return ['seam', `Riding your ${['', 'single', 'double', 'triple'][you.stitches]} seam`, speed(SEAM_SPEED[you.stitches])];
  if (you.drift.dir !== 0) return ['sewing', 'Sewing your seam for next lap', speed(SEAM_SPEED[1])];
  if (you.draft > 0.7) return ['good', 'Tucked in the slipstream', speed(1.8)];
  const ahead = nextBend(race, you);
  if (ahead && ahead.gap < 90) return ['plain', `Hold the chalk line in ${Math.ceil(ahead.gap / 10) * 10} m`, ahead.bend.name];
  return ['plain', 'Drift to sew a seam', 'Ride it next lap'];
}

/** The winning margin, or the gap to the winner. */
function finishWords(hud, kart, place) {
  const { race } = hud;
  if (race.solo) return;
  const chaser = race.order.find((k) => k !== kart && !k.finished);
  const first = race.karts.find((k) => k.finalPlace === 1);
  if (place === 1) earn(hud, 'neat', 'You cross the line first', chaser ? `Won by ${secondsApart(chaser, kart).toFixed(1)} s` : 'You win');
  else earn(hud, 'plain', `${first.racer.name} won it`, `${(kart.finished - first.finished).toFixed(1)} s off the win`);
  hud.earned.until += 9;
}

function earn(hud, tone, why, what) {
  hud.earned = { words: [tone, why, what], until: hud.race.time + 2.2 };
}

/** Who is just ahead, who is just behind, and how tight the whole field is. Refreshed four times a second. */
function showGaps(hud, you) {
  const { race, faces, el } = hud;
  put(hud, 'gaps', you.finished ? 'over the line' : `${Math.floor(race.time * 4)}/${you.place}`, () => {
    const near = [[race.order[you.place - 2], 'ahead'], [race.order[you.place], 'behind']];
    const row = ([k, where]) => (k ? `<span class="${where}"><img src="${faces[k.racer.index]}" alt="">${k.racer.name}<i>${race.time < 1 ? '' : `${Math.abs(secondsApart(you, k)).toFixed(1)} s`}</i></span>` : `<span class="${where}">${where === 'ahead' ? 'Nobody ahead' : 'Nobody behind'}</span>`);
    el.pack.innerHTML = `<b>${race.karts.length} karts ${race.time < 1 ? 'lined up' : `in ${fieldSpread(race).toFixed(1)} s`}</b>${near.map(row).join('')}`;
  });
}

/** Pins a place and a name over every rival close enough to matter. `lens` is the camera the race is seen through. */
export function pinTags(hud, lens) {
  const { race, tags } = hud;
  const you = race.karts[hud.seat];
  const { clientWidth: wide, clientHeight: tall } = hud.root;
  const spot = lens.position.clone();
  race.karts.forEach((k, i) => {
    const tag = tags[i];
    if (!tag) return;
    const far = Math.hypot(k.x - lens.position.x, k.z - lens.position.z);
    spot.set(k.x, k.y + 3.9, k.z).project(lens);
    const seen = k !== you && far > 6 && far < 62 && spot.z < 1 && Math.abs(spot.x) < 0.96 && !(spot.x > 0.46 && spot.y > 0.24) && race.time > 0 && !race.karts.some((o) => o !== k && o !== you && o.place < k.place && Math.abs(o.metres - k.metres) < 5 && Math.abs(o.right - k.right) < 2.4);
    tag.hidden = !seen;
    if (!seen) return;
    put(hud, `tag${i}`, k.place, () => { tag.innerHTML = `<b>${k.place}</b>${k.racer.name}`; });
    tag.style.transform = `translate(-50%, -100%) translate(${((spot.x + 1) / 2) * wide}px, ${((1 - spot.y) / 2) * tall}px) scale(${Math.max(0.62, Math.min(1, 17 / far))})`;
  });
}

function drawItemPatch(hud, you) {
  const { item, picture, itemName } = hud.el;
  const ids = Object.keys(ITEMS);
  const rolling = you.drawing > 0;
  const id = rolling ? ids[Math.floor(you.drawing * 12) % ids.length] : you.item;
  item.classList.toggle('empty', !id);
  item.classList.toggle('rolling', rolling);
  picture.innerHTML = id ? ITEM_ICONS[id] : '';
  item.classList.toggle('comeback', !rolling && Boolean(id) && you.drawnFrom >= 8);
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
  if (type === 'snip' && (kart.id === hud.seat || event.loser === hud.seat)) {
    if (race.time < (hud.quietUntil ?? 0)) return; // seams cross all the time, so mention it now and then
    hud.quietUntil = race.time + 7;
  }
  if (kart.id !== hud.seat) {
    if (type === 'snip' && event.loser === hud.seat) shout(hud, 'Seam cut!', { tone: 'bad', small: `${name} drifted across it`, aside: true });
    if (type === 'spin' && event.by === hud.seat) shout(hud, `${name} spins!`, { tone: 'good', small: `Your ${ITEMS[event.cause].name}` });
    return;
  }
  const says = {
    cut: () => shout(hud, 'Zip cut!', { tone: 'good', small: 'Boost through the shortcut', aside: true }),
    neat: () => earn(hud, 'neat', `${event.name}, line held ${Math.round(event.share * 100)}%`, `+${event.gain} km/h`),
    unzip: () => earn(hud, event.saved > 0 ? 'good' : 'plain', 'Zip cut', event.saved > 0 ? `${event.saved.toFixed(1)} s saved` : `${(-event.saved).toFixed(1)} s lost. Boost through it`),
    climb: () => shout(hud, `Up ${event.from - event.to} places!`, { tone: 'good', small: `${ordinal(event.from)} to ${ordinal(event.to)} in ten seconds`, aside: true }),
    dropped: () => shout(hud, 'Item lost!', { tone: 'bad', small: `${race.karts[event.by].racer.name} threw mothballs`, aside: true }),
    snip: () => shout(hud, 'Snip!', { small: `You cut ${race.karts[event.loser].racer.name}'s seam`, aside: true }),
    spin: () => shout(hud, 'Spun!', { tone: 'bad', small: `${ITEMS[event.cause].name}. One spin, then you are safe.` }),
    blocked: () => shout(hud, 'Blocked!', { tone: 'good', small: 'The thimble took it' }),
    ride: () => event.level > 1 && shout(hud, event.level === 3 ? 'Triple stitch!' : 'Double stitch!', { tone: 'stitch', small: 'Riding your own seam', aside: true }),
    lap: () => {
      showSplit(hud, event.took, Math.min(kart.bestLap, event.took));
      shout(hud, event.lap === race.laps - 1 ? 'Final lap!' : `Lap ${event.lap + 1}`, { small: 'Your seams are waiting', time: 2 });
    },
    finish: () => finishWords(hud, kart, event.place) ?? shout(hud, 'Finish!', { tone: 'stitch', small: `${event.place === 1 ? 'First' : `Place ${event.place}`} in ${clock(kart.finished)}`, time: 6, aside: true }),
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
