import { players } from './one-or-two-players.js';

/** Counts a lap when a kart passes the line, times it, and ends the race once every player is home. */
export function crossLine(race, kart) {
  const lap = Math.floor(kart.metres / race.course.length);
  if (lap <= kart.lap - 1 && kart.metres < 0) return;
  if (kart.metres < 0 || kart.finished) return;
  if (kart.lapStart === undefined) kart.lapStart = 0;
  if (lap <= kart.lap) return;
  const took = race.time - kart.lapStart;
  kart.lapStart = race.time;
  kart.lapTimes.push(took);
  kart.bestLap = Math.min(kart.bestLap, took);
  kart.lap = lap;
  if (lap < race.laps) race.tell('lap', kart, { lap, took });
  else takeTheFlag(race, kart);
}

function takeTheFlag(race, kart) {
  kart.finished = race.time;
  kart.finalPlace = race.karts.filter((k) => k.finished).length;
  race.tell('finish', kart, { place: kart.finalPlace });
  const people = players(race).map((i) => race.karts[i]);
  if ((people.length ? people : race.karts).every((k) => k.finished)) race.phase = 'done';
}
