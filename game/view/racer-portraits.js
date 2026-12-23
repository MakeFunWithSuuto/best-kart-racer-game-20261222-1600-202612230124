import * as THREE from 'three';
import { buildKart } from './stuffed-racers.js';

/** Photographs each racer once for the menus and the running order. */
export function takePortraits(stage, racers) {
  const size = 256;
  const { renderer } = stage;
  const scene = new THREE.Scene();
  const key = new THREE.DirectionalLight('#fff4d8', 3);
  key.position.set(3, 6, 6);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a8d8', 2), key);
  const lens = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  lens.position.set(3.6, 3.3, 6.6);
  lens.lookAt(0, 1.45, 0);
  const ratio = renderer.getPixelRatio();
  renderer.setPixelRatio(1);
  renderer.setSize(size, size, false);
  const shots = racers.map((racer) => {
    const model = buildKart(racer, stage.felt);
    model.dome.visible = model.iron.visible = false;
    model.flames.forEach((f) => { f.visible = false; });
    scene.background = new THREE.Color(racer.thread).lerp(new THREE.Color('#fff6df'), 0.55);
    scene.add(model.root);
    renderer.render(scene, lens);
    scene.remove(model.root);
    return renderer.domElement.toDataURL('image/jpeg', 0.85);
  });
  renderer.setPixelRatio(ratio);
  dispatchEvent(new Event('resize'));
  return shots;
}
