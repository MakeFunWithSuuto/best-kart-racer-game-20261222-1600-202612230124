import { fromPicture } from './track-shapes.js';

/**
 * `pts` are [x, z, height] control points. `tins` and `elastic` are shares of a lap.
 * `cuts` spell out a shortcut point by point; `zips` name one by the two shares of the lap it joins.
 */
export const GINGHAM_MEADOW = [
  {
    id: 'picnic', name: 'Picnic Hem', cloth: 'gingham', width: 14,
    note: 'Two wide bends and a hairpin round the pond.',
    pts: [[0, 0, 0], [0, 60, 0], [-6, 118, 2], [-48, 150, 5], [-98, 132, 6], [-112, 84, 4], [-82, 48, 2], [-88, 4, 1], [-132, -24, 3], [-134, -78, 5], [-88, -104, 4], [-34, -96, 1], [-4, -56, 0]],
    cuts: [{ from: [-20, 142], to: [-84, 58], via: [[-50, 112], [-66, 84]] }, { from: [-84, 20], to: [-112, -96], via: [[-96, -20], [-98, -62]] }],
    tins: [0.12, 0.38, 0.62, 0.86], elastic: [0.3, 0.72],
    bends: ['Basket Turn', 'Jam Corner', 'Crumb Hairpin', 'Pond Elbow', 'Wasp Bend', 'Blanket Edge'],
  },
  {
    id: 'bunting', name: 'Bunting Lane', cloth: 'gingham', width: 13,
    note: 'A long S under the washing lines.',
    pts: [[0, 0, 0], [2, 58, 1], [30, 104, 3], [84, 112, 6], [112, 72, 8], [92, 26, 6], [104, -22, 4], [150, -48, 3], [156, -104, 2], [108, -134, 1], [56, -112, 1], [26, -72, 0], [2, -46, 0]],
    cuts: [{ from: [46, 112], to: [96, 40], via: [[70, 84], [78, 60]] }, { from: [98, -4], to: [128, -128], via: [[104, -48], [112, -90]] }],
    tins: [0.1, 0.34, 0.6, 0.84], elastic: [0.22, 0.68],
    bends: ['First Peg', 'Line Prop', 'Drip Corner', 'Sock Bend', 'Pillowcase', 'Bolster', 'Sheet Fold', 'Last Peg'],
  },
  fromPicture({
    id: 'mitten', name: 'The Mitten', cloth: 'gingham', width: 14, note: 'Round the fingers, then dare the crook of the thumb.',
    shape: [[0, 0, 0], [0, 60, 1], [4, 112, 3], [32, 152, 5], [80, 160, 6], [118, 134, 6], [124, 92, 5], [138, 70, 4], [168, 92, 4], [196, 84, 3], [200, 52, 2], [172, 22, 2], [138, -4, 1], [120, -44, 1], [92, -82, 0], [50, -90, 0], [14, -80, 0], [0, -46, 0]],
    zips: [[0.06, 0.39], [0.45, 0.65]], tins: [0.1, 0.36, 0.62, 0.92], elastic: [0.05, 0.72],
    bends: ['Fingertips', 'Thumb Crook', 'Thumb Tip', 'Wrist', 'Cuff Turn'],
  }),
];
