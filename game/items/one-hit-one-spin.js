const SPIN_TIME = 0.95; // one hit, one full turn, never two
const SAFE_TIME = 2.2;

/** One hit is one spin. Nothing can touch a kart again until it is rolling. */
export function hitKart(race, kart, cause, by) {
  if (kart.spin > 0 || kart.safe > 0 || kart.iron > 0) return false;
  if (kart.shield > 0) {
    kart.shield = 0;
    kart.safe = 0.8;
    race.tell('blocked', kart, { cause });
    return false;
  }
  kart.spin = SPIN_TIME;
  kart.safe = SPIN_TIME + SAFE_TIME;
  kart.boost.time = 0;
  kart.hits++;
  kart.vy = 5;
  kart.air = true;
  race.tell('spin', kart, { cause, by });
  return true;
}

/** How far round its one spin a hit kart is, in radians. */
export const spinAngle = (kart) => {
  const t = 1 - kart.spin / SPIN_TIME;
  return kart.spin > 0 ? Math.PI * 2 * (1 - (1 - t) ** 2) : 0;
};
