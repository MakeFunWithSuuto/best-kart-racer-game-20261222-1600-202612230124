import { SLOT, wrapSlot } from './road-geometry.js';
import { clamp, lerp, smooth } from '../maths.js';

/**
 * One thing moves on the roads of each cloth. `blocks` says what it covers at a given second:
 * strips across the road as { right, wide, up, live }, where only a live strip can hit you.
 */
export const ROAD_TRICKS = {
  button: { name: 'Runaway Button', hint: 'Rolls from hem to hem.', blocks: rollingButton },
  cushion: { name: 'Hopping Pincushion', hint: 'Drive under it while it is in the air.', blocks: hoppingCushion },
  shears: { name: 'Snapping Shears', hint: 'The blades close, but never on the middle.', blocks: snappingShears },
  pins: { name: 'Popping Pins', hint: 'Two lanes shut, then the third.', blocks: poppingPins },
};

const TRICK_OF = { gingham: 'button', velvet: 'button', corduroy: 'cushion', satin: 'cushion', denim: 'shears', tartan: 'shears', lace: 'pins', burlap: 'pins' };

const share = (time, period) => time / period - Math.floor(time / period);

function rollingButton(time, half) {
  return [{ right: Math.sin((time * Math.PI * 2) / 5.4) * (half - 2.2), wide: 1.9, up: 0, live: true }];
}

function hoppingCushion(time, half) {
  const HOP = 1.7;
  const beat = Math.floor(time / HOP);
  const stop = (n) => [-1, 0, 1, 0][((n % 4) + 4) % 4] * (half - 2.4);
  const air = clamp((share(time, HOP) - 0.3) / 0.7, 0, 1);
  const up = 21 * air * (1 - air);
  return [{ right: lerp(stop(beat), stop(beat + 1), air), wide: 2.1, up, live: up < 1.7 }];
}

function snappingShears(time, half) {
  const open = smooth(0, 0.3, share(time, 3.2)) - smooth(0.62, 0.72, share(time, 3.2));
  const tip = lerp(2.5, half + 0.5, open);
  return [-1, 1].map((side) => ({ right: side * (tip + 4), wide: 4, up: 0.5, live: true }));
}

function poppingPins(time, half) {
  const middle = share(time, 4.4) < 0.5;
  const rise = smooth(0.1, 0.22, share(time, 2.2)) - smooth(0.84, 0.94, share(time, 2.2)); // all down for a breath between
  return [-1, 0, 1].map((lane) => {
    const up = (lane === 0) === middle ? rise : 0;
    return { right: lane * half * 0.64, wide: 0.95, up: up * 3.6 - 3.6, live: up > 0.5 };
  });
}

/** Two on every lap, each on the straightest road it can find away from tins, elastic and zip cuts. */
export function placeTricks({ main, cuts, tins, elastic, track }) {
  const type = TRICK_OF[track.cloth];
  const busy = [0, ...tins.filter((t) => t.roadId === 0).map((t) => t.slot), ...elastic.map((e) => e.slot), ...cuts.flatMap((c) => [c.from, c.to])];
  const room = (s) => Math.min(...busy.map((b) => Math.min(wrapSlot(main, s - b), wrapSlot(main, b - s))));
  const turn = (s) => { let sum = 0; for (let k = -8; k <= 4; k++) sum += Math.abs(main.bend[wrapSlot(main, s + k)]); return sum / 13; };
  const best = (from, to) => {
    let pick = null;
    for (let s = Math.round(from * main.count); s < to * main.count; s++) {
      const cost = turn(s) * 40 + Math.max(0, 12 - room(s)) * 0.12;
      if (!pick || cost < pick.cost) pick = { slot: s, cost };
    }
    return pick.slot;
  };
  return [best(0.14, 0.48), best(0.54, 0.9)].map((slot, i) => ({ type, slot, late: i * 1.3 }));
}

/** What a trick covers at `time`, on a road `half` as wide either side of its middle. */
export const blocksOf = (trick, time, half) => ROAD_TRICKS[trick.type].blocks(time + trick.late, half);

/** The next trick up the road, and the metres to it. */
export function nextTrick(course, kart) {
  if (kart.roadId !== 0) return null;
  let near = null;
  for (const trick of course.tricks) {
    const gap = wrapSlot(course.main, trick.slot - Math.floor(kart.slot)) * SLOT;
    if (!near || gap < near.gap) near = { trick, gap };
  }
  return near;
}
