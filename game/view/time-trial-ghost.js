import * as THREE from 'three';
import { buildKart } from './stuffed-racers.js';

/** Your best time-trial run, driven again by a see-through kart. */
export function addGhost(stage, racer, trail) {
  const model = buildKart(racer, stage.felt);
  model.dome.visible = model.iron.visible = false;
  model.flames.forEach((f) => { f.visible = false; });
  model.root.traverse((o) => {
    if (!o.material) return;
    o.material.transparent = true;
    o.material.opacity = 0.35;
    o.castShadow = false;
  });
  stage.set.scene.add(model.root);
  stage.set.ghost = { root: model.root, trail };
}

export function moveGhost({ root, trail }, time) {
  const at = Math.min(trail.length - 2, Math.max(0, time * 10));
  const i = Math.floor(at);
  if (!trail[i + 1]) return;
  const [x, y, z, h] = trail[i];
  const [x2, y2, z2, h2] = trail[i + 1];
  root.position.set(x, y, z).lerp(new THREE.Vector3(x2, y2, z2), at - i);
  root.rotation.y = h + (h2 - h) * (at - i);
}
