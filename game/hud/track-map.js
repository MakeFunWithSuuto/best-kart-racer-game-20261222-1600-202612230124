const at = (x, z) => `${(-x).toFixed(1)} ${(-z).toFixed(1)}`;

/** The whole road from above, with both zip cuts dotted in and a mark where something moves on the road. */
export function mapOf(race, seat) {
  const { main, cuts } = race.course;
  const xs = [...main.x].map((x) => -x);
  const zs = [...main.z].map((z) => -z);
  const pad = 22;
  const box = [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...zs) - Math.min(...zs) + pad * 2];
  const path = (r) => Array.from({ length: r.count }, (_, i) => at(r.x[i], r.z[i])).join('L');
  const nx = main.tz[0] * 13;
  const nz = main.tx[0] * 13;
  return `<svg viewBox="${box.join(' ')}"><path class="hem" d="M${path(main)}Z"/><path class="road" d="M${path(main)}Z"/>${cuts.map((c) => `<path class="zip" d="M${path(c)}"/>`).join('')}<path class="own" d=""/>${race.course.tricks.map(({ slot }) => `<circle class="trick" r="9" transform="translate(${at(main.x[slot], main.z[slot])})"/>`).join('')}
    <path class="flag" d="M${at(main.x[0] - nx, main.z[0] + nz)}L${at(main.x[0] + nx, main.z[0] - nz)}"/>
    ${race.karts.map((k) => `<circle class="dot" r="${k.id === seat ? 12 : 8.5}" fill="${k.racer.thread}"/>`).join('')}</svg>`;
}

export function moveDots({ race, dots }) {
  race.karts.forEach((k, i) => dots[i].setAttribute('transform', `translate(${at(k.x, k.z)})`));
}

/** Your seam, traced on the map in your thread colour. Refreshed twice a second. */
export function drawOwnSeam(hud, you) {
  const { race } = hud;
  if (Math.abs(race.time - (hud.seamAt ?? -9)) < 0.5) return;
  hud.seamAt = race.time;
  const { main } = race.course;
  const { stitches } = race.seams[0][you.id];
  let d = '';
  for (let i = 0, pen = false; i < main.count; i++) {
    if (stitches[i]) d += `${pen ? 'L' : 'M'}${at(main.x[i], main.z[i])}`;
    pen = stitches[i] > 0;
  }
  hud.own.setAttribute('d', d);
}
