import * as THREE from 'three';
import { SLOT, pointOn, wrapSlot } from '../tracks/road-geometry.js';
import { zigzagTexture } from './cloth-textures.js';

const WIDTH = [0, 0.72, 1.0, 1.3]; // half-width of a single, double and triple seam

/** Draws every racer's seam as a zigzag ribbon in its thread colour; one quad per road slot. */
export function layRibbons(course, seams, racers, you) {
  const group = new THREE.Group();
  const zigzag = zigzagTexture();
  const ribbons = [];
  course.roads.forEach((road, r) => racers.forEach((racer, who) => {
    const n = road.count;
    const layer = who === you ? 12 : who; // yours lies on top
    const geo = new THREE.BufferGeometry();
    const pos = new THREE.BufferAttribute(new Float32Array(n * 12), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new Float32Array(n * 8);
    const idx = [];
    for (let i = 0; i < n; i++) {
      const v = (i * SLOT) / 5;
      uv.set([0, v, 1, v, 0, v + SLOT / 5, 1, v + SLOT / 5], i * 8);
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
    }
    geo.setAttribute('position', pos);
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 12).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    geo.setIndex(idx);
    const colour = new THREE.Color(racer.thread);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: colour, map: zigzag, emissive: colour, emissiveIntensity: 0.38, emissiveMap: zigzag, roughness: 0.7, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2 - layer, polygonOffsetUnits: -2 - layer,
    }));
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.visible = false;
    group.add(mesh);
    ribbons.push({ road, seam: seams[r][who], mesh, lift: 0.06 + layer * 0.003 });
  }));
  group.userData.ribbons = ribbons;
  return group;
}

/** Re-cuts only the ribbons whose stitches changed since the last frame. */
export function refreshRibbons(group) {
  for (const { road, seam, mesh, lift } of group.userData.ribbons) {
    if (!seam.dirty) continue;
    seam.dirty = false;
    mesh.visible = true;
    const { array } = mesh.geometry.attributes.position;
    for (let i = 0; i < road.count; i++) {
      const at = i * 12;
      if (!seam.stitches[i]) { array.fill(0, at, at + 12); continue; }
      const next = wrapSlot(road, i + 1);
      const joined = seam.stitches[next] > 0 && Math.abs(seam.right[next] - seam.right[i]) < 2.6;
      const w = WIDTH[seam.stitches[i]];
      const w2 = joined ? WIDTH[seam.stitches[next]] : w;
      const r2 = joined ? seam.right[next] : seam.right[i];
      const corners = [pointOn(road, i, seam.right[i] - w), pointOn(road, i, seam.right[i] + w), pointOn(road, i + 1, r2 - w2), pointOn(road, i + 1, r2 + w2)];
      corners.forEach(([x, y, z], k) => array.set([x, y + lift, z], at + k * 3));
    }
    mesh.geometry.attributes.position.needsUpdate = true;
  }
}
