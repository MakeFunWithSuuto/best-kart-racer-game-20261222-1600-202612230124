import { put } from './write-what-changed.js';
import { drawOwnSeam, mapOf, moveDots } from './track-map.js';
import { drawItemPatch } from './item-patch.js';
import { payingNow } from './what-your-driving-earns.js';
import { showGaps } from './gaps-to-rivals.js';
import { showGhostGap } from './gap-to-the-ghost.js';
import { showThreat } from './incoming-warning.js';
import { TENSIONS, tensionOf } from '../kart/drift-boost.js';
import { players } from '../race/one-or-two-players.js';
import { clock, ordinal } from '../maths.js';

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
    <div class="where">
      <div class="place"><b></b><i></i><u>${race.ghost ? '/2' : race.solo ? '' : `/${race.karts.length}`}</u></div>
      <div class="laps"><b></b><time></time><p class="split"></p></div>
    </div>
    <div class="pay"><small></small><b></b></div>
    <div class="pace">
      <div class="pack"></div>
      <div class="speed"><b></b> km/h</div>
    </div>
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

/** Brings one player's display up to date with the race. */
export function updateHud(hud) {
  const { race, el } = hud;
  const you = race.karts[hud.seat];
  put(hud, 'place', hud.place ?? you.place, (p) => { el.place.textContent = p; el.tail.textContent = ordinal(p).slice(-2); });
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
  showThreat(hud, you);
  if (race.solo) showGhostGap(hud, you);
  else showGaps(hud, you);
  moveDots(hud);
  drawOwnSeam(hud, you);
  if (hud.shoutUntil && race.time > hud.shoutUntil) { el.shout.className = 'shout'; hud.shoutUntil = 0; }
}
