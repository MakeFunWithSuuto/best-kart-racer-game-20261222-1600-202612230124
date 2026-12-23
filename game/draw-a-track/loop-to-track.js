import { SLOT, VERGE, wrapSlot } from '../tracks/road-geometry.js';
import { layMain } from '../tracks/build-course.js';

/** Turns one loop of chalk into a track you can race: start line, hills, zip cuts, tins and named bends included. */

const POINTS = 48; // how many points of your chalk line are kept
const LENGTHS = [940, 1060, 1180, 1300]; // metres of road to try, shortest first
const WIDTH = 13;
const SHARPEST = 0.1; // one over the smallest bend radius in metres
export const CLOTH_NAMES = ['gingham', 'corduroy', 'denim', 'lace', 'velvet', 'tartan', 'satin', 'burlap'];
const NAMES = ['First Stitch', 'Loose Thread', 'Back Stitch', 'Dropped Pin', 'Cross Stitch', 'Slip Knot', 'Blind Hem', 'French Knot', 'Pinking Bend', 'Running Stitch', 'Tacking Turn', 'Chain Stitch', 'Puckered Edge', 'Last Knot'];

/** Tidies a chalk stroke into evenly spaced points from 0 to 255. Returns { outline } or { fault, at }. */
export function traceLoop(stroke) {
  const xs = stroke.map((p) => p[0]);
  const ys = stroke.map((p) => p[1]);
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  if (stroke.length < 12 || size < 90) return { fault: 'Draw a bigger loop.' };
  const ends = [stroke[0], stroke.at(-1)];
  if (Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]) > size * 0.3) return { fault: 'Bring the chalk back to where you started.', at: ends[0] };
  let loop = spaceOut(stroke, POINTS);
  for (let pass = 0; pass < 2; pass++) loop = loop.map((p, i) => p.map((v, k) => v / 2 + (loop.at(i - 1)[k] + loop[(i + 1) % POINTS][k]) / 4));
  const cross = crossing(loop);
  if (cross) return { fault: 'The road crosses itself here.', at: cross };
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { outline: loop.map(([x, y]) => [Math.round(((x - left) / size) * 255), Math.round(((y - top) / size) * 255)]) };
}

/** Sews an outline into a track. Returns { track, main } or { fault, at }, with `at` in outline units. */
export function sewPattern({ outline, cloth }) {
  const around = outline.reduce((sum, p, i) => sum + Math.hypot(p[0] - outline.at(i - 1)[0], p[1] - outline.at(i - 1)[1]), 0);
  let pinch = null;
  for (const length of LENGTHS) {
    const size = length / 1.3 / around;
    const lay = (from) => outline.map((_, i) => outline[(i + from) % POINTS]).map(([x, y], i) => [-x * size, -y * size, hill(i / POINTS)]);
    const shape = { width: WIDTH, softness: 9, cuts: [] };
    const flat = layMain({ ...shape, pts: lay(0) });
    pinch = pinchPoint(flat);
    if (pinch !== null) continue;
    const pts = lay(Math.round((straightest(flat, 24, 14) / flat.count) * POINTS) % POINTS);
    const main = layMain({ ...shape, pts });
    const track = {
      ...shape, pts, cloth, id: `own-${packPattern({ outline, cloth })}`, name: 'Your pattern', note: 'You chalked it. Now drive it.',
      zips: hideZips(main), tins: [0.1, 0.36, 0.62, 0.9], elastic: springySpots(main), bends: NAMES,
    };
    return { track, main };
  }
  return { fault: 'Too tight here. Leave room for the road.', at: outline[Math.round(pinch * POINTS) % POINTS] };
}

/** A pattern as a short code for a link, and back. */
export function packPattern({ outline, cloth }) {
  const bytes = [CLOTH_NAMES.indexOf(cloth), ...outline.flat()];
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unpackPattern(code) {
  try {
    const bytes = [...atob(code.replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0));
    if (bytes.length !== POINTS * 2 + 1 || !CLOTH_NAMES[bytes[0]]) return null;
    return { cloth: CLOTH_NAMES[bytes[0]], outline: Array.from({ length: POINTS }, (_, i) => [bytes[i * 2 + 1], bytes[i * 2 + 2]]) };
  } catch {
    return null;
  }
}

function spaceOut(stroke, count) {
  const pts = [...stroke, stroke[0]];
  const run = [0];
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return Array.from({ length: count }, (_, i) => {
    const at = (i / count) * run.at(-1);
    const j = Math.max(1, run.findIndex((r) => r >= at));
    const t = (at - run[j - 1]) / (run[j] - run[j - 1] || 1);
    return pts[j].map((v, k) => pts[j - 1][k] + (v - pts[j - 1][k]) * t);
  });
}

function crossing(loop) {
  const n = loop.length;
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, d] = [loop[i], loop[i + 1], loop[j], loop[(j + 1) % n]];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return a;
    }
  }
  return null;
}

