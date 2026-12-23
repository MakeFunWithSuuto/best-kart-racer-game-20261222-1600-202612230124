import * as THREE from 'three';
import { seededDice } from '../maths.js';
import { SLOT, VERGE, headingOn, pointOn, wrapSlot } from '../tracks/road-geometry.js';
import { bannerTexture, clothMaterial, sewTogether } from './cloth-textures.js';

/** The room these roads are sewn in: a machine as tall as a house straddles the road, and its owner's things stand on the skyline. */

const FOOT = 19; // metres from the middle of the road to the middle of the machine's pillar
const STROKES = 1.6; // how many times a second the needle goes up and down
const ENAMEL = { gingham: '#e8303a', corduroy: '#138f8a', denim: '#ff8a1f', lace: '#ff5f93', velvet: '#ffb81f', tartan: '#c22d3a', satin: '#19a7d8', burlap: '#7a4fd0' };
const SKYLINE = {
  gingham: ['yarn', 'spool', 'cushion'], corduroy: ['spool', 'thimble', 'cushion'], denim: ['thimble', 'yarn', 'spool'], lace: ['thimble', 'yarn', 'cushion'],
  velvet: ['spool', 'yarn', 'thimble'], tartan: ['yarn', 'cushion', 'spool'], satin: ['cushion', 'spool', 'yarn'], burlap: ['thimble', 'cushion', 'yarn'],
};

/** Returns the scenery, the places it takes up, and the parts that move. */
export function furnishRoom(course, cloth, name, ground, felt) {
  const group = new THREE.Group();
  const dice = seededDice(course.length * 13);
  const wool = clothMaterial({ vertexColors: true, bumpMap: felt, bumpScale: 2, fuzz: 0.45 });
  const taken = [];
  const moving = [];
  const spot = machineSpot(course, ground);
  if (spot) {
    const machine = sewingMachine(ENAMEL[name], cloth, wool);
    const [x, y, z] = pointOn(course.main, spot.slot, 0);
    machine.root.position.set(x, y, z);
    machine.root.rotation.y = headingOn(course.main, spot.slot) + (spot.side > 0 ? Math.PI : 0);
    group.add(machine.root);
    const [fx, , fz] = pointOn(course.main, spot.slot, spot.side * FOOT);
    taken.push({ x: fx, z: fz, wide: 12 });
    moving.push(machine);
  }
  for (const kind of SKYLINE[name]) {
    const at = skylineSpot(course, ground, dice, taken);
    if (!at) continue;
    const mesh = new THREE.Mesh(sewTogether(GIANTS[kind](cloth.trees[taken.length % cloth.trees.length])), wool);
    mesh.position.set(at.x, at.y - 2, at.z);
    mesh.rotation.y = dice() * 6.28;
    mesh.castShadow = true;
    group.add(mesh);
    taken.push({ ...at, wide: 24 });
  }
  return { group, taken, moving };
}

/** The needle goes up and down and the wheel turns with it. */
export function runMachine(moving, time) {
  for (const { needle, wheel } of moving) {
    const turn = time * STROKES * Math.PI * 2;
    needle.position.y = 1.3 * Math.cos(turn);
    wheel.rotation.x = turn;
  }
}

/** The straightest stretch with room for the pillar on one side, away from the start and the bunting. */
function machineSpot({ main }, ground) {
  let best = null;
  for (let slot = Math.round(main.count * 0.1); slot < main.count * 0.9; slot += 2) {
    if ([0.2, 0.45, 0.7].some((flags) => Math.abs(slot - flags * main.count) * SLOT < 26)) continue;
    let bend = 0;
    for (let k = -14; k <= 6; k += 2) bend = Math.max(bend, Math.abs(main.bend[wrapSlot(main, slot + k)]));
    for (const side of [-1, 1]) {
      const [x, , z] = pointOn(main, slot, side * FOOT);
      if (ground(x, z).gap < FOOT - main.half - VERGE - 3 || (best && best.bend <= bend)) continue;
      best = { slot, side, bend };
    }
  }
  return best;
}

