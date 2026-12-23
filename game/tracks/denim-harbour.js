import { fromPicture } from './track-shapes.js';

export const DENIM_HARBOUR = [
  {
    id: 'slipway', name: 'Slipway Selvedge', cloth: 'denim', width: 13,
    note: 'Round the harbour, one bend from the satin sea.',
    pts: [[0, 0, 1], [-2, 56, 1], [22, 98, 1], [66, 104, 2], [92, 138, 3], [140, 146, 3], [174, 108, 2], [160, 58, 1], [178, 8, 1], [152, -40, 1], [98, -46, 1], [72, -84, 1], [22, -84, 1], [0, -44, 1]],
    cuts: [{ from: [78, 118], to: [168, 80], via: [[108, 112], [140, 98]] }, { from: [176, 24], to: [84, -62], via: [[144, -6], [112, -30]] }],
    tins: [0.11, 0.37, 0.61, 0.87], elastic: [0.25, 0.7],
    bends: ['Gull Bend', 'Cleat', 'Mooring Left', 'Lighthouse', 'Crab Kink', 'Net Loft', 'Tar Barrel', 'Buoy', 'Harbour Elbow'],
  },
  {
    id: 'rivet', name: 'Rivet Wharf', cloth: 'denim', width: 12.5,
    note: 'Tight right-angles between the thread cranes.',
    pts: [[0, 0, 1], [0, 78, 1], [-22, 104, 1], [-74, 104, 2], [-98, 80, 3], [-98, 34, 3], [-122, 10, 3], [-168, 10, 2], [-190, -14, 1], [-190, -66, 1], [-166, -90, 1], [-110, -90, 1], [-86, -66, 1], [-60, -44, 1], [-28, -60, 1], [-4, -44, 1]],
    cuts: [{ from: [-8, 94], to: [-98, 52], via: [[-40, 78], [-72, 62]] }, { from: [-178, 6], to: [-100, -84], via: [[-158, -30], [-132, -58]] }],
    tins: [0.1, 0.35, 0.6, 0.88], elastic: [0.06, 0.5],
    bends: ['Crane One', 'Crane Two', 'Cargo Hook', 'Copper Corner', 'Hammer Bend', 'Anvil', 'Bollard', 'Tide Gate'],
  },
  fromPicture({
    id: 'fish', name: 'Kipper Quay', cloth: 'denim', width: 13, note: 'Two narrow gills, one long belly.',
    shape: [[0, 0, 1], [6, 52, 1], [-12, 92, 2], [-48, 86, 2], [-76, 52, 2], [-114, 74, 3], [-166, 94, 4], [-222, 78, 4], [-262, 34, 3], [-262, -14, 2], [-222, -56, 1], [-168, -72, 1], [-114, -58, 1], [-76, -30, 1], [-46, -66, 1], [-10, -76, 1], [8, -42, 1]],
    zips: [[0.05, 0.21], [0.34, 0.65]], tins: [0.12, 0.36, 0.6, 0.93], elastic: [0.28, 0.66],
    bends: ['Tail Fluke', 'Gill Bend', 'Belly Dip', 'Lower Gill', 'Rudder Fin'],
  }),
];
