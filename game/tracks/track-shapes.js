/** Turns a picture into survey points: [metres right, metres up, height]. The map shows right as minus x. */
export const fromPicture = ({ shape, ...track }) => {
  const [right, up] = shape[0];
  return { ...track, cuts: [], pts: shape.map(([r, u, y]) => [right - r, u - up, y]) };
};

/** A round doily: `n` scalloped petals, starting on the straight flank of the first. */
export function petals(n, radius, scallop) {
  return Array.from({ length: n * 4 }, (_, i) => {
    const a = ((i + 1) / (n * 4)) * Math.PI * 2;
    const r = radius + scallop * Math.cos(n * a);
    return [Math.round(radius + scallop - r * Math.cos(a)), Math.round(r * Math.sin(a)), Math.round(4 - 3 * Math.sin(a))];
  });
}

/** Mirrored tracks flip left and right, so every line has to be learned again. */
export function mirrored(track) {
  const flip = ([x, z, ...rest]) => [-x, z, ...rest];
  return {
    ...track, id: `${track.id}-mirror`, name: `${track.name}, inside out`, pts: track.pts.map(flip),
    cuts: track.cuts.map((c) => ({ from: flip(c.from), to: flip(c.to), via: c.via.map(flip) })),
  };
}