/** Somewhere off the road but close enough to loom over it. */
function skylineSpot({ main }, ground, dice, taken) {
  for (let tries = 0; tries < 400; tries++) {
    const [x, , z] = pointOn(main, Math.floor(dice() * main.count), (dice() < 0.5 ? -1 : 1) * (main.half + 34 + dice() * 60));
    const { y, gap } = ground(x, z);
    if (gap > 24 && gap < 80 && taken.every((t) => Math.hypot(t.x - x, t.z - z) > 90)) return { x, y, z };
  }
  return null;
}

/** Built with its pillar on the left of the road, so its needle comes down over the middle. */
function sewingMachine(enamel, cloth, wool) {
  const steel = new THREE.MeshStandardMaterial({ color: '#eef3fa', roughness: 0.25, metalness: 0.45 });
  const root = new THREE.Group();
  const thread = cloth.trim[0] === enamel ? '#ffd23f' : cloth.trim[0];
  const body = new THREE.Mesh(sewTogether([
    ['box', enamel, [FOOT, 0.6, 0], [6, 1.6, 8]], ['box', '#fff6df', [FOOT, 2.2, 0], [5.2, 0.4, 7]],
    ['box', enamel, [FOOT, 10.5, 0], [4, 9.6, 4.2]], ['box', enamel, [9, 18.2, 0], [14, 3.6, 3.9]], ['box', enamel, [-1, 15, 0], [4.4, 6.6, 4.4]],
    ['drum', '#fff6df', [-1, 8.6, 0], [1.6, 0.5, 1.6]], ['ring', '#ffd23f', [-1, 9.6, 0], [4.1, 4.1, 3], [Math.PI / 2, 0, 0]],
    ['drum', '#f1d3a0', [10, 22, 0], [2.4, 0.4, 2.4]], ['drum', thread, [10, 24.4, 0], [1.9, 2.2, 1.9]], ['drum', '#f1d3a0', [10, 26.8, 0], [2.4, 0.4, 2.4]],
    ['drum', thread, [4.4, 24.2, 0], [0.13, 5.5, 0.13], [0, 0, Math.PI / 2 - 0.42]], ['ball', '#ffd23f', [-0.8, 22, 0], 0.7],
    ...[-1, 1].flatMap((side) => [
      ['drum', '#fff6df', [FOOT, 14.5, side * 4.2], [2.3, 0.5, 2.3], [Math.PI / 2, 0, 0]], ['drum', '#ffd23f', [FOOT, 14.5, side * 4.7], [1.1, 0.5, 1.1], [Math.PI / 2, 0, 0]],
      ['drum', '#fff6df', [-1, 16.5, side * 4.4], [1.7, 0.5, 1.7], [Math.PI / 2, 0, 0]], ['ball', thread, [-1, 16.5, side * 4.9], 0.8],
      ['ball', '#ffd23f', [FOOT, 7.5, side * 4.1], [1.3, 1.3, 0.5]], ['ball', '#fff6df', [FOOT, 9.6, side * 4.1], [0.8, 0.8, 0.4]], ['ball', '#fff6df', [FOOT, 5.4, side * 4.1], [0.8, 0.8, 0.4]],
    ]),
  ]), wool);
  body.castShadow = body.receiveShadow = true;
  const needle = new THREE.Group();
  needle.add(new THREE.Mesh(sewTogether([['drum', '#ffffff', [-1, 9, 0], [0.5, 1.8, 0.5]], ['cone', '#ffffff', [-1, 7.5, 0], [0.32, 1.5, 0.32], [Math.PI, 0, 0]]]), steel));
  const wheel = new THREE.Group();
  wheel.position.set(FOOT + 5, 17.5, 0);
  wheel.add(new THREE.Mesh(sewTogether([['ring', '#ffffff', [0, 0, 0], [3.2, 3.2, 4], [0, Math.PI / 2, 0]], ['drum', '#ffffff', [0, 0, 0], [0.5, 3, 0.5]], ['drum', '#ffffff', [0, 0, 0], [0.5, 3, 0.5], [Math.PI / 2, 0, 0]]]), steel));
  for (const part of [...needle.children, ...wheel.children]) part.castShadow = true;
  root.add(body, needle, wheel, ...[-1, 1].map(namePlate));
  return { root, needle, wheel };
}