/** Rolls up from the start line and back down to it. */
const hill = (share) => 7 * Math.sin(Math.PI * share) ** 2 * (1 + 0.45 * Math.sin(Math.PI * 4 * share));

/** The first place where two stretches of road would touch, or a bend is too tight to drive, as a share of the lap. */
function pinchPoint(main) {
  const room = main.half * 2 + VERGE;
  for (let i = 0; i < main.count; i += 2) {
    if (Math.abs(main.bend[i]) > SHARPEST) return i / main.count;
    for (let j = i + 26; j < main.count - Math.max(0, 26 - i); j += 2) {
      if (Math.hypot(main.x[i] - main.x[j], main.z[i] - main.z[j]) < room) return i / main.count;
    }
  }
  return null;
}

/** The slot with the least bend from `behind` slots before it to `ahead` slots after. */
function straightest(main, behind, ahead, allowed = () => true) {
  let best = 0;
  let least = Infinity;
  for (let i = 0; i < main.count; i += 2) {
    if (!allowed(i / main.count)) continue;
    let bend = 0;
    for (let k = -behind; k <= ahead; k += 2) bend = Math.max(bend, Math.abs(main.bend[wrapSlot(main, i + k)]));
    if (bend < least) { least = bend; best = i; }
  }
  return best;
}

/** Elastic pads go on the two straightest stretches, well apart. */
function springySpots(main) {
  const first = straightest(main, 4, 16, (s) => s > 0.12 && s < 0.88) / main.count;
  const second = straightest(main, 4, 16, (s) => s > 0.12 && s < 0.88 && Math.abs(s - first) > 0.25) / main.count;
  return [first, second];
}

/** Tries every way across the loop and keeps the two that save about a third of the road without touching it. */
function hideZips(main) {
  const n = main.count;
  const found = [];
  for (let a = Math.round(n * 0.05); a < n * 0.82; a += 5) {
    for (let span = 44; span < 220 && a + span < n * 0.9; span += 7) {
      const cut = tryZip(main, a, a + span);
      if (cut) found.push(cut);
    }
  }
  found.sort((p, q) => p.cost - q.cost);
  for (const p of found.slice(0, 40)) {
    const q = found.find((o) => o.from > p.to + 0.03 || o.to < p.from - 0.03);
    if (q) return [p, q].sort((x, y) => x.from - y.from).map((z) => [z.from, z.to]);
  }
  return found.slice(0, 1).map((z) => [z.from, z.to]);
}

function tryZip(main, a, b) {
  const far = Math.hypot(main.x[b] - main.x[a], main.z[b] - main.z[a]) * 0.34;
  const mix = (t, p, q, r, s) => (1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * q + 3 * (1 - t) * t * t * r + t ** 3 * s;
  let long = 0;
  let clear = 0;
  let [px, pz] = [main.x[a], main.z[a]];
  for (let i = 1; i <= 24; i++) {
    const x = mix(i / 24, main.x[a], main.x[a] + main.tx[a] * far, main.x[b] - main.tx[b] * far, main.x[b]);
    const z = mix(i / 24, main.z[a], main.z[a] + main.tz[a] * far, main.z[b] - main.tz[b] * far, main.z[b]);
    long += Math.hypot(x - px, z - pz);
    [px, pz] = [x, z];
    let near = Infinity;
    for (let s = 0; s < main.count; s += 3) near = Math.min(near, Math.hypot(main.x[s] - x, main.z[s] - z));
    if (near > main.half + 4) clear++;
    else if (i > 8 && i < 17) return null;
  }
  const share = long / ((b - a) * SLOT);
  if (share < 0.45 || share > 0.84 || clear < 8) return null;
  return { from: a / main.count, to: b / main.count, cost: Math.abs(share - 0.68) - clear * 0.02 };
}
