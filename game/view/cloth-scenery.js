import * as THREE from 'three';
import { lerp, seededDice, smooth } from '../maths.js';
import { VERGE, pointOn, wrapSlot } from '../tracks/road-geometry.js';
import { RACERS } from '../racers/sixteen-racers.js';
import { clothMaterial, quiltTextures, sewTogether } from './cloth-textures.js';
import { furnishRoom } from './giant-sewing-room.js';

/** Drapes the quilt over the course and dresses it: hills, giant things, trees, crowd, bunting, sky. Returns the scenery and what moves in it. */
export function dressScenery(course, cloth, name, felt) {
  const group = new THREE.Group();
  const dice = seededDice(course.length * 7);
  const ground = groundUnder(course, cloth);
  group.add(quiltHills(course, cloth, name, ground), sky(cloth), cottonClouds(cloth, dice));
  const room = furnishRoom(course, cloth, name, ground, felt);
  group.add(room.group);
  const free = freeSpots(course, ground, dice).filter((p) => room.taken.every((t) => Math.hypot(t.x - p.x, t.z - p.z) > t.wide));
  const wool = clothMaterial({ vertexColors: true, bumpMap: felt, bumpScale: 2, fuzz: 0.55 });
  for (const [kind, share] of Object.entries(PLANTING[name])) {
    const spots = free.splice(0, share);
    group.add(...plant(sewTogether(PROPS[kind], 0.2), wool, spots, kind, cloth, dice));
  }
  group.add(crowd(course, wool, ground, dice), ...buntingArches(course, cloth));
  if (cloth.sea) group.add(satinSea(cloth, ground));
  if (cloth.night) group.add(lampRow(course, cloth, wool));
  return { group, moving: room.moving };
}

const PLANTING = {
  gingham: { pompom: 90, button: 70, spool: 16, cushion: 14, needles: 8 },
  corduroy: { cone: 60, button: 30, spool: 34, cushion: 30, needles: 12 },
  denim: { pompom: 60, spool: 40, button: 40, cushion: 10, needles: 14 },
  lace: { cone: 100, button: 30, cushion: 20, spool: 10, needles: 8 },
  velvet: { pompom: 70, button: 60, spool: 20, cushion: 20, needles: 14 },
  tartan: { cone: 110, pompom: 30, button: 40, cushion: 12, needles: 8 },
  satin: { pompom: 80, button: 60, cushion: 14, spool: 16, needles: 10 },
  burlap: { pompom: 60, cone: 30, spool: 30, button: 50, cushion: 26, needles: 14 },
};

const PROPS = {
  pompom: [
    ['drum', '#b9793f', [0, 1.3, 0], [0.38, 1.4, 0.38]], ['ball', '#ffffff', [0, 4.3, 0], [2.3, 2.2, 2.3]], ['ball', '#ffffff', [1.3, 3.4, 0.5], 1.35], ['ball', '#ffffff', [-1.2, 3.5, -0.5], 1.45], ['ball', '#f2f2f2', [0.2, 6.1, 0.2], 1.3],
  ],
  cone: [
    ['drum', '#a8703c', [0, 0.8, 0], [0.42, 0.9, 0.42]], ['cone', '#e8e8e8', [0, 2.7, 0], [2.4, 1.6, 2.4]], ['cone', '#f4f4f4', [0, 4.4, 0], [1.9, 1.5, 1.9]], ['cone', '#ffffff', [0, 6.0, 0], [1.3, 1.4, 1.3]], ['ball', '#ffd23f', [0, 7.5, 0], 0.36],
  ],
  button: [
    ['drum', '#3c8c46', [0, 0.7, 0], [0.09, 0.8, 0.09]], ['drum', '#ffffff', [0, 1.5, 0.05], [0.8, 0.12, 0.8], [1.15, 0, 0]], ['ring', '#f4f4f4', [0, 1.55, 0.12], [0.62, 0.62, 0.5], [-0.42, 0, 0]],
    ...[[-0.2, 0.16], [0.2, 0.16], [-0.2, -0.16], [0.2, -0.16]].map(([x, y]) => ['ball', '#33304a', [x, 1.55 + y, 0.2 - y * 0.4], 0.1]),
  ],
  spool: [
    ['drum', '#f1d3a0', [0, 0.35, 0], [2, 0.35, 2]], ['drum', '#ffffff', [0, 2.7, 0], [1.45, 2.1, 1.45]], ...[1.2, 1.9, 2.6, 3.3, 4.0].map((y) => ['ring', '#e9e9e9', [0, y, 0], [1.3, 1.3, 1], [Math.PI / 2, 0, 0]]), ['drum', '#f1d3a0', [0, 5.1, 0], [2, 0.35, 2]], ['drum', '#c99a5b', [0, 5.5, 0], [0.5, 0.1, 0.5]],
  ],
  cushion: [
    ['soft', '#ffffff', [0, 1.3, 0], [2.7, 1.7, 2.7]], ['drum', '#ffe9b8', [0, 3.0, 0], [0.42, 0.1, 0.42]],
    ...[[1.2, 0.4], [-0.9, 1.1], [0.2, -1.3], [-1.3, -0.5], [0.9, 1.3]].flatMap(([x, z]) => [['drum', '#dfe6f0', [x, 3.4, z], [0.05, 0.9, 0.05], [z * 0.15, 0, -x * 0.15]], ['ball', '#ffd23f', [x * 1.12, 4.3, z * 1.12], 0.26]]),
  ],
  needles: [
    ['ball', '#ffffff', [0, 2.2, 0], 2.3], ...[0, 0.7, 1.4, 2.1].map((a) => ['ring', '#ececec', [0, 2.2, 0], [1.93, 1.93, 1.1], [a * 0.6, a, 0.4]]),
    ['drum', '#f1d3a0', [1.2, 4.3, 0], [0.16, 4, 0.16], [0, 0, -0.5]], ['ball', '#e8303a', [3.1, 7.8, 0], 0.42], ['drum', '#f1d3a0', [-1.2, 4.3, 0.5], [0.16, 4, 0.16], [0, 0, 0.5]], ['ball', '#19b5f1', [-3.1, 7.8, 0.5], 0.42],
  ],
};

