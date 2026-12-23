import * as THREE from 'three';
import { syncRace } from './stage.js';

/** Draws the race once for each kart being watched: one fills the screen, two get half each. */
export function drawRace(stage, dt, watched) {
  syncRace(stage, dt, watched);
  const { renderer, set, eyes } = stage;
  const wide = innerWidth / watched.length;
  renderer.setScissorTest(watched.length > 1);
  watched.forEach((kart, i) => {
    const { lens } = eyes[i];
    const blocking = set.models.filter(({ root }, id) => root.visible && id !== kart.id && standsBetween(root.position, lens.position, kart));
    for (const { root } of blocking) root.visible = false;
    set.streaks.forEach((mesh, k) => { mesh.visible = k === i && mesh.userData.rush > 0.05; });
    set.fill.position.copy(lens.position);
    set.fill.target.position.set(kart.x, kart.y, kart.z);
    aimSun(set.sun, kart);
    renderer.setViewport(wide * i, 0, wide, innerHeight);
    renderer.setScissor(wide * i, 0, wide, innerHeight);
    renderer.render(set.scene, lens);
    for (const { root } of blocking) root.visible = true;
  });
}

/** True for a kart that would fill the picture: right under the lens, or in the gap between it and the kart you drive. */
function standsBetween(spot, lens, kart) {
  const gap = Math.hypot(kart.x - lens.x, kart.z - lens.z) || 1;
  const ax = (kart.x - lens.x) / gap;
  const az = (kart.z - lens.z) / gap;
  const along = (spot.x - lens.x) * ax + (spot.z - lens.z) * az;
  const aside = Math.abs((spot.x - lens.x) * az - (spot.z - lens.z) * ax);
  return gap < 12 && along > -2 && along < gap - 3.4 && aside < 2.8;
}

/** Keeps the shadows sharp by moving the sun along with the kart being watched. */
function aimSun(sun, kart) {
  sun.target.position.set(kart.x + Math.sin(kart.heading) * 22, kart.y, kart.z + Math.cos(kart.heading) * 22);
  sun.position.copy(sun.target.position).add(new THREE.Vector3(-46, 78, 34));
}
