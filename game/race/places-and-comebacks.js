/** Puts the karts in order, finishers first, then by metres driven. */
export function rankKarts(race) {
  race.order = [...race.karts].sort((a, b) => (a.finalPlace ?? 99) - (b.finalPlace ?? 99) || b.metres - a.metres);
  race.order.forEach((k, i) => {
    if (k.place > i + 1 && race.time > 3) race.tell('passed', k, { place: i + 1 });
    k.place = i + 1;
  });
  if (race.phase === 'racing') race.karts.forEach((k) => noticeClimb(race, k));
}

/** Four places gained inside ten seconds is a comeback worth shouting about. */
function noticeClimb(race, kart) {
  const second = Math.floor(race.time);
  if (second < 6 || kart.finished) return;
  kart.recent ??= [];
  if (kart.recentAt !== second) {
    kart.recentAt = second;
    kart.recent.push(kart.place);
    if (kart.recent.length > 10) kart.recent.shift();
  }
  const from = Math.max(...kart.recent);
  if (from - kart.place < 4) return;
  kart.recent = [kart.place];
  race.tell('climb', kart, { from, to: kart.place });
}
