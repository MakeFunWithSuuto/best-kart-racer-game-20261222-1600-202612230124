import * as THREE from 'three';
import { clothMaterial, sewTogether } from './cloth-textures.js';
import { blocksOf } from '../tracks/road-tricks.js';
import { headingOn, pointOn } from '../tracks/road-geometry.js';

const UP = Math.PI / 2;
const WHEEL = 2; // metres from the middle of a Runaway Button to its rim

/** Each trick faces the karts coming at it, in colours no road uses. */
const SHAPES = {
  button: () => [
    ['drum', '#ff3f8e', [0, 0, 0], [WHEEL, 0.32, WHEEL], [UP, 0, 0]], ['ring', '#fff6df', [0, 0, 0.3], [1.72, 1.72, 0.7]], ['ring', '#fff6df', [0, 0, -0.3], [1.72, 1.72, 0.7]],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => ['drum', '#24264f', [x * 0.55, y * 0.55, 0], [0.32, 0.36, 0.32], [UP, 0, 0]]),
  ],
  cushion: () => [
    ['ball', '#e8303a', [0, 1.5, 0], [2.2, 1.5, 2.2]], ...[0, 1, 2, 3].map((i) => ['ring', '#ffc91f', [0, 1.5, 0], [2.14, 1.46, 0.5], [0, (i * Math.PI) / 4, 0]]),
    ['ball', '#3aa84a', [0, 2.95, 0], [0.9, 0.22, 0.9]],
    ...[[0.9, 0.5, '#19b5f1'], [-1, 0.3, '#ffffff'], [0.2, -0.9, '#ff4fa3'], [-0.4, 1, '#ffc91f']].flatMap(([x, z, c]) => [['drum', '#eef3fa', [x * 1.15, 3.1, z * 1.15], [0.07, 0.7, 0.07], [z * 0.3, 0, -x * 0.3]], ['ball', c, [x * 1.35, 3.8, z * 1.35], 0.3]]),
  ],
  shears: () => [
    ['cone', '#eef3fa', [0, 0.7, 0], [1.1, 4, 0.22], [0, 0, UP]], ['cone', '#b9c6da', [0.3, 0.45, 0.1], [0.8, 3.8, 0.3], [0, 0, UP]],
    ['ball', '#ffc91f', [3.6, 0.8, 0], 0.55], ['ring', '#ff7a1a', [6.2, 1.5, 0], [1.7, 1.3, 1.5]], ['drum', '#ff7a1a', [4.4, 1, 0], [0.34, 0.8, 0.34], [0, 0, UP]],
  ],
  pins: () => [['drum', '#eef3fa', [0, 1.4, 0], [0.24, 1.6, 0.24]], ['ball', '#ff3f8e', [0, 3.1, 0], 0.95], ['ball', '#ffffff', [-0.3, 3.45, -0.72], 0.22]],
};

/** Puts every trick on its road, over a striped mat you can see from far off. */
export function hangTricks(course, felt) {
  const group = new THREE.Group();
  const cloth = clothMaterial({ vertexColors: true, bumpMap: felt, bumpScale: 1.2, fuzz: 0.4, emissive: '#ffffff', emissiveIntensity: 0.06 });
  const { main } = course;
  const tricks = course.tricks.map((trick) => {
    group.add(warningMat(main, trick.slot));
    const shape = sewTogether(SHAPES[trick.type]());
    const meshes = blocksOf(trick, 0, main.half).map((block) => {
      const mesh = new THREE.Mesh(shape, cloth);
      mesh.castShadow = true;
      mesh.rotation.y = headingOn(main, trick.slot) + (block.right > 0 && trick.type === 'shears' ? Math.PI : 0);
      group.add(mesh);
      return mesh;
    });
    return { trick, meshes };
  });
  return { group, tricks, main };
}

/** Marigold and ink stripes, hem to hem. */
function warningMat(main, slot) {
  const at = [];
  const colour = [];
  const index = [];
  const n = 12;
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    c.set(i % 2 ? '#ffc91f' : '#24264f');
    const [a, b] = [i, i + 1].map((k) => (k / n - 0.5) * 2 * main.half);
    for (const [s, r] of [[-1.1, a], [-1.1, b], [1.1, b], [1.1, a]]) {
      const p = pointOn(main, slot + s, r);
      at.push(p[0], p[1] + 0.07, p[2]);
      colour.push(c.r, c.g, c.b);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mat = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  mat.receiveShadow = true;
  return mat;
}

/** Moves every trick to where the race says it is at `time`. */
export function moveTricks({ tricks, main }, time) {
  for (const { trick, meshes } of tricks) {
    blocksOf(trick, time, main.half).forEach((block, i) => {
      const mesh = meshes[i];
      const [x, y, z] = pointOn(main, trick.slot, block.right);
      const rolls = trick.type === 'button';
      mesh.position.set(x, y + block.up + (rolls ? WHEEL : 0), z);
      if (rolls) mesh.rotation.z = block.right / WHEEL; // turns as far as it travels
      if (trick.type === 'cushion') mesh.scale.y = block.up > 0 ? 1.06 : 0.86;
    });
  }
}
