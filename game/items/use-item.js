import { launch } from './flying-items.js';
import { giveBoost } from '../kart/drift-boost.js';
import { ripAhead, sewSeam } from '../kart/seam-stitches.js';
import { wrapSlot } from '../tracks/road-geometry.js';

export function useItem(race, kart) {
  if (!kart.item || kart.spin > 0) return;
  const id = kart.item;
  if (--kart.uses <= 0) kart.item = null;
  race.tell('use', kart, { item: id });
  USE[id](race, kart);
}

/** What each of the fourteen items does the moment it is used. */
const USE = {
  spool: (race, k) => giveBoost(race, k, 1.5, 9),
  triple: (race, k) => giveBoost(race, k, 1.2, 8.5),
  thimble: (race, k) => { k.shield = 9; },
  gold: (race, k) => { k.gold = 6; },
  iron: (race, k) => { k.iron = 5.5; k.spin = 0; },
  ripper: (race, k) => { k.ripped = ripAhead(race.seams, race.course, k.id, k.roadId, k.slot, 120); },
  patch: (race, k) => {
    const { main } = race.course;
    for (let d = 2; d < 102; d++) {
      const slot = wrapSlot(main, Math.floor(k.slot) + d);
      if (k.roadId === 0) sewSeam(race.seams, race.course, k.id, 0, slot, main.line[slot], k.lap, 2);
    }
  },
  magnet: (race, k) => { k.magnet = 4.5; },
  starch: (race, k) => {
    for (const o of race.karts) if (o.metres > k.metres && o.metres - k.metres < 60 && o.shield === 0) { o.stiff = 5; o.drift.dir = 0; o.drift.wound = 0; }
  },
  mothballs: (race, k) => {
    for (const o of race.karts) if (o.place < k.place && o.item) { o.item = null; o.uses = 0; race.tell('dropped', o, { by: k.id }); }
  },
  beads: (race, k) => {
    for (const side of [-1.9, 0, 1.9]) launch(race, k, 'beads', { slot: k.slot - (side ? 2 : 3), right: k.right + side, pace: 0, life: 40 });
  },
  pin: (race, k) => launch(race, k, 'pin', { slot: k.slot + 1.6, right: k.right, pace: k.speed + 24, life: 3.2 }),
  yarn: (race, k) => launch(race, k, 'yarn', { slot: k.slot + 2, right: k.right, pace: k.speed + 9, life: 7, swing: 0 }),
  moth: (race, k) => {
    const prey = race.karts.find((o) => o.place === k.place - 1 && !o.finished) ?? null;
    launch(race, k, 'moth', { slot: k.slot + 1.6, right: k.right, pace: k.speed + 13, life: 9, prey: prey?.id ?? -1 });
  },
};

/** The Pin Magnet lets go once you are on the bumper of the racer ahead. */
export function letMagnetGo(race, kart) {
  if (kart.magnet === 0) return;
  const prey = race.order[kart.place - 2];
  if (!prey || prey.metres - kart.metres < 4) kart.magnet = 0;
}
