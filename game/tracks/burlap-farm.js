import { fromPicture } from './track-shapes.js';

export const BURLAP_FARM = [
  {
    id: 'snail', name: 'Snail Stitch', cloth: 'burlap', width: 13, note: 'Over the shell, under the horns, along the foot.',
    shape: [[150, -56, 0], [92, -58, 0], [30, -56, 0], [-34, -54, 1], [-76, -26, 2], [-78, 22, 4], [-96, 66, 6], [-72, 92, 7], [-42, 62, 6], [-14, 34, 5], [16, 58, 7], [52, 106, 11], [106, 120, 13], [156, 94, 11], [176, 46, 8], [186, 2, 5], [222, -18, 3], [230, -50, 1], [198, -66, 0]],
    zips: [[0.18, 0.44], [0.53, 0.81]], tins: [0.1, 0.36, 0.62, 0.92], elastic: [0.15, 0.76],
    bends: ['Horn Base', 'Horn Tip', 'Neck Dip', 'Shell Rim', 'Tail Curl'],
  },
  {
    id: 'pear', name: 'Windfall Pear', cloth: 'burlap', width: 14, note: 'Wide at the bottom, narrow at the top, bruised all over.',
    shape: [[0, 0, 0], [4, 48, 2], [36, 86, 5], [50, 130, 8], [70, 170, 11], [108, 182, 12], [136, 156, 10], [142, 116, 8], [168, 76, 5], [186, 26, 2], [172, -34, 1], [134, -64, 0], [98, -50, 0], [62, -68, 0], [20, -50, 0]],
    zips: [[0.16, 0.44], [0.47, 0.82]], tins: [0.08, 0.36, 0.6, 0.92], elastic: [0.33, 0.56],
    bends: ['Stalk Bend', 'Bruise', 'Windfall Turn'],
  },
  {
    id: 'key', name: 'Barn Key', cloth: 'burlap', width: 12.5, note: 'A long shaft, a round bow and two teeth that bite.',
    shape: [[0, 0, 1], [0, 68, 2], [-28, 104, 4], [-44, 148, 6], [-18, 190, 8], [28, 204, 9], [72, 188, 8], [96, 146, 6], [80, 102, 4], [54, 70, 3], [54, 34, 2], [92, 20, 2], [98, -14, 1], [58, -28, 1], [58, -62, 0], [98, -76, 0], [92, -114, 0], [42, -122, 0], [4, -96, 0], [0, -48, 0]],
    zips: [[0.2, 0.48], [0.72, 0.89]], tins: [0.08, 0.36, 0.62, 0.92], elastic: [0.05, 0.46],
    bends: ['Bow Left', 'Bow Right', 'Collar', 'First Tooth', 'Keyhole', 'Second Tooth'],
  },
].map(fromPicture);
