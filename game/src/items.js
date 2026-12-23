import { clamp, lerp } from './maths.js';
import { SLOT, metresAt, pointOn, wrapSlot } from './course.js';
import { ripAhead, sewSeam } from './seams.js';
import { giveBoost, hitKart } from './kart.js';

export const ITEMS = { // 14 items; odds are [leader, middle, last], so the back of the pack draws the strong ones
  spool: { name: 'Quick Spool', odds: [3, 6, 4], uses: 1, hint: 'A burst of speed. Clears batting in a zip cut.' },
  triple: { name: 'Triple Spool', odds: [0, 3, 7], uses: 3, hint: 'Three bursts.' },
  pin: { name: 'Pin Dart', odds: [2, 5, 2], uses: 1, hint: 'Flies up the road in your lane.' },
  moth: { name: 'Homing Moth', odds: [0, 5, 5], uses: 1, hint: 'Hunts the racer ahead of you.' },
  yarn: { name: 'Yarn Ball', odds: [2, 4, 2], uses: 1, hint: 'Rolls ahead, swinging hem to hem.' },
  beads: { name: 'Bead Spill', odds: [7, 3, 0], uses: 1, hint: 'Drops three beads behind you.' },
  thimble: { name: 'Thimble', odds: [7, 3, 1], uses: 1, hint: 'Stops the next hit for nine seconds.' },
  ripper: { name: 'Seam Ripper', odds: [1, 3, 3], uses: 1, hint: 'Undoes every rival seam for 240 metres.' },
  gold: { name: 'Gold Bobbin', odds: [0, 2, 6], uses: 1, hint: 'Sews a triple seam under you for six seconds.' },
  iron: { name: 'Steam Iron', odds: [0, 0, 6], uses: 1, hint: 'Flatten everyone on the road ahead.' },
  patch: { name: 'Patch Kit', odds: [4, 3, 1], uses: 1, hint: 'Sews your double seam down the chalk line for 200 metres.' },
  magnet: { name: 'Pin Magnet', odds: [0, 4, 5], uses: 1, hint: 'Hauls you up to the racer ahead.' },
  starch: { name: 'Starch Spray', odds: [0, 3, 3], uses: 1, hint: 'Nobody within 60 metres ahead can drift for five seconds.' },
  mothballs: { name: 'Mothballs', odds: [0, 1, 4], uses: 1, hint: 'Every racer ahead drops what they hold.' },
};

export function drawItem(place, dice, field = 12) {
  const t = (place - 1) / Math.max(1, field - 1);
  const weight = ({ odds: [a, b, c] }) => (t < 0.5 ? lerp(a, b, t * 2) : lerp(b, c, t * 2 - 1));
  const table = Object.entries(ITEMS);
  let roll = dice() * table.reduce((n, [, it]) => n + weight(it), 0);
  for (const [id, it] of table) if ((roll -= weight(it)) <= 0) return id;
  return 'spool';
}

/** Tins a kart drives through give it a mystery notion, then sew themselves shut for 2.5 s. */
export function collectTins(race, dt) {
  for (const tin of race.course.tins) {
    tin.back = Math.max(0, tin.back - dt);
    if (tin.back > 0) continue;
    for (const k of race.karts) {
      if (k.roadId !== tin.roadId || Math.hypot(k.x - tin.x, k.z - tin.z) > 1.9) continue;
      tin.back = 2.5;
      race.tell('tin', k, { tin });
      if (!k.item && !k.drawing) k.drawing = 0.9;
      break;
    }
  }
  for (const k of race.karts) {
    if (!k.drawing) continue;
    k.drawing = Math.max(0, k.drawing - dt);
    if (k.drawing > 0) continue;
    k.item = drawItem(k.place, race.dice, race.karts.length);
    k.drawnFrom = k.place;
    k.uses = ITEMS[k.item].uses;
    race.tell('drawn', k, { item: k.item });
  }
}

export function useItem(race, kart) {
  if (!kart.item || kart.spin > 0) return;
  const id = kart.item;
  if (--kart.uses <= 0) kart.item = null;
  race.tell('use', kart, { item: id });
  USE[id](race, kart);
}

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

function launch(race, kart, type, shot) {
  race.shots.push({ type, owner: kart.id, roadId: kart.roadId, age: 0, x: 0, y: 0, z: 0, gone: false, ...shot });
}

export function stepShots(race, dt) {
  for (const s of race.shots) {
    s.age += dt;
    s.life -= dt;
    moveShot(race, s, dt);
    if (s.life <= 0) s.gone = true;
    for (const k of race.karts) {
      if (s.gone || k.roadId !== s.roadId || (k.id === s.owner && s.age < 0.6)) continue;
      const reach = s.type === 'yarn' ? 2.3 : 1.6;
      if (Math.hypot(k.x - s.x, k.z - s.z) > reach || k.y > s.y + 2.2) continue;
      s.gone = true;
      hitKart(race, k, s.type, s.owner);
    }
  }
  race.shots = race.shots.filter((s) => !s.gone);
}

function moveShot(race, s, dt) {
  const { course } = race;
  let road = course.roads[s.roadId];
  s.slot += (s.pace * dt) / SLOT;
  if (road.closed) s.slot = (s.slot + road.count) % road.count;
  else if (s.slot >= road.count - 2) {
    s.slot = road.to;
    s.roadId = 0;
    road = course.main;
  }
  if (s.type === 'yarn') {
    s.swing += dt * 1.9;
    s.right = clamp(s.right + Math.cos(s.swing) * 7 * dt, -road.half + 1, road.half - 1);
  }
  const prey = race.karts[s.prey];
  if (s.type === 'moth' && prey) {
    if (prey.roadId === s.roadId) s.right += clamp(prey.right - s.right, -8 * dt, 8 * dt);
    s.pace = Math.max(s.pace, prey.speed + 9);
  }
  [s.x, s.y, s.z] = pointOn(road, s.slot, s.right);
}

/** The nearest thing about to hit this kart from behind, so it can be read before it lands. */
export function incomingThreat(race, kart) {
  let worst = null;
  for (const s of race.shots) {
    if (s.owner === kart.id || s.pace === 0 || s.roadId !== kart.roadId) continue;
    const road = race.course.roads[s.roadId];
    const gap = wrapSlot(road, Math.floor(kart.slot - s.slot)) * SLOT;
    const mine = s.type === 'moth' ? s.prey === kart.id : Math.abs(s.right - kart.right) < 3;
    if (mine && gap < 70 && (!worst || gap < worst.gap)) worst = { type: s.type, gap, right: s.right - kart.right };
  }
  for (const k of race.karts) {
    if (k.id === kart.id || k.iron === 0) continue;
    const gap = metresAt(race.course, kart.roadId, kart.slot) - metresAt(race.course, k.roadId, k.slot);
    if (gap > 0 && gap < 60 && (!worst || gap < worst.gap)) worst = { type: 'iron', gap, right: k.right - kart.right };
  }
  return worst;
}