/** Height of the quilt anywhere: hugging the road nearby, rolling into puffs further out. */
function groundUnder(course, cloth) {
  const posts = [];
  for (const road of course.roads) for (let s = 0; s < road.count; s += 2) posts.push([road.x[s], road.z[s], road.y[s], road.half + (road === course.main ? VERGE + 2 : 1.5)]);
  return (x, z) => {
    let gap = Infinity;
    let near = 0;
    let sum = 0;
    let weight = 0;
    for (const [px, pz, py, half] of posts) {
      const d2 = (px - x) ** 2 + (pz - z) ** 2;
      const d = Math.sqrt(d2) - half;
      if (d < gap) { gap = d; near = py; }
      const w = 1 / (d2 * d2 + 1);
      sum += py * w;
      weight += w;
    }
    const roll = 0.5 + 0.5 * Math.sin(x * 0.031 + 1.3) * Math.cos(z * 0.027) + 0.22 * Math.sin(x * 0.071 + z * 0.053);
    const far = cloth.sea ? -7 * smooth(26, 60, gap) : cloth.hill * smooth(14, 85, gap) * roll;
    const y = lerp(near - 1.15, sum / weight - 0.9 + far, smooth(-1, 16, gap));
    return { y: gap < -1 ? near - 1.3 : y, gap };
  };
}

