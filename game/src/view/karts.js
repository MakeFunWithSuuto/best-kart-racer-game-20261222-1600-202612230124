import * as THREE from 'three';
import { ease } from '../maths.js';
import { spinAngle, tensionOf } from '../kart.js';
import { clothMaterial, sewTogether } from './cloth.js';

/** Builds one stuffed racer and its kart; the thread on the rear bobbin is the seam it sews. */
export function buildKart(racer, felt) {
  const wool = clothMaterial({ vertexColors: true, bumpMap: felt, bumpScale: 1.6, fuzz: 0.5 });
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const add = (parent, parts, at = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(sewTogether(parts), wool);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  add(body, chassis(racer));
  const bobbin = add(body, rearBobbin(racer), [0, 0.92, -1.3]);
  const driver = add(body, [...TORSO(racer), ...HEADS[racer.kind](racer), ...racingCap(racer)], [0, 0.62, -0.28]);
  const wheels = [[-0.86, 0.46, 0.92, 0.46], [0.86, 0.46, 0.92, 0.46], [-0.92, 0.54, -0.86, 0.54], [0.92, 0.54, -0.86, 0.54]].map(([x, y, z, r]) => add(body, buttonWheel(r, Math.sign(x)), [x, y, z]));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.0, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: 0.34, roughness: 0.1, metalness: 0.1, emissive: '#7fd8ff', emissiveIntensity: 0.4 }));
  dome.position.y = 1.1;
  const iron = new THREE.Mesh(sewTogether([
    ['soft', '#e6edf5', [0, 0.5, 0.4], [1.9, 0.35, 2.6]], ['cone', '#e6edf5', [0, 0.5, 3.0], [1.45, 1.1, 0.35], [Math.PI / 2, 0, 0]], ['box', racer.thread, [0, 1.1, 0.2], [1.4, 0.5, 1.8]], ['ring', '#2b2a44', [0, 2.3, -0.2], [1.1, 1.1, 1.4], [0, Math.PI / 2, 0]],
  ]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.35 }));
  iron.castShadow = true;
  const flames = [-0.42, 0.42].map((x) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.2, 12, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -1.1), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    f.position.set(x, 0.62, -1.55);
    body.add(f);
    return f;
  });
  body.add(dome, iron);
  root.scale.setScalar(1.12);
  return { root, body, bobbin, driver, wheels, dome, iron, flames, roll: 0, sway: 0 };
}

function chassis({ thread, dark, nose }) {
  const noses = {
    spool: [['drum', thread, [0, 0.55, 1.42], [0.42, 0.62, 0.42], [0, 0, Math.PI / 2]], ['drum', '#f6dfb4', [-0.68, 0.55, 1.42], [0.56, 0.09, 0.56], [0, 0, Math.PI / 2]], ['drum', '#f6dfb4', [0.68, 0.55, 1.42], [0.56, 0.09, 0.56], [0, 0, Math.PI / 2]]],
    iron: [['cone', '#e6edf5', [0, 0.46, 1.62], [0.78, 0.62, 0.26], [Math.PI / 2, 0, 0]], ['box', thread, [0, 0.72, 1.2], [0.5, 0.24, 0.5]]],
    thimble: [['taper', '#ffd98a', [0, 0.62, 1.42], [0.56, 0.42, 0.56], [Math.PI / 2, 0, 0]], ['dome', '#ffe7b0', [0, 0.62, 1.82], [0.42, 0.26, 0.42], [Math.PI / 2, 0, 0]], ['ring', thread, [0, 0.62, 1.08], [0.52, 0.52, 0.5]]],
  }[nose];
  return [
    ['box', thread, [0, 0.62, 0.1], [0.74, 0.34, 1.4]], ['box', '#fff6df', [0, 0.4, 0.1], [0.82, 0.12, 1.46]], ['box', thread, [0, 0.82, 0.86], [0.52, 0.22, 0.52]],
    ['box', dark, [-0.76, 0.56, -0.02], [0.2, 0.24, 0.66]], ['box', dark, [0.76, 0.56, -0.02], [0.2, 0.24, 0.66]],
    ['box', dark, [0, 1.12, -0.86], [0.52, 0.56, 0.16]], ['ring', '#33304a', [0, 1.16, 0.4], [0.27, 0.27, 0.27], [-0.9, 0, 0]],
    ['ball', '#fffbe6', [-0.4, 0.84, 1.18], 0.14], ['ball', '#fffbe6', [0.4, 0.84, 1.18], 0.14],
    ['drum', '#d8deea', [-0.42, 0.6, -1.5], [0.13, 0.26, 0.13], [Math.PI / 2, 0, 0]], ['drum', '#d8deea', [0.42, 0.6, -1.5], [0.13, 0.26, 0.13], [Math.PI / 2, 0, 0]],
    ...noses,
  ];
}

