import { seededDice } from './maths.js';

const toy = (name, kind, body, thread, dark, [speed, grip, zip, weight], line) => ({ name, kind, body, thread, dark, speed, grip, zip, weight, line });

/** 16 stuffed racers in 8 kinds of kart. The four numbers are speed, grip, zip and weight, out of five. */
export const RACERS = [
  toy('Tansy', 'hare', 'spool', '#ffc91f', '#c98200', [3, 4, 4, 2], 'Quick off the grid. Her drifts sew the longest seams.'),
  toy('Bramwell', 'bear', 'iron', '#e8303a', '#8f1220', [5, 2, 2, 5], 'Slow to wake, then nobody can hold him on a straight.'),
  toy('Pim', 'mouse', 'thimble', '#19b5f1', '#0a5f97', [2, 4, 5, 1], 'Light as lint. Finds every zip cut before you do.'),
  toy('Olwen', 'owl', 'machine', '#9a55ff', '#5320a8', [4, 3, 3, 3], 'Reads the chalk line and never leaves it.'),
  toy('Fergus', 'frog', 'clog', '#74d420', '#3a7d0c', [3, 5, 3, 2], 'Corners like the road was sewn for him.'),
  toy('Dotty', 'cat', 'cushion', '#ff4fa3', '#a81460', [4, 4, 2, 3], 'Cuts across your seam, then waves.'),
  toy('Rufus', 'fox', 'shears', '#ff7a1a', '#a84300', [4, 2, 4, 3], 'Saves his items for the last corner.'),
  toy('Biscuit', 'elephant', 'basket', '#fff3dc', '#a89a80', [5, 1, 3, 5], 'Bumps first and apologises afterwards.'),
  toy('Mabel', 'pig', 'thimble', '#ff8f7a', '#b04a3a', [3, 3, 4, 4], 'Never misses a tin. Never shares one either.'),
  toy('Ping', 'penguin', 'iron', '#4a5068', '#23263a', [4, 1, 5, 2], 'Learned to drive on ice. Still thinks it is ice.'),
  toy('Hettie', 'hedgehog', 'cushion', '#a3683c', '#5e3818', [2, 5, 4, 2], 'Keeps her own pins. Mind the back of her kart.'),
  toy('Duncan', 'duck', 'basket', '#8df0c4', '#2e9a74', [3, 4, 3, 3], 'Drives in a line and expects you to follow.'),
  toy('Colm', 'crocodile', 'shears', '#12a896', '#075f55', [5, 3, 1, 4], 'Snips more seams than the other fifteen together.'),
  toy('Wilf', 'sheep', 'spool', '#c4d2ea', '#7486a8', [2, 3, 5, 3], 'Supplies the thread. Takes it back at the flag.'),
  toy('Rory', 'lion', 'machine', '#c22bb8', '#741070', [4, 4, 1, 5], 'All mane and top speed.'),
  toy('Bao', 'panda', 'clog', '#3e5bf0', '#1c2f9c', [3, 3, 3, 4], 'Naps on the grid. Wakes up in second.'),
];
RACERS.forEach((r, i) => { r.index = i; });

export const FIELD = 12; // karts on the grid

/** You, a second player if there is one, then rivals drawn from everyone else until twelve are on the grid. */
export function pickField(you, seed, mate = null) {
  const dice = seededDice(seed + 77);
  const people = [you, mate].filter((i) => i !== null);
  const rest = RACERS.filter((r) => !people.includes(r.index)).map((racer) => ({ racer, lot: dice() })).sort((a, b) => a.lot - b.lot);
  return [...people.map((i) => RACERS[i]), ...rest.slice(0, FIELD - people.length).map((r) => r.racer)];
}

/** The bars on the racer card, turned into numbers the kart drives by. */
export function handlingOf(racer, speedClass) {
  return {
    top: (25.2 + racer.speed * 0.42) * speedClass.pace,
    pull: 0.62 + racer.zip * 0.075,
    turn: 1.18 + racer.grip * 0.05,
    drift: 1.02 + racer.grip * 0.035,
    weight: 0.8 + racer.weight * 0.12,
  };
}

export const SPEED_CLASSES = [
  { id: 'cotton', name: 'Cotton', pace: 0.9, rivals: 0.9, note: 'gentle' },
  { id: 'wool', name: 'Wool', pace: 1, rivals: 0.965, note: 'brisk' },
  { id: 'silk', name: 'Silk', pace: 1.12, rivals: 1, note: 'fast' },
];
