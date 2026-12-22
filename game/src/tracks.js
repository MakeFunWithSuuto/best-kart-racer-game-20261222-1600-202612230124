export const TRACKS = [ // 12 tracks, 24 hidden zip-cut shortcuts, 6 cloth worlds
  {
    id: 'picnic', name: 'Picnic Hem', cloth: 'gingham', width: 14,
    note: 'Two wide bends and a hairpin round the pond.',
    pts: [[0, 0, 0], [0, 60, 0], [-6, 118, 2], [-48, 150, 5], [-98, 132, 6], [-112, 84, 4], [-82, 48, 2], [-88, 4, 1], [-132, -24, 3], [-134, -78, 5], [-88, -104, 4], [-34, -96, 1], [-4, -56, 0]],
    cuts: [{ from: [-20, 142], to: [-84, 58], via: [[-50, 112], [-66, 84]] }, { from: [-84, 20], to: [-112, -96], via: [[-96, -20], [-98, -62]] }],
    tins: [0.12, 0.38, 0.62, 0.86], elastic: [0.3, 0.72],
  },
  {
    id: 'bunting', name: 'Bunting Lane', cloth: 'gingham', width: 13,
    note: 'A long S under the washing lines.',
    pts: [[0, 0, 0], [2, 58, 1], [30, 104, 3], [84, 112, 6], [112, 72, 8], [92, 26, 6], [104, -22, 4], [150, -48, 3], [156, -104, 2], [108, -134, 1], [56, -112, 1], [26, -72, 0], [2, -46, 0]],
    cuts: [{ from: [46, 112], to: [96, 40], via: [[70, 84], [78, 60]] }, { from: [98, -4], to: [128, -128], via: [[104, -48], [112, -90]] }],
    tins: [0.1, 0.34, 0.6, 0.84], elastic: [0.22, 0.68],
  },
  {
    id: 'ridgeback', name: 'Ridgeback Rib', cloth: 'corduroy', width: 13,
    note: 'Up the ribs, over the crest, down through the needle gate.',
    pts: [[0, 0, 0], [-4, 64, 4], [-40, 104, 10], [-92, 100, 15], [-116, 54, 17], [-160, 30, 15], [-206, 52, 11], [-236, 10, 8], [-212, -42, 6], [-156, -52, 6], [-112, -30, 5], [-72, -62, 3], [-30, -84, 1], [-2, -48, 0]],
    cuts: [{ from: [-16, 88], to: [-114, 64], via: [[-46, 74], [-84, 66]] }, { from: [-222, 40], to: [-176, -52], via: [[-198, 14], [-182, -18]] }],
    tins: [0.1, 0.36, 0.58, 0.85], elastic: [0.27, 0.74],
  },
  {
    id: 'buttonmesa', name: 'Button Mesa', cloth: 'corduroy', width: 14,
    note: 'Three hairpins stacked like a cuff.',
    pts: [[0, 0, 0], [0, 70, 2], [28, 108, 4], [70, 90, 6], [74, 34, 7], [100, 2, 8], [136, 24, 10], [142, 82, 12], [176, 112, 12], [214, 84, 10], [214, 20, 7], [196, -44, 4], [140, -72, 2], [70, -70, 1], [12, -60, 0]],
    cuts: [{ from: [8, 92], to: [74, 44], via: [[34, 78], [54, 60]] }, { from: [150, 98], to: [214, 36], via: [[172, 78], [192, 56]] }],
    tins: [0.09, 0.33, 0.6, 0.86], elastic: [0.18, 0.76],
  },
  {
    id: 'slipway', name: 'Slipway Selvedge', cloth: 'denim', width: 13,
    note: 'Round the harbour, one bend from the satin sea.',
    pts: [[0, 0, 1], [-2, 56, 1], [22, 98, 1], [66, 104, 2], [92, 138, 3], [140, 146, 3], [174, 108, 2], [160, 58, 1], [178, 8, 1], [152, -40, 1], [98, -46, 1], [72, -84, 1], [22, -84, 1], [0, -44, 1]],
    cuts: [{ from: [78, 118], to: [168, 80], via: [[108, 112], [140, 98]] }, { from: [176, 24], to: [84, -62], via: [[144, -6], [112, -30]] }],
    tins: [0.11, 0.37, 0.61, 0.87], elastic: [0.25, 0.7],
  },
  {
    id: 'rivet', name: 'Rivet Wharf', cloth: 'denim', width: 12.5,
    note: 'Tight right-angles between the thread cranes.',
    pts: [[0, 0, 1], [0, 78, 1], [-22, 104, 1], [-74, 104, 2], [-98, 80, 3], [-98, 34, 3], [-122, 10, 3], [-168, 10, 2], [-190, -14, 1], [-190, -66, 1], [-166, -90, 1], [-110, -90, 1], [-86, -66, 1], [-60, -44, 1], [-28, -60, 1], [-4, -44, 1]],
    cuts: [{ from: [-8, 94], to: [-98, 52], via: [[-40, 78], [-72, 62]] }, { from: [-178, 6], to: [-100, -84], via: [[-158, -30], [-132, -58]] }],
    tins: [0.1, 0.35, 0.6, 0.88], elastic: [0.06, 0.5],
  },
  {
    id: 'doily', name: 'Doily Drift', cloth: 'lace', width: 14,
    note: 'Six petals of ice. Every one is a drift.',
    pts: petals(6, 86, 14),
    cuts: [{ from: [50, 32], to: [154, 32], via: [[84, 16], [120, 16]] }, { from: [152, -34], to: [100, -66], via: [[126, -42]] }],
    tins: [0.12, 0.36, 0.62, 0.85], elastic: [0.29, 0.7],
  },
  {
    id: 'icicle', name: 'Icicle Fringe', cloth: 'lace', width: 13,
    note: 'Climb to the tassels, then one long slide home.',
    pts: [[0, 0, 2], [0, 54, 3], [-30, 92, 6], [-34, 142, 10], [-78, 172, 14], [-128, 152, 17], [-134, 100, 17], [-176, 68, 15], [-180, 14, 12], [-136, -14, 10], [-90, 6, 8], [-56, -26, 6], [-62, -76, 4], [-30, -102, 3], [0, -62, 2]],
    cuts: [{ from: [-42, 156], to: [-134, 116], via: [[-72, 134], [-102, 124]] }, { from: [-178, 48], to: [-112, -8], via: [[-154, 34], [-130, 16]] }],
    tins: [0.1, 0.35, 0.6, 0.87], elastic: [0.2, 0.55],
  },
  {
    id: 'moonlit', name: 'Moonlit Nap', cloth: 'velvet', width: 14,
    note: 'Lamps on the left, sequins on the right.',
    pts: [[0, 0, 0], [4, 66, 1], [44, 108, 3], [98, 98, 5], [120, 50, 6], [164, 24, 5], [172, -30, 3], [128, -62, 2], [78, -44, 1], [44, -74, 0], [0, -98, 0], [-32, -68, 0], [-10, -30, 0]],
    cuts: [{ from: [20, 92], to: [112, 66], via: [[54, 76], [86, 62]] }, { from: [142, 40], to: [150, -50], via: [[136, 10], [138, -22]] }],
    tins: [0.12, 0.36, 0.6, 0.86], elastic: [0.3, 0.73],
  },
  {
    id: 'opera', name: 'Opera Pocket', cloth: 'velvet', width: 13,
    note: 'Down the aisle, round the stage, back up the balcony.',
    pts: [[0, 0, 6], [-6, 58, 6], [-46, 92, 5], [-96, 74, 3], [-142, 96, 2], [-192, 74, 1], [-202, 20, 0], [-166, -18, 0], [-176, -68, 1], [-136, -108, 3], [-88, -76, 5], [-50, -98, 6], [-8, -66, 6]],
    cuts: [{ from: [-140, 96], to: [-202, 14], via: [[-158, 60], [-180, 34]] }, { from: [-170, -36], to: [-96, -82], via: [[-146, -58], [-122, -72]] }],
    tins: [0.09, 0.33, 0.6, 0.83], elastic: [0.25, 0.66],
  },
  {
    id: 'kiltpin', name: 'Kilt Pin Pass', cloth: 'tartan', width: 13,
    note: 'Steep, narrow and proud of it.',
    pts: [[0, 0, 0], [6, 60, 5], [48, 94, 11], [52, 144, 16], [96, 172, 20], [144, 148, 22], [146, 96, 20], [118, 54, 16], [142, 10, 12], [128, -40, 8], [78, -52, 5], [50, -92, 2], [10, -84, 0], [-6, -44, 0]],
    cuts: [{ from: [54, 154], to: [148, 112], via: [[82, 142], [114, 128]] }, { from: [140, 26], to: [62, -74], via: [[112, 2], [90, -26], [72, -48]] }],
    tins: [0.1, 0.36, 0.6, 0.86], elastic: [0.08, 0.66],
  },
  {
    id: 'grandhem', name: 'The Grand Hem', cloth: 'tartan', width: 15,
    note: 'The longest seam in the kingdom. Bring thread.',
    pts: [[0, 0, 0], [0, 84, 2], [-34, 134, 5], [-92, 142, 9], [-128, 102, 12], [-176, 92, 13], [-226, 122, 12], [-272, 92, 9], [-270, 36, 7], [-224, 10, 6], [-214, -40, 5], [-250, -82, 4], [-224, -132, 3], [-168, -138, 2], [-128, -98, 2], [-84, -76, 1], [-46, -106, 0], [-6, -72, 0]],
    cuts: [{ from: [-14, 122], to: [-122, 110], via: [[-48, 108], [-86, 102]] }, { from: [-214, -24], to: [-140, -116], via: [[-196, -60], [-172, -92]] }],
    tins: [0.09, 0.3, 0.56, 0.84], elastic: [0.18, 0.62],
  },
];

