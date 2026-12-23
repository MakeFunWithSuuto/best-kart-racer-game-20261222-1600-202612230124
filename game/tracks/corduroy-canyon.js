import { fromPicture } from './track-shapes.js';

export const CORDUROY_CANYON = [
  {
    id: 'ridgeback', name: 'Ridgeback Rib', cloth: 'corduroy', width: 13,
    note: 'Up the ribs, over the crest, down through the needle gate.',
    pts: [[0, 0, 0], [-4, 64, 4], [-40, 104, 10], [-92, 100, 15], [-116, 54, 17], [-160, 30, 15], [-206, 52, 11], [-236, 10, 8], [-212, -42, 6], [-156, -52, 6], [-112, -30, 5], [-72, -62, 3], [-30, -84, 1], [-2, -48, 0]],
    cuts: [{ from: [-16, 88], to: [-114, 64], via: [[-46, 74], [-84, 66]] }, { from: [-222, 40], to: [-176, -52], via: [[-198, 14], [-182, -18]] }],
    tins: [0.1, 0.36, 0.58, 0.85], elastic: [0.27, 0.74],
    bends: ['Rib Climb', 'Saddle', 'Needle Gate', 'Overlook', 'Dust Pocket', 'Cactus Kink', 'Long Drop'],
  },
  {
    id: 'buttonmesa', name: 'Button Mesa', cloth: 'corduroy', width: 14,
    note: 'Three hairpins stacked like a cuff.',
    pts: [[0, 0, 0], [0, 70, 2], [28, 108, 4], [70, 90, 6], [74, 34, 7], [100, 2, 8], [136, 24, 10], [142, 82, 12], [176, 112, 12], [214, 84, 10], [214, 20, 7], [196, -44, 4], [140, -72, 2], [70, -70, 1], [12, -60, 0]],
    cuts: [{ from: [8, 92], to: [74, 44], via: [[34, 78], [54, 60]] }, { from: [150, 98], to: [214, 36], via: [[172, 78], [192, 56]] }],
    tins: [0.09, 0.33, 0.6, 0.86], elastic: [0.18, 0.76],
    bends: ['Lower Cuff', 'Middle Cuff', 'Upper Cuff', 'Loose Thread', 'Shank Corner'],
  },
  fromPicture({
    id: 'boot', name: 'Boot Gulch', cloth: 'corduroy', width: 13, note: 'Down the shin, out to the toe, home along the sole.',
    shape: [[0, 0, 2], [0, 66, 6], [2, 118, 10], [36, 146, 13], [80, 134, 13], [92, 88, 10], [94, 42, 7], [124, 16, 5], [170, 12, 4], [204, -14, 3], [200, -58, 1], [160, -78, 0], [112, -66, 0], [72, -78, 0], [30, -86, 0], [2, -48, 1]],
    zips: [[0.09, 0.33], [0.52, 0.75]], tins: [0.1, 0.34, 0.6, 0.92], elastic: [0.3, 0.76],
    bends: ['Top Lace', 'Shin Bend', 'Toecap', 'Heel'],
  }),
];