function rearBobbin({ thread, dark }) {
  const side = [0, 0, Math.PI / 2];
  return [
    ['drum', thread, [0, 0, 0], [0.4, 0.6, 0.4], side], ...[-0.4, -0.2, 0, 0.2, 0.4].map((x) => ['ring', dark, [x, 0, 0], [0.37, 0.37, 0.18], [0, Math.PI / 2, 0]]),
    ['drum', '#fff6df', [-0.66, 0, 0], [0.56, 0.07, 0.56], side], ['drum', '#fff6df', [0.66, 0, 0], [0.56, 0.07, 0.56], side],
    ...[-0.74, 0.74].flatMap((x) => [0, 1, 2, 3].map((k) => ['ball', dark, [x, Math.cos(k * 1.571) * 0.33, Math.sin(k * 1.571) * 0.33], [0.03, 0.1, 0.1]])),
  ];
}

function buttonWheel(r, side) {
  const turn = [0, 0, Math.PI / 2];
  return [
    ['drum', '#2c2a42', [0, 0, 0], [r, 0.2, r], turn], ['ring', '#3a3757', [side * 0.12, 0, 0], [r * 0.86, r * 0.86, 0.7], [0, Math.PI / 2, 0]], ['drum', '#fff6df', [side * 0.17, 0, 0], [r * 0.66, 0.06, r * 0.66], turn],
    ...[0, 1, 2, 3].map((k) => ['ball', '#2c2a42', [side * 0.23, Math.cos(k * 1.571 + 0.785) * r * 0.27, Math.sin(k * 1.571 + 0.785) * r * 0.27], [0.03, r * 0.13, r * 0.13]]),
  ];
}

const TORSO = ({ thread, dark }) => [
  ['box', '#fff6df', [0, 0.62, 0], [0.42, 0.42, 0.34]], ['ring', dark, [0, 1.0, 0], [0.34, 0.34, 0.5], [Math.PI / 2, 0, 0]], ['box', dark, [0.12, 0.78, -0.42], [0.12, 0.3, 0.08], [0.5, 0, 0.2]],
  ['ball', thread, [-0.42, 0.66, 0.3], [0.14, 0.14, 0.36], [0.2, 0.35, 0]], ['ball', thread, [0.42, 0.66, 0.3], [0.14, 0.14, 0.36], [0.2, -0.35, 0]],
];

/** A knitted cap in the racer's thread, so colours read from behind too. */
const racingCap = ({ thread, dark }) => [
  ['dome', thread, [0, 1.5, -0.06], [0.61, 0.55, 0.58], [-0.42, 0, 0]], ['ring', '#fff6df', [0, 1.5, -0.06], [0.56, 0.56, 0.42], [Math.PI / 2 - 0.42, 0, 0]],
  ['ball', '#fff6df', [0, 2.03, -0.28], 0.15], ['box', dark, [0, 1.79, -0.3], [0.09, 0.25, 0.26], [-0.55, 0, 0]],
];

function face(fur, muzzle, eyes = '#1b1a2a', wide = 0.2) {
  return [
    ['ball', fur, [0, 1.48, 0], [0.56, 0.52, 0.52]], ['ball', muzzle, [0, 1.34, 0.42], [0.27, 0.2, 0.2]], ['ball', '#33203a', [0, 1.42, 0.61], [0.08, 0.06, 0.05]],
    ...[-1, 1].flatMap((s) => [['ball', eyes, [s * wide, 1.58, 0.45], [0.1, 0.12, 0.06]], ['ball', '#ffffff', [s * wide + 0.03, 1.62, 0.5], 0.032]]),
  ];
}

const pair = (part) => [-1, 1].map((s) => part(s));

