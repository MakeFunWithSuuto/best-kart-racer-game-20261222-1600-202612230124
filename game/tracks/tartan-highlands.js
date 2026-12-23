import { fromPicture } from './track-shapes.js';

export const TARTAN_HIGHLANDS = [
  {
    id: 'kiltpin', name: 'Kilt Pin Pass', cloth: 'tartan', width: 13,
    note: 'Steep, narrow and proud of it.',
    pts: [[0, 0, 0], [6, 60, 5], [48, 94, 11], [52, 144, 16], [96, 172, 20], [144, 148, 22], [146, 96, 20], [118, 54, 16], [142, 10, 12], [128, -40, 8], [78, -52, 5], [50, -92, 2], [10, -84, 0], [-6, -44, 0]],
    cuts: [{ from: [54, 154], to: [148, 112], via: [[82, 142], [114, 128]] }, { from: [140, 26], to: [62, -74], via: [[112, 2], [90, -26], [72, -48]] }],
    tins: [0.1, 0.36, 0.6, 0.86], elastic: [0.08, 0.66],
    bends: ['Brae Foot', "Piper's Bend", 'Loch Sweep', 'Heather Bend', 'Cairn Kink', 'Summit Pin', 'Sheep Bend', 'Stile Corner', 'Burn Bend', 'Sporran'],
  },
  {
    id: 'grandhem', name: 'The Grand Hem', cloth: 'tartan', width: 15,
    note: 'The longest seam in the kingdom. Bring thread.',
    pts: [[0, 0, 0], [0, 84, 2], [-34, 134, 5], [-92, 142, 9], [-128, 102, 12], [-176, 92, 13], [-226, 122, 12], [-272, 92, 9], [-270, 36, 7], [-224, 10, 6], [-214, -40, 5], [-250, -82, 4], [-224, -132, 3], [-168, -138, 2], [-128, -98, 2], [-84, -76, 1], [-46, -106, 0], [-6, -72, 0]],
    cuts: [{ from: [-14, 122], to: [-122, 110], via: [[-48, 108], [-86, 102]] }, { from: [-214, -24], to: [-140, -116], via: [[-196, -60], [-172, -92]] }],
    tins: [0.09, 0.3, 0.56, 0.84], elastic: [0.18, 0.62],
    bends: ['Bracken', 'Long Pleat', 'Castle Bend', 'Moat', 'Drawbridge', 'Kiln Corner', 'Ploughman', 'Oat Bend', 'Mill Kink', 'Home Hem'],
  },
  fromPicture({
    id: 'crown', name: 'Crown of Threads', cloth: 'tartan', width: 13, note: 'Three points, three hairpins, no mercy.',
    shape: [[0, 0, 2], [-8, 58, 6], [-12, 106, 10], [12, 122, 12], [36, 82, 11], [62, 62, 11], [80, 96, 14], [106, 134, 17], [132, 96, 14], [152, 62, 11], [178, 82, 11], [202, 122, 12], [226, 106, 10], [222, 56, 7], [216, 2, 4], [206, -44, 2], [160, -60, 1], [106, -52, 1], [52, -60, 1], [8, -40, 1]],
    zips: [[0.15, 0.33], [0.46, 0.74]], tins: [0.08, 0.34, 0.62, 0.92], elastic: [0.6, 0.8],
    bends: ['West Point', 'Ruby Dip', 'High Point', 'Emerald Dip', 'East Point', 'Velvet Corner', 'Ermine Bend'],
  }),
];