function quiltHills(course, cloth, name, ground) {
  const { main } = course;
  const span = (a) => [Math.min(...a) - 190, Math.max(...a) + 190];
  const [x0, x1] = span(main.x);
  const [z0, z1] = span(main.z);
  const nx = Math.round((x1 - x0) / 4.6);
  const nz = Math.round((z1 - z0) / 4.6);
  const pos = [];
  const uv = [];
  const idx = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(x0, x1, i / nx);
    const z = lerp(z0, z1, j / nz);
    pos.push(x, ground(x, z).y, z);
    uv.push(x / 84, z / 84);
    if (i < nx && j < nz) {
      const a = j * (nx + 1) + i;
      idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const { map, bump } = quiltTextures(cloth, name);
  const mesh = new THREE.Mesh(geo, clothMaterial({ map, bumpMap: bump, bumpScale: 9, fuzz: 0.35 }));
  mesh.receiveShadow = true;
  return mesh;
}

function sky(cloth) {
  const geo = new THREE.SphereGeometry(900, 24, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(cloth.sky[0]) }, low: { value: new THREE.Color(cloth.sky[1]) }, stars: { value: cloth.night ? 1 : 0 } },
    vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 v; uniform vec3 top; uniform vec3 low; uniform float stars;
      float dice(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec3 c = mix(low, top, smoothstep(0.0, 0.55, v.y));
        vec2 q = vec2(atan(v.z, v.x) * 40.0, v.y * 60.0);
        float s = step(0.965, dice(floor(q))) * smoothstep(0.32, 0.0, length(fract(q) - 0.5)) * step(0.05, v.y);
        gl_FragColor = vec4(c + s * stars * 0.9, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'sky';
  const button = new THREE.Mesh(sewTogether([
    ['drum', cloth.night ? '#fff3d0' : '#ffd84a', [0, 0, 0], [46, 4, 46], [Math.PI / 2, 0, 0]], ['ring', cloth.night ? '#ffffff' : '#ffe98f', [0, 0, 4], [38, 38, 12]],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => ['ball', cloth.night ? '#7a5cb0' : '#d98a1c', [x * 10, y * 10, 5], [4.5, 4.5, 2]]),
  ]), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  button.position.set(-330, 210, 640);
  button.lookAt(0, 0, 0);
  mesh.add(button);
  return mesh;
}

function cottonClouds(cloth, dice) {
  const puff = sewTogether([['ball', '#ffffff', [0, 0, 0], [9, 5, 6]], ['ball', '#ffffff', [8, -1, 1], [6, 3.6, 5]], ['ball', '#ffffff', [-8, -1, 0], [7, 4, 5]], ['ball', '#ffffff', [3, 3, 0], [5.5, 4.5, 5]]], 0.06);
  const mesh = new THREE.InstancedMesh(puff, clothMaterial({ vertexColors: true, color: cloth.night ? '#8f7bd0' : '#ffffff', fuzz: 0.2, emissive: cloth.night ? '#8f7bd0' : '#fffaf4', emissiveIntensity: cloth.night ? 0.2 : 0.62, fog: false }), 34);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 34; i++) {
    const a = dice() * Math.PI * 2;
    const r = 230 + dice() * 320;
    const s = 1.2 + dice() * 2.2;
    m.makeRotationY(dice() * 6).scale(new THREE.Vector3(s, s * 0.8, s)).setPosition(Math.cos(a) * r, 78 + dice() * 80, Math.sin(a) * r);
    mesh.setMatrixAt(i, m);
  }
  mesh.frustumCulled = false;
  return mesh;
}

/** Shuffled places beside the road where a prop will not stand in anyone's way. */
function freeSpots(course, ground, dice) {
  const { main } = course;
  const spots = [];
  for (let tries = 0; tries < 2600 && spots.length < 300; tries++) {
    const s = Math.floor(dice() * main.count);
    const side = dice() < 0.5 ? -1 : 1;
    const out = main.half + VERGE + 3.5 + dice() ** 1.8 * 62;
    const [x, , z] = pointOn(main, s, side * out);
    const { y, gap } = ground(x, z);
    if (gap < 1.6 || y < -4.5) continue;
    if (spots.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 30)) continue;
    spots.push({ x, y, z, gap });
  }
  return spots;
}

function plant(geo, material, spots, kind, cloth, dice) {
  if (!spots.length) return [];
  const mesh = new THREE.InstancedMesh(geo, material, spots.length);
  const m = new THREE.Matrix4();
  const colour = new THREE.Color();
  const tints = kind === 'button' || kind === 'spool' || kind === 'needles' ? RACERS.map((r) => r.thread) : kind === 'cushion' ? ['#e8303a', '#ff7aa8', '#f2554a'] : cloth.trees;
  spots.forEach((p, i) => {
    const grow = (kind === 'button' ? 1.2 : 1) * (0.8 + dice() * 0.65) * (p.gap > 24 ? 1.35 : 1);
    m.makeRotationY(dice() * 6.28).scale(new THREE.Vector3(grow, grow, grow)).setPosition(p.x, p.y - 0.15, p.z);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, colour.set(tints[Math.floor(dice() * tints.length)]));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return [mesh];
}

/** Stuffed spectators on two benches along the start straight. */
function crowd(course, wool, ground, dice) {
  const group = new THREE.Group();
  const { main } = course;
  const toy = sewTogether([
    ['box', '#ffffff', [0, 0.55, 0], [0.5, 0.6, 0.42]], ['ball', '#ffffff', [0, 1.45, 0], 0.52], ['ball', '#ffffff', [-0.36, 1.95, 0], [0.2, 0.32, 0.14]], ['ball', '#ffffff', [0.36, 1.95, 0], [0.2, 0.32, 0.14]],
    ['ball', '#1b1a2a', [-0.18, 1.52, 0.47], 0.085], ['ball', '#1b1a2a', [0.18, 1.52, 0.47], 0.085], ['ball', '#fff6df', [0, 1.33, 0.46], [0.2, 0.14, 0.12]],
    ['ball', '#ffffff', [-0.62, 1.15, 0.05], [0.15, 0.42, 0.15], [0, 0, 0.7]], ['ball', '#ffffff', [0.62, 1.15, 0.05], [0.15, 0.42, 0.15], [0, 0, -0.7]],
  ], 0.39);
  const seats = [];
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let k = 0; k < 30; k++) {
    const slot = main.count - 16 + k * 1.05;
    seats.push([slot, side * (main.half + VERGE + 2.4 + row * 1.7), row * 1.05, side]);
  }
  const mesh = new THREE.InstancedMesh(toy, wool, seats.length);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  seats.forEach(([slot, right, up, side], i) => {
    const [x, y, z] = pointOn(main, slot, right);
    const s = wrapSlot(main, Math.floor(slot));
    const face = Math.atan2(main.tx[s], main.tz[s]) + (side * Math.PI) / 2;
    m.makeRotationY(face + (dice() - 0.5) * 0.5).setPosition(x, y + up + 0.1 + dice() * 0.35, z);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(RACERS[Math.floor(dice() * RACERS.length)].thread).lerp(new THREE.Color('#ffffff'), dice() * 0.35));
  });
  mesh.computeBoundingSphere(); // the whole crowd is skipped once the start line is behind you
  group.add(mesh);
  const plank = [];
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let k = 0; k < 8; k++) {
    const slot = main.count - 15 + k * 4;
    const [x, y, z] = pointOn(main, slot, side * (main.half + VERGE + 2.4 + row * 1.7));
    const s = wrapSlot(main, slot);
    plank.push(['cube', row % 2 ? '#e8b46a' : '#f3cb88', [x, y - 0.7 + row * 1.05, z], [0.85, 0.75, 4.1], [0, Math.atan2(main.tx[s], main.tz[s]), 0]]);
  }
  const benches = new THREE.Mesh(sewTogether(plank), wool);
  benches.castShadow = benches.receiveShadow = true;
  group.add(benches);
  return group;
}

