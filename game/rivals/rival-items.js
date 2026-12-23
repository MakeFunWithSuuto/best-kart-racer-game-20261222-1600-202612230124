import { bendAhead } from './rival-racing-line.js';

/** Rivals wait for the right moment: pins on a straight with someone in the lane, beads with someone behind. */
export function spendItem(race, kart, mind, dt) {
  if (!kart.item) { mind.wait = 0.8 + race.dice() * 2.4; return; }
  mind.wait -= dt;
  if (mind.wait > 0 || kart.spin > 0) return;
  const chaser = race.karts.some((k) => k !== kart && kart.metres - k.metres > 2 && kart.metres - k.metres < 22);
  const prey = race.karts.some((k) => k.metres - kart.metres > 5 && k.metres - kart.metres < 60 && Math.abs(k.right - kart.right) < 3);
  const straight = Math.abs(bendAhead(race, kart, 2, 14)) < 0.008;
  const ready = {
    spool: straight || kart.roadId !== 0, triple: straight || kart.roadId !== 0, pin: prey && straight, moth: kart.place > 1,
    yarn: prey, beads: chaser, thimble: true, ripper: kart.place > 2, gold: !straight, iron: true,
    patch: true, magnet: kart.place > 1, starch: kart.place > 2, mothballs: kart.place > 3,
  };
  if (mind.cut && (kart.item === 'spool' || kart.item === 'triple')) return;
  if (ready[kart.item] || mind.wait < -9) {
    kart.input.item = true;
    mind.wait = 0.9;
  }
}
