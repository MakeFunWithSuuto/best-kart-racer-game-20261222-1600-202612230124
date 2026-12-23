import { clamp, turnTo } from './maths.js';
import { SLOT, pointOn, wrapSlot } from './course.js';
import { tensionOf } from './kart.js';

/** Each rival reads the chalk line, rides its own seam, winds drifts and spends items with a plan. */
export function steerRival(race, kart, dt) {
  const mind = (kart.mind ??= makeMind(race, kart));
  const { input } = kart;
  const { main } = race.course;
  input.gas = 1;
  input.brake = 0;
  input.item = false;

  const ahead = Math.round((7 + kart.speed * 0.36) / SLOT);
  const aim = aimPoint(race, kart, mind, ahead);
  const want = Math.atan2(aim[0] - kart.x, aim[1] - kart.z);
  const off = -turnTo(kart.heading, want);
  const bend = bendAhead(race, kart, 3, 13);
  if (Math.abs(off) > 1.1) mind.cut = null; // missed the mouth: circling back for it would lose the race

  if (kart.drift.dir !== 0) {
    const straightening = Math.abs(bend) < 0.011 || bend * kart.drift.dir < 0;
    const wound = tensionOf(kart) >= mind.patience || straightening;
    input.drift = !(straightening && wound) && Math.abs(off) < 0.9;
    const inside = kart.right * kart.drift.dir - (main.half - 3.4);
    input.steer = kart.drift.dir * clamp(off * kart.drift.dir * 3.4 - 0.25 - Math.max(0, inside) * 0.9, -1, 1);
    if (inside > 2.6) input.drift = false;
  } else {
    input.steer = clamp(off * 3.2, -1, 1);
    const sharp = Math.abs(bend) > 0.017 && Math.sign(off) === Math.sign(bend) && Math.abs(off) > 0.05;
    input.drift = sharp && kart.speed > 15 && kart.roadId === 0 && !kart.air;
    if (input.drift) input.steer = Math.sign(bend) * Math.max(0.4, Math.abs(input.steer));
  }
  if (Math.abs(off) > 1 && kart.speed > 14) input.brake = 1;

  spendItem(race, kart, mind, dt);
  chooseCut(race, kart, mind);
  kart.pace = paceOf(race, kart, main);
}

function makeMind(race, kart) {
  const lane = kart.id === race.you ? 0 : (((kart.id * 5) % 12) / 11 - 0.5) * 5.6;
  return { lane, patience: race.dice() < 0.5 ? 1 : 2, wait: 0, cut: null, decided: -1, daring: race.dice() };
}

function aimPoint(race, kart, mind, ahead) {
  const { main, roads } = race.course;
  if (kart.roadId !== 0) {
    const cut = roads[kart.roadId];
    const s = kart.slot + ahead;
    if (s < cut.count - 1) return flat(pointOn(cut, s, 0));
    return flat(pointOn(main, cut.to + (s - cut.count + 1), 0));
  }
  if (mind.cut) {
    const gap = wrapSlot(main, mind.cut.from - Math.floor(kart.slot) + 6) - 6;
    if (gap < ahead) return flat(pointOn(mind.cut, clamp(ahead - gap + 2, 0, mind.cut.count - 1), 0));
  }
  const s = wrapSlot(main, Math.floor(kart.slot) + ahead);
  const own = race.seams[0][kart.id];
  let right = main.line[s] + mind.lane * (1 - Math.min(0.35, Math.abs(main.lineBend[s]) * 14));
  if (own.stitches[s]) right = own.right[s];
  right = dodge(race, kart, right);
  return flat(pointOn(main, s, clamp(right, -main.half + 1.3, main.half - 1.3)));
}

const flat = (p) => [p[0], p[2]];

function bendAhead(race, kart, from, to) {
  const { main } = race.course;
  if (kart.roadId !== 0) return 0;
  let sum = 0;
  for (let k = from; k < to; k++) sum += main.bend[wrapSlot(main, Math.floor(kart.slot) + k)];
  return sum / (to - from);
}

/** Steers round beads and slower karts. */
function dodge(race, kart, right) {
  for (const s of race.shots) {
    if (s.type !== 'beads' || s.roadId !== kart.roadId) continue;
    const gap = wrapSlot(race.course.main, Math.floor(s.slot - kart.slot));
    if (gap < 12 && Math.abs(s.right - right) < 2) right += s.right > right ? -2.6 : 2.6;
  }
  for (const k of race.karts) {
    const gap = k.metres - kart.metres;
    if (k === kart || gap < 1 || gap > 9 || k.speed > kart.speed + 1) continue;
    if (Math.abs(k.right - right) < 2) right += k.right > right ? -2.4 : 2.4;
  }
  return right;
}

/** A rival dives into a zip cut when it can afford the batting, spool in hand, or on a dare when the cut is very short. */
function chooseCut(race, kart, mind) {
  if (kart.roadId !== 0) { mind.cut = null; return; }
  const { main, cuts } = race.course;
  for (const cut of cuts) {
    const gap = wrapSlot(main, cut.from - Math.floor(kart.slot));
    const key = cut.id * 100 + kart.lap;
    if (gap > 30 || gap < 8 || mind.decided === key) continue;
    mind.decided = key;
    const armed = kart.item === 'spool' || kart.item === 'triple' || kart.iron > 1 || kart.gold > 2;
    const shortest = cut.count * SLOT < cut.span * 0.7;
    if (armed ? mind.daring > 0.35 : shortest && race.dice() < mind.daring * 0.4) mind.cut = cut;
  }
  if (mind.cut && wrapSlot(main, Math.floor(kart.slot) - mind.cut.from) > 12 && wrapSlot(main, Math.floor(kart.slot) - mind.cut.from) < 60) mind.cut = null;
}

function spendItem(race, kart, mind, dt) {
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

/** A light elastic between the pack: leaders ease off a touch, stragglers push. */
function paceOf(race, kart) {
  if (kart.id === race.you || kart.id === race.mate) return 1;
  const you = race.order.find((k) => k.id === race.you || k.id === race.mate); // with two players, the one in front
  const gap = you ? kart.metres - you.metres : 0;
  return race.speedClass.rivals * (1 - clamp(gap / 1500, -0.035, 0.05)) * (1 - 0.006 * (kart.id % 4));
}
