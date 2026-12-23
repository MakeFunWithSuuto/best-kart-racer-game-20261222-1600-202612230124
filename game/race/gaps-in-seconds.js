/** Seconds between two karts on the road, positive when `other` is ahead. */
export const secondsApart = (kart, other) => (other.metres - kart.metres) / Math.max(14, (kart.speed + other.speed) / 2);

/** Seconds from the leader to the last kart still racing. */
export function fieldSpread(race) {
  return secondsApart(race.order.at(-1), race.order[0]);
}

/** When the flag drops for you, the karts still out are timed by the road they have left. */
export function finalStandings(race) {
  const { length } = race.course;
  return race.order.map((k) => ({
    kart: k,
    time: k.finished || race.time + (race.laps * length - k.metres) / (k.handling.top * 0.97),
    best: k.bestLap,
  })).sort((a, b) => a.time - b.time);
}
