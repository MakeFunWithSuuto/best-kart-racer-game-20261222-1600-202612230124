import { TRACKS } from '../tracks/all-tracks-and-cups.js';
import { sewPattern, unpackPattern } from '../draw-a-track/loop-to-track.js';
import { RACERS } from '../racers/sixteen-racers.js';
import { SPEED_CLASSES } from '../racers/speed-and-grip.js';
import { turnTo } from '../maths.js';

/** Packs a whole time trial into a link, so a friend can race your ghost on the same road. */

const GAP = 5; // a trail keeps ten places a second, a link keeps every fifth
const FINE = 0.2; // metres in one step of a link

/** { trackId, speed, racer, time, trail } as a short code. */
export function packChallenge({ trackId, speed, racer, time, trail }) {
  const ticks = Math.round(time * 100);
  const bytes = [speed, racer, ticks >> 16, (ticks >> 8) & 255, ticks & 255];
  const at = [0, 0, 0];
  for (let i = 0; i < trail.length + GAP - 1; i += GAP) {
    const over = Math.max(0, i - trail.length + 1); // the last step runs on past the finish at the same speed
    const spot = trail[i - over].map((v, k) => v + (v - trail[i - over - (over && 1)][k]) * over);
    for (let k = 0; k < 3; k++) {
      const goal = Math.round(spot[k] / FINE);
      const step = i ? Math.max(-127, Math.min(127, goal - at[k])) : goal;
      if (!i) bytes.push((step + 32768) >> 8);
      bytes.push(i ? step + 128 : (step + 32768) & 255);
      at[k] += step;
    }
  }
  return `${trackId}.${btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

/** The road, the rival and the run in a code, or null when the link is broken. */
export function unpackChallenge(code) {
  try {
    const [trackId, run] = code.split('.');
    const track = trackId.startsWith('own-') ? sewPattern(unpackPattern(trackId.slice(4))).track : TRACKS.find((t) => t.id === trackId);
    const bytes = [...atob(run.replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0));
    const [speed, racer, a, b, c] = bytes;
    if (!track || !SPEED_CLASSES[speed] || !RACERS[racer] || bytes.length < 40) return null;
    const at = [5, 7, 9].map((i) => bytes[i] * 256 + bytes[i + 1] - 32768);
    const spots = [at.map((v) => v * FINE)];
    for (let i = 11; i + 2 < bytes.length; i += 3) spots.push(at.map((v, k) => (at[k] = v + bytes[i + k] - 128) * FINE));
    const time = ((a << 16) | (b << 8) | c) / 100;
    if (Math.abs((spots.length * GAP) / 10 - time) > 1) return null; // cut short on its way here
    return { track, trackId, speed, racer, time, trail: smoothTrail(spots) };
  } catch {
    return null;
  }
}

/** Fills in the places between, on a curve through the kept ones, and turns the kart to face along it. */
function smoothTrail(spots) {
  const trail = [];
  const near = (i) => spots[Math.max(0, Math.min(spots.length - 1, i))];
  for (let i = 0; i < spots.length - 1; i++) {
    const [p, q, r, s] = [i - 1, i, i + 1, i + 2].map(near);
    for (let n = 0; n < GAP; n++) {
      const t = n / GAP;
      trail.push(q.map((v, k) => v + 0.5 * t * (r[k] - p[k] + t * (2 * p[k] - 5 * v + 4 * r[k] - s[k] + t * (3 * (v - r[k]) + s[k] - p[k])))));
    }
  }
  let heading = 0;
  return trail.map(([x, y, z], i) => {
    const [x2, , z2] = trail[Math.min(i + 1, trail.length - 1)];
    if (Math.hypot(x2 - x, z2 - z) > 0.05) heading += turnTo(heading, Math.atan2(x2 - x, z2 - z));
    return [x, y, z, heading];
  });
}
