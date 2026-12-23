import { fromPicture, petals } from './track-shapes.js';

export const SATIN_LAGOON = [
  {
    id: 'bow', name: 'Butterfly Bow', cloth: 'satin', width: 14, note: 'One knot in the middle. Everybody wants it.',
    shape: [[0, 0, 1], [-2, 58, 2], [22, 102, 3], [66, 88, 4], [106, 44, 5], [146, 88, 4], [190, 102, 3], [214, 58, 2], [212, 0, 1], [214, -56, 1], [190, -98, 1], [146, -80, 2], [106, -34, 3], [66, -80, 2], [22, -98, 1], [-2, -54, 1]],
    zips: [[0.25, 0.48], [0.52, 0.75]], tins: [0.1, 0.36, 0.6, 0.92], elastic: [0.05, 0.5],
    bends: ['Upper Left Loop', 'Upper Knot', 'Upper Right Loop', 'Lower Right Loop', 'Lower Knot', 'Lower Left Loop'],
  },
  {
    id: 'teapot', name: 'Teapot Lagoon', cloth: 'satin', width: 13, note: 'Up the spout, over the lid, round the handle.',
    shape: [[130, -62, 1], [76, -64, 1], [28, -46, 1], [-6, -2, 2], [-40, 34, 3], [-80, 62, 5], [-92, 98, 6], [-58, 110, 6], [-20, 86, 5], [12, 88, 4], [38, 122, 6], [76, 140, 7], [114, 122, 6], [142, 92, 4], [184, 96, 3], [226, 80, 2], [236, 40, 1], [210, 6, 1], [188, -36, 1], [164, -58, 1]],
    zips: [[0.22, 0.4], [0.65, 0.9]], tins: [0.1, 0.36, 0.62, 0.92], elastic: [0.16, 0.7],
    bends: ['Spout Tip', 'Pour Bend', 'Lid Knob', 'Lid Rim', 'Handle Bend', 'Saucer Turn'],
  },
  {
    id: 'starfish', name: 'Starfish Sash', cloth: 'satin', width: 14, note: 'Five arms. The tide only covers four.',
    shape: petals(5, 92, 26).map(([x, z, y]) => [-x, z, y - 1]),
    zips: [[0.23, 0.46], [0.63, 0.87]], tins: [0.12, 0.36, 0.62, 0.92], elastic: [0.28, 0.72],
    bends: ['Arm One', 'Tide Pool', 'Arm Two', 'Shell Pit', 'Arm Three', 'Kelp Dip', 'Arm Four', 'Sand Bar', 'Arm Five', 'Drowned Bend'],
  },
].map(fromPicture);