/** Eight heads that read as eight animals in silhouette. */
const HEADS = {
  hare: () => [...face('#fff0cf', '#ffffff'), ...pair((s) => ['ball', '#fff0cf', [s * 0.22, 2.35, -0.05], [0.14, 0.58, 0.1], [-0.12, 0, -s * 0.2]]), ...pair((s) => ['ball', '#ff9fb5', [s * 0.23, 2.35, 0.03], [0.08, 0.44, 0.06], [-0.12, 0, -s * 0.2]])],
  bear: () => [...face('#a8683a', '#f0cf9c'), ...pair((s) => ['ball', '#a8683a', [s * 0.42, 1.92, 0], [0.2, 0.2, 0.12]]), ...pair((s) => ['ball', '#f0cf9c', [s * 0.42, 1.92, 0.08], [0.11, 0.11, 0.07]])],
  mouse: () => [...face('#aeb6c9', '#ffffff'), ...pair((s) => ['ball', '#aeb6c9', [s * 0.55, 1.96, -0.05], [0.38, 0.38, 0.1]]), ...pair((s) => ['ball', '#ffb3c7', [s * 0.55, 1.96, 0.03], [0.26, 0.26, 0.07]])],
  owl: () => [...face('#b48cff', '#ffb02e', '#ffffff', 0.23), ...pair((s) => ['ball', '#1b1a2a', [s * 0.23, 1.58, 0.51], [0.06, 0.08, 0.04]]), ...pair((s) => ['cone', '#7a4fd0', [s * 0.36, 1.99, 0], [0.16, 0.28, 0.12], [0, 0, -s * 0.5]])],
  frog: () => [...face('#7ed957', '#d5f7a8'), ...pair((s) => ['ball', '#7ed957', [s * 0.3, 1.96, 0.14], 0.24]), ...pair((s) => ['ball', '#ffffff', [s * 0.3, 1.99, 0.29], [0.16, 0.16, 0.1]]), ...pair((s) => ['ball', '#1b1a2a', [s * 0.3, 2.0, 0.38], [0.08, 0.1, 0.05]])],
  cat: () => [...face('#4a4560', '#ffffff', '#9dff6a'), ...pair((s) => ['cone', '#4a4560', [s * 0.34, 2.02, 0], [0.22, 0.26, 0.12], [0, 0, -s * 0.25]]), ...pair((s) => ['cone', '#ff9fcf', [s * 0.34, 2.0, 0.07], [0.12, 0.17, 0.08], [0, 0, -s * 0.25]])],
  fox: () => [...face('#ff8a3c', '#fff6df'), ...pair((s) => ['cone', '#ff8a3c', [s * 0.36, 2.06, 0], [0.24, 0.36, 0.13], [0, 0, -s * 0.22]]), ...pair((s) => ['cone', '#3a2440', [s * 0.38, 2.26, 0.01], [0.12, 0.17, 0.12], [0, 0, -s * 0.22]]), ['cone', '#fff6df', [0, 1.36, 0.6], [0.16, 0.2, 0.13], [Math.PI / 2, 0, 0]]],
  elephant: () => [...face('#9fb4d6', '#9fb4d6'), ...pair((s) => ['ball', '#9fb4d6', [s * 0.7, 1.5, -0.05], [0.42, 0.46, 0.1], [0, -s * 0.3, 0]]), ...pair((s) => ['ball', '#ffc4d4', [s * 0.7, 1.5, 0.03], [0.28, 0.32, 0.07], [0, -s * 0.3, 0]]), ['ball', '#9fb4d6', [0, 1.2, 0.66], [0.13, 0.3, 0.13], [-0.5, 0, 0]], ['ball', '#8ba2c8', [0, 0.98, 0.84], [0.12, 0.14, 0.14]]],
};

const FLAME = ['#fff6df', '#ffd23f', '#ff8a1f', '#ff3f9a'];

/** Poses a built kart from its simulation state. */
export function poseKart(model, kart, time, dt) {
  const { root, body, bobbin, driver, wheels, dome, iron, flames } = model;
  const { drift, speed } = kart;
  root.position.set(kart.x, kart.y + 0.04, kart.z);
  root.rotation.y = kart.heading;
  model.slide = ease(model.slide ?? 0, drift.angle, 12, dt);
  model.sway = ease(model.sway, kart.lean, 10, dt);
  model.squash = ease(model.squash ?? 0, kart.air ? 0.12 : 0, 14, dt);
  body.rotation.set(-Math.min(0.1, kart.boost.time > 0 ? 0.1 : 0), -model.slide + spinAngle(kart), model.sway * 0.13);
  body.position.y = kart.rough && speed > 6 ? Math.abs(Math.sin(time * 34 + kart.id)) * 0.09 : Math.sin(time * 26 + kart.id) * 0.012;
  body.scale.set(1 - model.squash * 0.4, 1 + model.squash, 1 - model.squash * 0.4);
  model.roll += (speed * dt) / 0.5;
  wheels.forEach((w, i) => { w.rotation.set(model.roll, i < 2 ? -kart.input.steer * 0.4 + model.slide * 0.8 : 0, 0, 'YXZ'); });
  bobbin.rotation.x = kart.sewing ? model.roll * 1.6 : bobbin.rotation.x;
  driver.rotation.set(-0.05, -kart.lean * 0.3, kart.lean * 0.2);
  dome.visible = kart.shield > 0;
  iron.visible = kart.iron > 0;
  const lit = kart.boost.time > 0 || kart.iron > 0;
  flames.forEach((f, i) => {
    f.visible = lit;
    f.scale.set(1, 1, 0.8 + 0.45 * Math.abs(Math.sin(time * 41 + i * 2)));
    f.material.color.set(FLAME[kart.boost.power > 9 ? 3 : kart.boost.power > 7 ? 2 : 1]);
  });
  root.visible = !(kart.safe > 0 && kart.spin === 0 && Math.floor(time * 14) % 2 === 0);
  return tensionOf(kart);
}
