export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
export const ease = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);

/** A small repeatable dice, so one seed always gives the same race. */
export function seededDice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clock(seconds) {
  if (!Number.isFinite(seconds)) return '-:--.--';
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`;
}

export const ordinal = (n) => ['1st', '2nd', '3rd'][n - 1] ?? `${n}th`;
