import { hitKart } from './one-hit-one-spin.js';
import { SLOT, pointOn } from '../tracks/road-geometry.js';
import { clamp } from '../maths.js';

/** Puts a pin, a moth, a yarn ball or a bead on the road. */
export function launch(race, kart, type, shot) {
  race.shots.push({ type, owner: kart.id, roadId: kart.roadId, age: 0, x: 0, y: 0, z: 0, gone: false, ...shot });
}

/** Moves everything that has been thrown and spins the first kart each one touches. */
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
