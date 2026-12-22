export const RACERS = rosterOfEight(); // 8 stuffed toys: speed, grip, weight, thread colour

function rosterOfEight() {
  const toy = (name, kind, nose, thread, dark, speed, grip, zip, weight, line) =>
    ({ name, kind, nose, thread, dark, speed, grip, zip, weight, line });
  return [
    toy('Tansy', 'hare', 'spool', '#ffc91f', '#c98200', 3, 4, 4, 2, 'Quick off the grid. Her drifts sew the longest seams.'),
    toy('Bramwell', 'bear', 'iron', '#e8303a', '#8f1220', 5, 2, 2, 5, 'Slow to wake, then nobody can hold him on a straight.'),
    toy('Pim', 'mouse', 'thimble', '#19b5f1', '#0a5f97', 2, 4, 5, 1, 'Light as lint. Finds every zip cut before you do.'),
    toy('Olwen', 'owl', 'spool', '#9a55ff', '#5320a8', 4, 3, 3, 3, 'Reads the chalk line and never leaves it.'),
    toy('Fergus', 'frog', 'thimble', '#74d420', '#3a7d0c', 3, 5, 3, 2, 'Corners like the road was sewn for him.'),
    toy('Dotty', 'cat', 'iron', '#ff4fa3', '#a81460', 4, 4, 2, 3, 'Cuts across your seam, then waves.'),
    toy('Rufus', 'fox', 'spool', '#ff7a1a', '#a84300', 4, 2, 4, 3, 'Saves his items for the last corner.'),
    toy('Biscuit', 'elephant', 'thimble', '#fff3dc', '#a89a80', 5, 1, 3, 5, 'Bumps first and apologises afterwards.'),
  ];
}

/** The five bars on the racer card, turned into numbers the kart drives by. */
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
  { id: 'cotton', name: 'Cotton', pace: 0.9, rivals: 0.9, note: 'Gentle. Learn the chalk line.' },
  { id: 'wool', name: 'Wool', pace: 1, rivals: 0.965, note: 'Brisk. Rivals use every item.' },
  { id: 'silk', name: 'Silk', pace: 1.12, rivals: 1, note: 'Fast. Rivals sew the best line and guard it.' },
];
