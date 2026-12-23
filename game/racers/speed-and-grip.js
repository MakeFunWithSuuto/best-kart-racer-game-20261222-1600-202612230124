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
