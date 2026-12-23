import { handlingOf } from '../racers/speed-and-grip.js';

/** Everything the race knows about one kart, parked on its grid place. Timers count down in seconds. */
export function createKart(id, racer, speedClass, place) {
  return {
    id, racer, handling: handlingOf(racer, speedClass),
    x: place.x, y: place.y, z: place.z, vy: 0, air: false,
    heading: place.heading, lean: 0, speed: 0,
    roadId: 0, slot: place.slot, right: 0, metres: 0, lap: 0, place: id + 1,
    drift: { dir: 0, angle: 0, wound: 0 },
    boost: { time: 0, power: 0 },
    stitches: 0, rough: false, draft: 0,
    spin: 0, safe: 0, shield: 0, iron: 0, gold: 0, bumped: 0, stiff: 0, magnet: 0,
    neat: { time: 0, power: 0 }, bend: null, threading: null,
    item: null, uses: 0, drawing: 0,
    input: { steer: 0, gas: 0, brake: 0, drift: false, item: false },
    was: { drift: false, item: false },
    lapTimes: [], bestLap: Infinity, finished: 0, hits: 0, cuts: 0,
  };
}
