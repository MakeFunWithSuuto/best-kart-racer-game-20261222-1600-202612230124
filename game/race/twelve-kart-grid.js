import { headingOn, pointOn, wrapSlot } from '../tracks/road-geometry.js';

/** Twelve places in two staggered columns behind the line. */
export function startingGrid(main) {
  return Array.from({ length: 12 }, (_, i) => {
    const slot = wrapSlot(main, main.count - 3 - Math.floor(i * 1.6));
    const right = (i % 2 ? 1 : -1) * main.half * 0.4;
    const [x, y, z] = pointOn(main, slot, right);
    return { x, y, z, slot, heading: headingOn(main, slot) };
  });
}

/** You start eighth on the grid: seven to catch, four to hold off. A second player starts beside you, in seventh. */
export function gridOrder(count, people, dice) {
  const seats = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    [seats[i], seats[j]] = [seats[j], seats[i]];
  }
  people.forEach((id, n) => {
    const holder = seats.indexOf(Math.min(7, count - 1) - n);
    [seats[holder], seats[id]] = [seats[id], seats[holder]];
  });
  return seats;
}
