const SURVEYED = [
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
  {
    id: 'doily', name: 'Doily Drift', cloth: 'lace', width: 14,
    note: 'Six petals of ice. Every one is a drift.',
    pts: rounds(6, 86, 14),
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
];

/**
 * Tracks drawn as pictures, the way you see them on the map: [metres right, metres up, height].
 * `zips` are the two hidden cuts, as shares of the lap where each leaves and rejoins the road.
 */
const DRAWN = [
  {
    id: 'mitten', name: 'The Mitten', cloth: 'gingham', width: 14, note: 'Round the fingers, then dare the crook of the thumb.',
    shape: [[0, 0, 0], [0, 60, 1], [4, 112, 3], [32, 152, 5], [80, 160, 6], [118, 134, 6], [124, 92, 5], [138, 70, 4], [168, 92, 4], [196, 84, 3], [200, 52, 2], [172, 22, 2], [138, -4, 1], [120, -44, 1], [92, -82, 0], [50, -90, 0], [14, -80, 0], [0, -46, 0]],
    zips: [[0.06, 0.39], [0.45, 0.65]], tins: [0.1, 0.36, 0.62, 0.92], elastic: [0.05, 0.72],
    bends: ['Fingertips', 'Thumb Crook', 'Thumb Tip', 'Wrist', 'Cuff Turn'],
  },
  {
    id: 'boot', name: 'Boot Gulch', cloth: 'corduroy', width: 13, note: 'Down the shin, out to the toe, home along the sole.',
    shape: [[0, 0, 2], [0, 66, 6], [2, 118, 10], [36, 146, 13], [80, 134, 13], [92, 88, 10], [94, 42, 7], [124, 16, 5], [170, 12, 4], [204, -14, 3], [200, -58, 1], [160, -78, 0], [112, -66, 0], [72, -78, 0], [30, -86, 0], [2, -48, 1]],
    zips: [[0.09, 0.33], [0.52, 0.75]], tins: [0.1, 0.34, 0.6, 0.92], elastic: [0.3, 0.76],
    bends: ['Top Lace', 'Shin Bend', 'Toecap', 'Heel'],
  },
  {
    id: 'fish', name: 'Kipper Quay', cloth: 'denim', width: 13, note: 'Two narrow gills, one long belly.',
    shape: [[0, 0, 1], [6, 52, 1], [-12, 92, 2], [-48, 86, 2], [-76, 52, 2], [-114, 74, 3], [-166, 94, 4], [-222, 78, 4], [-262, 34, 3], [-262, -14, 2], [-222, -56, 1], [-168, -72, 1], [-114, -58, 1], [-76, -30, 1], [-46, -66, 1], [-10, -76, 1], [8, -42, 1]],
    zips: [[0.05, 0.21], [0.34, 0.65]], tins: [0.12, 0.36, 0.6, 0.93], elastic: [0.28, 0.66],
    bends: ['Tail Fluke', 'Gill Bend', 'Belly Dip', 'Lower Gill', 'Rudder Fin'],
  },
  {
    id: 'heart', name: 'Valentine Rink', cloth: 'lace', width: 14, note: 'Two wide lobes and one very sharp point.',
    shape: [[56, -56, 2], [24, -18, 3], [0, 22, 4], [-6, 66, 6], [16, 106, 8], [58, 122, 9], [94, 106, 8], [113, 88, 7], [132, 106, 8], [168, 122, 9], [210, 106, 8], [232, 66, 6], [224, 20, 5], [194, -24, 4], [160, -66, 3], [122, -112, 1], [88, -96, 1]],
    zips: [[0.06, 0.38], [0.41, 0.72]], tins: [0.1, 0.36, 0.64, 0.92], elastic: [0.05, 0.68],
    bends: ['Left Lobe', 'The Notch', 'Right Lobe', 'Arrowhead'],
  },
  {
    id: 'cat', name: "Cat's Cradle", cloth: 'velvet', width: 13.5, note: 'Climb one ear, cross the brow, slide down the other.',
    shape: [[0, 0, 0], [-4, 50, 2], [-10, 104, 5], [4, 140, 8], [36, 118, 8], [72, 98, 6], [116, 98, 6], [152, 118, 8], [184, 140, 8], [198, 104, 5], [192, 50, 3], [186, 0, 1], [162, -48, 0], [120, -72, 0], [92, -62, 0], [62, -74, 0], [20, -48, 0]],
    zips: [[0.07, 0.32], [0.36, 0.69]], tins: [0.09, 0.36, 0.62, 0.92], elastic: [0.33, 0.7],
    bends: ['Left Ear', 'Right Ear', 'Whisker Bend', 'Chin'],
  },
  {
    id: 'crown', name: 'Crown of Threads', cloth: 'tartan', width: 13, note: 'Three points, three hairpins, no mercy.',
    shape: [[0, 0, 2], [-8, 58, 6], [-12, 106, 10], [12, 122, 12], [36, 82, 11], [62, 62, 11], [80, 96, 14], [106, 134, 17], [132, 96, 14], [152, 62, 11], [178, 82, 11], [202, 122, 12], [226, 106, 10], [222, 56, 7], [216, 2, 4], [206, -44, 2], [160, -60, 1], [106, -52, 1], [52, -60, 1], [8, -40, 1]],
    zips: [[0.15, 0.33], [0.46, 0.74]], tins: [0.08, 0.34, 0.62, 0.92], elastic: [0.6, 0.8],
    bends: ['West Point', 'Ruby Dip', 'High Point', 'Emerald Dip', 'East Point', 'Velvet Corner', 'Ermine Bend'],
  },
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
    shape: rounds(5, 92, 26).map(([x, z, y]) => [-x, z, y - 1]),
    zips: [[0.23, 0.46], [0.63, 0.87]], tins: [0.12, 0.36, 0.62, 0.92], elastic: [0.28, 0.72],
    bends: ['Arm One', 'Tide Pool', 'Arm Two', 'Shell Pit', 'Arm Three', 'Kelp Dip', 'Arm Four', 'Sand Bar', 'Arm Five', 'Drowned Bend'],
  },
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
];

