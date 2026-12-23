import { GINGHAM_MEADOW } from './gingham-meadow.js';
import { CORDUROY_CANYON } from './corduroy-canyon.js';
import { DENIM_HARBOUR } from './denim-harbour.js';
import { LACE_ICE } from './lace-ice.js';
import { VELVET_NIGHT } from './velvet-night.js';
import { TARTAN_HIGHLANDS } from './tartan-highlands.js';
import { SATIN_LAGOON } from './satin-lagoon.js';
import { BURLAP_FARM } from './burlap-farm.js';

/** 24 tracks, three in each of 8 cloth worlds, every one with two zip cuts. */
export const TRACKS = [
  ...GINGHAM_MEADOW, ...CORDUROY_CANYON, ...DENIM_HARBOUR, ...LACE_ICE,
  ...VELVET_NIGHT, ...TARTAN_HIGHLANDS, ...SATIN_LAGOON, ...BURLAP_FARM,
];

export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? TRACKS[0];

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
