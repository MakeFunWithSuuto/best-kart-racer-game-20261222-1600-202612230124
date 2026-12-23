import * as THREE from 'three';
import { bannerTexture, clothMaterial, sewTogether } from './cloth-textures.js';

/** Button tins to drive through, and every item once it is loose on the road. */
export function buildNotions(course, felt) {
  const group = new THREE.Group();
  const wool = clothMaterial({ vertexColors: true, bumpMap: felt, bumpScale: 1.5, fuzz: 0.5, emissive: '#ffffff', emissiveIntensity: 0.06 });
  const tinShape = tinGeometry();
  const halo = new THREE.MeshBasicMaterial({ color: '#fff3a8', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  const mystery = new THREE.SpriteMaterial({ map: bannerTexture(128, 128, paintMystery), fog: false });
  const tins = course.tins.map((tin) => {
    const mesh = new THREE.Mesh(tinShape, wool);
    mesh.position.set(tin.x, tin.y + 1.35, tin.z);
    mesh.castShadow = true;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.35, 28).rotateX(-Math.PI / 2), halo);
    ring.position.set(tin.x, tin.y + 0.1, tin.z);
    const sign = new THREE.Sprite(mystery);
    sign.position.set(tin.x, tin.y + 3.5, tin.z);
    sign.scale.setScalar(1.9);
    group.add(mesh, ring, sign);
    return { tin, mesh, ring, sign };
  });
  const gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.05, emissive: '#ffffff', emissiveIntensity: 0.05 });
  const shapes = Object.fromEntries(Object.entries(LOOSE).map(([id, make]) => [id, sewTogether(make())]));
  return { group, tins, shapes, gloss, wool, loose: new Map() };
}

/** The mark that floats over a tin: something is in here, drive through to find out what. */
function paintMystery(g, w, h) {
  g.font = '118px "Bagel Fat One", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 20;
  g.strokeStyle = '#24264f';
  g.fillStyle = '#ffd23f';
  g.strokeText('?', w / 2, h / 2 + 4);
  g.fillText('?', w / 2, h / 2 + 4);
}

/** A plump two-tone cube with a cream button on every face. */
function tinGeometry() {
  const faces = [[0, 0, 1, 0, 0], [0, 0, -1, 0, Math.PI], [1, 0, 0, 0, Math.PI / 2], [-1, 0, 0, 0, -Math.PI / 2], [0, 1, 0, -Math.PI / 2, 0]];
  return sewTogether([
    ['box', '#ff3f8e', [0, 0, 0], 0.92], ['box', '#ffd23f', [0, 0, 0], [0.98, 0.24, 0.98]], ['box', '#ffd23f', [0, 0, 0], [0.24, 0.98, 0.98]],
    ...faces.flatMap(([x, y, z, rx, ry]) => {
      const flat = [rx + Math.PI / 2, 0, 0];
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...flat)));
      const e = new THREE.Euler().setFromQuaternion(q);
      const side = y ? [1, 0, 0, 0, 0, 1] : z ? [1, 0, 0, 0, 1, 0] : [0, 0, 1, 0, 1, 0];
      return [
        ['drum', '#fffaf0', [x * 0.95, y * 0.95, z * 0.95], [0.6, 0.08, 0.6], [e.x, e.y, e.z]],
        ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ['ball', '#33304a', [x * 1.04 + 0.19 * (a * side[0] + b * side[3]), y * 1.04 + 0.19 * (a * side[1] + b * side[4]), z * 1.04 + 0.19 * (a * side[2] + b * side[5])], 0.1]),
      ];
    }),
  ]);
}

const LOOSE = {
  pin: () => [['cone', '#eef3fa', [0, 0, 1.3], [0.16, 1.0, 0.16], [Math.PI / 2, 0, 0]], ['drum', '#eef3fa', [0, 0, -0.3], [0.13, 0.9, 0.13], [Math.PI / 2, 0, 0]], ['ball', '#ff2f3f', [0, 0, -1.3], 0.5]],
  moth: () => [
    ['ball', '#8b6a4a', [0, 0, 0], [0.32, 0.32, 0.8]], ['ball', '#ffcf5a', [-0.95, 0.25, 0.25], [0.95, 0.08, 0.68], [0, 0.3, -0.5]], ['ball', '#ffcf5a', [0.95, 0.25, 0.25], [0.95, 0.08, 0.68], [0, -0.3, 0.5]],
    ['ball', '#ff8a3c', [-0.7, 0.12, -0.55], [0.6, 0.07, 0.45], [0, -0.4, -0.4]], ['ball', '#ff8a3c', [0.7, 0.12, -0.55], [0.6, 0.07, 0.45], [0, 0.4, 0.4]], ['ball', '#ff2f3f', [-0.16, 0.16, 0.72], 0.14], ['ball', '#ff2f3f', [0.16, 0.16, 0.72], 0.14],
  ],
  yarn: () => [['ball', '#ff4f6e', [0, 0.7, 0], 1.45], ...[0, 0.8, 1.6, 2.4].map((a) => ['ring', '#ff9aac', [0, 0.7, 0], [1.24, 1.24, 0.8], [a, a * 0.7, 0.3]])],
  beads: () => [['ball', '#27d3e8', [0, 0, 0], 0.72], ['ball', '#ff5fae', [0.75, -0.1, 0.35], 0.5], ['ball', '#ffd23f', [-0.5, -0.12, 0.62], 0.46]],
};

/** Spins the tins, hides the taken ones and matches one mesh to each loose item. */
export function syncNotions(notions, race, time) {
  const { group, tins, shapes, gloss, wool, loose } = notions;
  tins.forEach(({ tin, mesh, ring, sign }, i) => {
    const grown = tin.back > 0 ? Math.max(0, 1 - tin.back * 2.5) : 1;
    mesh.visible = ring.visible = sign.visible = grown > 0;
    mesh.scale.setScalar(grown);
    mesh.rotation.y = time * 1.5 + i * 0.5;
    mesh.position.y = tin.y + 1.4 + Math.sin(time * 2.6 + i) * 0.16;
  });
  for (const shot of race.shots) {
    if (loose.has(shot)) continue;
    const mesh = new THREE.Mesh(shapes[shot.type], shot.type === 'yarn' ? wool : gloss);
    mesh.castShadow = true;
    group.add(mesh);
    loose.set(shot, mesh);
  }
  for (const [shot, mesh] of loose) {
    if (!race.shots.includes(shot)) {
      group.remove(mesh);
      loose.delete(shot);
      continue;
    }
    const before = mesh.position.clone();
    const float = { pin: 1.0, moth: 1.7 + Math.sin(time * 9) * 0.22, yarn: 0.75, beads: 0.6 }[shot.type];
    mesh.position.set(shot.x, shot.y + float, shot.z);
    const step = mesh.position.clone().sub(before);
    if (shot.pace && step.lengthSq() > 1e-4) mesh.rotation.y = Math.atan2(step.x, step.z);
    if (shot.type === 'yarn') mesh.rotation.x = time * 9;
    if (shot.type === 'moth') mesh.rotation.z = Math.sin(time * 22) * 0.35;
  }
}