/** Turns a picture into survey points. The map shows right as minus x. */
const survey = ({ shape, ...track }) => {
  const [right, up] = shape[0];
  return { ...track, cuts: [], pts: shape.map(([r, u, y]) => [right - r, u - up, y]) };
};

export const TRACKS = [...SURVEYED, ...DRAWN.map(survey)]; // 24 tracks, 48 zip cuts, 8 cloth worlds

/** A round doily: `n` scalloped petals, starting on the straight flank of the first. */
function rounds(n, radius, scallop) {
  return Array.from({ length: n * 4 }, (_, i) => {
    const a = ((i + 1) / (n * 4)) * Math.PI * 2;
    const r = radius + scallop * Math.cos(n * a);
    return [Math.round(radius + scallop - r * Math.cos(a)), Math.round(r * Math.sin(a)), Math.round(4 - 3 * Math.sin(a))];
  });
}

export const CUPS = [ // 8 cups of three rounds
  { name: 'Thimble Cup', tracks: ['mitten', 'slipway', 'ridgeback'] },
  { name: 'Bobbin Cup', tracks: ['bunting', 'heart', 'moonlit'] },
  { name: 'Button Cup', tracks: ['bow', 'boot', 'picnic'] },
  { name: 'Ribbon Cup', tracks: ['fish', 'pear', 'doily'] },
  { name: 'Scissor Cup', tracks: ['buttonmesa', 'teapot', 'cat'] },
  { name: 'Bodkin Cup', tracks: ['snail', 'rivet', 'starfish'] },
  { name: 'Selvedge Cup', tracks: ['icicle', 'key', 'crown'] },
  { name: 'Golden Needle', tracks: ['kiltpin', 'opera', 'grandhem'] },
];

export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? TRACKS[0];

/** Mirrored tracks flip left and right, so every line has to be learned again. */
export function mirrored(track) {
  const flip = ([x, z, ...rest]) => [-x, z, ...rest];
  return {
    ...track, id: `${track.id}-mirror`, name: `${track.name}, inside out`, pts: track.pts.map(flip),
    zips: track.zips, bends: track.bends,
    cuts: track.cuts.map((c) => ({ from: flip(c.from), to: flip(c.to), via: c.via.map(flip) })),
  };
}
