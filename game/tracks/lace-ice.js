import { fromPicture, petals } from './track-shapes.js';

export const LACE_ICE = [
  {
    id: 'doily', name: 'Doily Drift', cloth: 'lace', width: 14,
    note: 'Six petals of ice. Every one is a drift.',
    pts: petals(6, 86, 14),
    cuts: [{ from: [50, 32], to: [154, 32], via: [[84, 16], [120, 16]] }, { from: [152, -34], to: [100, -66], via: [[126, -42]] }],
    tins: [0.12, 0.36, 0.62, 0.85], elastic: [0.29, 0.7],
    bends: ['First Petal', 'Pinhole', 'Second Petal', 'Sugar Dip', 'Third Petal', 'Spoon', 'Fourth Petal', 'Saucer', 'Fifth Petal', 'Lace Hole', 'Sixth Petal', 'Crumb Catcher'],
  },
  {
    id: 'icicle', name: 'Icicle Fringe', cloth: 'lace', width: 13,
    note: 'Climb to the tassels, then one long slide home.',
    pts: [[0, 0, 2], [0, 54, 3], [-30, 92, 6], [-34, 142, 10], [-78, 172, 14], [-128, 152, 17], [-134, 100, 17], [-176, 68, 15], [-180, 14, 12], [-136, -14, 10], [-90, 6, 8], [-56, -26, 6], [-62, -76, 4], [-30, -102, 3], [0, -62, 2]],
    cuts: [{ from: [-42, 156], to: [-134, 116], via: [[-72, 134], [-102, 124]] }, { from: [-178, 48], to: [-112, -8], via: [[-154, 34], [-130, 16]] }],
    tins: [0.1, 0.35, 0.6, 0.87], elastic: [0.2, 0.55],
    bends: ['Frost Step', 'Glass Kink', 'Tassel One', 'Tassel Two', 'Tassel Three', 'Snow Lip', 'Sled Bend', 'Long Slide', 'Thaw Corner', 'Drip Hairpin'],
  },
  fromPicture({
    id: 'heart', name: 'Valentine Rink', cloth: 'lace', width: 14, note: 'Two wide lobes and one very sharp point.',
    shape: [[56, -56, 2], [24, -18, 3], [0, 22, 4], [-6, 66, 6], [16, 106, 8], [58, 122, 9], [94, 106, 8], [113, 88, 7], [132, 106, 8], [168, 122, 9], [210, 106, 8], [232, 66, 6], [224, 20, 5], [194, -24, 4], [160, -66, 3], [122, -112, 1], [88, -96, 1]],
    zips: [[0.06, 0.38], [0.41, 0.72]], tins: [0.1, 0.36, 0.64, 0.92], elastic: [0.05, 0.68],
    bends: ['Left Lobe', 'The Notch', 'Right Lobe', 'Arrowhead'],
  }),
];
