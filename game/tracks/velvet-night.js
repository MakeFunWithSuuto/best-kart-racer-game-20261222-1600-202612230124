import { fromPicture } from './track-shapes.js';

export const VELVET_NIGHT = [
  {
    id: 'moonlit', name: 'Moonlit Nap', cloth: 'velvet', width: 14,
    note: 'Lamps on the left, sequins on the right.',
    pts: [[0, 0, 0], [4, 66, 1], [44, 108, 3], [98, 98, 5], [120, 50, 6], [164, 24, 5], [172, -30, 3], [128, -62, 2], [78, -44, 1], [44, -74, 0], [0, -98, 0], [-32, -68, 0], [-10, -30, 0]],
    cuts: [{ from: [20, 92], to: [112, 66], via: [[54, 76], [86, 62]] }, { from: [142, 40], to: [150, -50], via: [[136, 10], [138, -22]] }],
    tins: [0.12, 0.36, 0.6, 0.86], elastic: [0.3, 0.73],
    bends: ['Lamp Bend', 'Sequin Sweep', 'Owl Corner', 'Dream Bend', 'Night Sweep', 'Hush Kink', 'Lullaby'],
  },
  {
    id: 'opera', name: 'Opera Pocket', cloth: 'velvet', width: 13,
    note: 'Down the aisle, round the stage, back up the balcony.',
    pts: [[0, 0, 6], [-6, 58, 6], [-46, 92, 5], [-96, 74, 3], [-142, 96, 2], [-192, 74, 1], [-202, 20, 0], [-166, -18, 0], [-176, -68, 1], [-136, -108, 3], [-88, -76, 5], [-50, -98, 6], [-8, -66, 6]],
    cuts: [{ from: [-140, 96], to: [-202, 14], via: [[-158, 60], [-180, 34]] }, { from: [-170, -36], to: [-96, -82], via: [[-146, -58], [-122, -72]] }],
    tins: [0.09, 0.33, 0.6, 0.83], elastic: [0.25, 0.66],
    bends: ['Aisle Bend', 'Row F', 'Prompt Box', 'Stage Left', 'Footlights', 'Stage Right', 'Trapdoor', 'Wings', 'Curtain Corner', 'Balcony Step', 'Encore'],
  },
  fromPicture({
    id: 'cat', name: "Cat's Cradle", cloth: 'velvet', width: 13.5, note: 'Climb one ear, cross the brow, slide down the other.',
    shape: [[0, 0, 0], [-4, 50, 2], [-10, 104, 5], [4, 140, 8], [36, 118, 8], [72, 98, 6], [116, 98, 6], [152, 118, 8], [184, 140, 8], [198, 104, 5], [192, 50, 3], [186, 0, 1], [162, -48, 0], [120, -72, 0], [92, -62, 0], [62, -74, 0], [20, -48, 0]],
    zips: [[0.07, 0.32], [0.36, 0.69]], tins: [0.09, 0.36, 0.62, 0.92], elastic: [0.33, 0.7],
    bends: ['Left Ear', 'Right Ear', 'Whisker Bend', 'Chin'],
  }),
];