/** Strings of triangular flags over the road, hung clear of the camera that follows you. */
function buntingArches(course, cloth) {
  const { main } = course;
  const flags = [];
  const colours = RACERS.map((r) => new THREE.Color(r.thread));
  const poles = [];
  for (const f of [0.045, 0.2, 0.45, 0.7, 0.93]) {
    const s = Math.round(f * main.count);
    const wide = main.half + VERGE + 0.8;
    for (const side of [-1, 1]) {
      const [x, y, z] = pointOn(main, s, side * wide);
      poles.push(['drum', '#fff6df', [x, y + 5.4, z], [0.24, 6.1, 0.24]], ['ball', cloth.trim[0], [x, y + 11.7, z], 0.55]);
    }
    for (let k = 0; k < 17; k++) {
      const t = (k + 0.5) / 17;
      const [x, y, z] = pointOn(main, s, lerp(-wide, wide, t));
      flags.push([x, y + 11.2 - 1.8 * Math.sin(t * Math.PI), z, Math.atan2(main.tx[s], main.tz[s]), k]);
    }
  }
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.72, 0, 0, 0.72, 0, 0, 0, -1.6, 0.1], 3));
  tri.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0.5, -1, 0, 0.5, -1, 0, 0.5, -1], 3));
  const mesh = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }), flags.length);
  const m = new THREE.Matrix4();
  flags.forEach(([x, y, z, h, k], i) => {
    mesh.setMatrixAt(i, m.makeRotationY(h).setPosition(x, y, z));
    mesh.setColorAt(i, colours[k % colours.length]);
  });
  mesh.frustumCulled = false;
  const posts = new THREE.Mesh(sewTogether(poles), clothMaterial({ vertexColors: true }));
  posts.castShadow = true;
  return [mesh, posts];
}

function satinSea(cloth, ground) {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), new THREE.MeshStandardMaterial({ color: cloth.sea, roughness: 0.16, metalness: 0.25 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -3.4;
  sea.receiveShadow = true;
  return sea;
}

/** Fairy lamps along velvet roads: glowing bulbs, no real lights, so they cost nothing. */
function lampRow(course, cloth, wool) {
  const { main } = course;
  const spots = [];
  for (let s = 6; s < main.count; s += 12) for (const side of [-1, 1]) spots.push([s, side]);
  const bulb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }), spots.length);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  const parts = [];
  spots.forEach(([s, side], i) => {
    const [x, y, z] = pointOn(main, s, side * (main.half + VERGE + 1));
    bulb.setMatrixAt(i, m.makeTranslation(x, y + 3.6, z));
    bulb.setColorAt(i, c.set(['#ffe08a', '#ff9fd0', '#8ff0ea'][i % 3]).multiplyScalar(1.6));
    parts.push(['drum', '#fff6df', [x, y + 1.4, z], [0.1, 1.9, 0.1]]);
  });
  bulb.frustumCulled = false;
  const group = new THREE.Group();
  group.add(bulb, new THREE.Mesh(sewTogether(parts), wool));
  return group;
}
