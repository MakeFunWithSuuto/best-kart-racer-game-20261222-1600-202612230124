/** Tuck in behind a rival for most of a second and its slipstream tows you along. */
export function rideSlipstream(race, kart, dt) {
  const tucked = race.karts.some((k) => {
    const gap = k.metres - kart.metres;
    return k !== kart && gap > 2.5 && gap < 13 && Math.abs(k.right - kart.right) < 1.5 && k.roadId === kart.roadId;
  });
  const was = kart.draft;
  kart.draft = tucked && kart.speed > 16 ? Math.min(1.4, kart.draft + dt) : Math.max(0, kart.draft - dt * 2);
  if (was <= 0.7 && kart.draft > 0.7) race.tell('draft', kart);
}