/** The maker's name in gold on both faces of the arm. */
function namePlate(side) {
  const map = bannerTexture(1024, 256, (g, w, h) => {
    g.font = '170px "Bagel Fat One"';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 26;
    g.lineJoin = 'round';
    g.strokeStyle = '#24264f';
    g.fillStyle = '#ffe07a';
    g.strokeText('BOBBIN', w / 2, h / 2);
    g.fillText('BOBBIN', w / 2, h / 2);
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.25), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5 }));
  plate.position.set(9, 18.2, side * 4.1);
  plate.rotation.y = side > 0 ? 0 : Math.PI;
  return plate;
}

/** One turn of yarn round the ball: a ring tipped over, then slid `off` metres along its own axis. */
function wind(colour, tip, turn, off) {
  const axis = new THREE.Vector3(0, 0, off).applyEuler(new THREE.Euler(tip, turn, 0));
  const round = Math.sqrt(18.2 ** 2 - off ** 2);
  return ['ring', new THREE.Color(colour).lerp(new THREE.Color('#ffffff'), off % 8 ? 0.45 : 0.15), [axis.x, 17 + axis.y, axis.z], [round, round, 5], [tip, turn, 0]];
}

const GIANTS = {
  yarn: (colour) => [
    ['ball', colour, [0, 17, 0], 18], ...[[0.35, 0.2], [1.25, 1.3], [2.1, 2.5]].flatMap(([tip, turn]) => [-12, -8, -4, 0, 4, 8, 12].map((off) => wind(colour, tip, turn, off))),
    ['drum', '#f1d3a0', [10, 36, 0], [1.3, 26, 1.3], [0, 0, -0.5]], ['ball', '#e8303a', [23, 59, 0], 3.2], ['drum', '#f1d3a0', [-10, 36, 4], [1.3, 26, 1.3], [0, 0, 0.5]], ['ball', '#19b5f1', [-23, 59, 4], 3.2],
  ],
  spool: (colour) => [
    ['drum', '#f1d3a0', [0, 2, 0], [16, 2.4, 16]], ['drum', colour, [0, 22, 0], [11.5, 18, 11.5]], ...[8, 13, 18, 23, 28, 33].map((y) => ['ring', colour, [0, y, 0], [10.6, 10.6, 8], [Math.PI / 2, 0, 0]]),
    ['drum', '#f1d3a0', [0, 42, 0], [16, 2.4, 16]], ['drum', '#c99a5b', [0, 44.8, 0], [4, 0.6, 4]],
  ],
  cushion: () => [
    ['soft', '#e8303a', [0, 11, 0], [24, 14, 24]], ...[0, 1, 2].map((k) => ['ring', '#ffd23f', [0, 11, 0], [19.6, 11.6, 2], [0, (k * Math.PI) / 3, 0]]), ['ball', '#3fae5a', [0, 24.5, 0], [6, 2, 6]],
    ...[[11, 4, '#ffd23f'], [-8, 10, '#19b5f1'], [2, -12, '#ff4fa3'], [-12, -5, '#74d420'], [8, 12, '#ffffff']].flatMap(([x, z, c]) => [['drum', '#dfe6f0', [x, 29, z], [0.45, 9, 0.45], [z * 0.015, 0, -x * 0.015]], ['ball', c, [x * 1.13, 38, z * 1.13], 2.3]]),
  ],
  thimble: () => [
    ['ring', '#d9e2ee', [0, 1.5, 0], [14, 14, 9], [Math.PI / 2, 0, 0]], ['taper', '#c4d0e0', [0, 18, 0], [14, 18, 14]], ['dome', '#d9e2ee', [0, 35.6, 0], [10.2, 7, 10.2]],
    ...[12, 18, 24, 30].flatMap((y, row) => Array.from({ length: 14 }, (_, k) => { const a = ((k + (row % 2) / 2) / 14) * Math.PI * 2; const r = 14.3 - y * 0.108; return ['ball', '#8fa2bd', [Math.cos(a) * r, y, Math.sin(a) * r], [1, 1.3, 1]]; })),
  ],
};
