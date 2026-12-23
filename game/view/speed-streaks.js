import * as THREE from 'three';
import { ease } from '../maths.js';

const COUNT = 90;

/** Loose threads hanging in the air. Standing still you never see them; at speed they stretch into streaks. */
export function hangStreaks() {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.075, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, fog: false }), COUNT);
  mesh.frustumCulled = false;
  mesh.userData = { rush: 0, spots: Array.from({ length: COUNT }, (_, i) => ({ side: (i % 2 ? 1 : -1) * (3.4 + ((i * 7.3) % 9)), up: 0.3 + ((i * 3.7) % 5.2), along: (i * 11.9) % 60 })) };
  return mesh;
}

/** Slides the threads past the camera and stretches them with the kart's speed. */
export function rushPast(mesh, kart, dt) {
  const data = mesh.userData;
  const boosting = kart.boost.time > 0 || kart.iron > 0 || kart.neat.time > 0 || kart.magnet > 0;
  const want = kart.spin > 0 ? 0 : Math.max(0, (kart.speed - 22) / 12) * (boosting ? 1.5 : 0.7);
  data.rush = ease(data.rush, Math.min(1.3, want), 6, dt);
  mesh.material.opacity = 0.8 * Math.min(1, data.rush);
  mesh.visible = data.rush > 0.05;
  if (!mesh.visible) return;
  const sin = Math.sin(kart.heading);
  const cos = Math.cos(kart.heading);
  const m = new THREE.Matrix4();
  const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), kart.heading);
  data.spots.forEach((s, i) => {
    s.along -= kart.speed * dt * 0.9;
    if (s.along < -6) s.along += 60;
    const reach = s.along;
    m.compose(new THREE.Vector3(kart.x + sin * reach - cos * s.side, kart.y + s.up, kart.z + cos * reach + sin * s.side), turn, new THREE.Vector3(1, 1, 2 + 9 * data.rush));
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
}