/** A round doily: `n` scalloped petals, starting on the straight flank of the first. */
function petals(n, radius, scallop) {
  return Array.from({ length: n * 4 }, (_, i) => {
    const a = ((i + 1) / (n * 4)) * Math.PI * 2;
    const r = radius + scallop * Math.cos(n * a);
    return [Math.round(radius + scallop - r * Math.cos(a)), Math.round(r * Math.sin(a)), Math.round(4 - 3 * Math.sin(a))];
  });
}

export const CUPS = [
  { name: 'Thimble Cup', tracks: ['picnic', 'slipway', 'ridgeback'] },
  { name: 'Bobbin Cup', tracks: ['bunting', 'doily', 'moonlit'] },
  { name: 'Scissor Cup', tracks: ['buttonmesa', 'rivet', 'icicle'] },
  { name: 'Golden Needle', tracks: ['kiltpin', 'opera', 'grandhem'] },
];

export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? TRACKS[0];

/** Mirrored tracks flip left and right, so every line has to be learned again. */
export function mirrored(track) {
  const flip = ([x, z, ...rest]) => [-x, z, ...rest];
  return {
    ...track, id: `${track.id}-mirror`, name: `${track.name}, inside out`, pts: track.pts.map(flip),
    cuts: track.cuts.map((c) => ({ from: flip(c.from), to: flip(c.to), via: c.via.map(flip) })),
  };
}
