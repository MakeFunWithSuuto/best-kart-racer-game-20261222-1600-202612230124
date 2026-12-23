import { bendAt, pointOn, wrapSlot } from './road-geometry.js';
import { clamp, lerp } from '../maths.js';

/** Pulls a thread tight between the hems: the shortest-turning path is the line worth learning. */
export function chalkRacingLine(main) {
  const n = main.count;
  const room = main.half - 3;
  let line = new Float32Array(n);
  for (let pass = 0; pass < 420; pass++) {
    const next = new Float32Array(n);
    const gap = pass < 220 ? 9 : 4;
    for (let i = 0; i < n; i++) {
      const p = pointOn(main, wrapSlot(main, i - gap), line[wrapSlot(main, i - gap)]);
      const q = pointOn(main, wrapSlot(main, i + gap), line[wrapSlot(main, i + gap)]);
      const mx = (p[0] + q[0]) / 2 - main.x[i];
      const mz = (p[2] + q[2]) / 2 - main.z[i];
      const right = -mx * main.tz[i] + mz * main.tx[i];
      next[i] = clamp(lerp(line[i], right, 0.5), -room, room);
    }
    line = next;
  }
  main.lineBend = Float32Array.from({ length: n }, (_, i) => bendAt(main, i, 2, line));
  return line;
}
