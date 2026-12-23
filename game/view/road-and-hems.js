import * as THREE from 'three';
import { SLOT, VERGE, locate, pointOn, wrapSlot } from '../tracks/road-geometry.js';
import { bannerTexture, clothMaterial, cordTexture, roadTexture, sewTogether, vergeTexture } from './cloth-textures.js';

/** Lays the road: twill, corded hems, soft verges, pins, zip cuts, elastic and the finish arch. */
export function layRoadMeshes(course, cloth, felt) {
  const group = new THREE.Group();
  const { main } = course;
  const open = mouthsOf(course);
  const twill = clothMaterial({ map: roadTexture(cloth), fuzz: 0.12 });
  group.add(sheet(main, [-main.half, -main.half / 2, 0, main.half / 2, main.half].map((x) => [x, 0.03]), twill, 7));
  const verge = clothMaterial({ color: cloth.verge, map: vergeTexture(), bumpMap: felt, fuzz: 0.3 });
  for (const side of [-1, 1]) {
    group.add(sheet(main, [[side * main.half, 0], [side * (main.half + VERGE), -0.35], [side * (main.half + VERGE + 3), -1.6]].sort((a, b) => a[0] - b[0]), verge, 8));
    group.add(hem(main, side, cloth, open));
  }
  group.add(pins(course, cloth, open));
  for (const cut of course.cuts) group.add(zipCut(cut, felt));
  for (const pad of course.elastic) group.add(elasticStrip(main, pad));
  group.add(chalkLine(main));
  course.grid.forEach((place, i) => group.add(gridBox(main, place, i + 1)));
  group.add(finishLine(main));
  return group;
}

/** A strip of cloth along a road from a list of [metres right, height] columns. */
function sheet(road, columns, material, repeat, skip = null) {
  const pos = [];
  const uv = [];
  const idx = [];
  const rows = road.count + (road.closed ? 1 : 0);
  const w = columns.length;
  const wide = columns.at(-1)[0] - columns[0][0];
  for (let r = 0; r < rows; r++) {
    const s = wrapSlot(road, r);
    for (const [right, up] of columns) {
      const [x, y, z] = pointOn(road, s, right);
      pos.push(x, y + up, z);
      uv.push((right - columns[0][0]) / wide, (r * SLOT) / repeat);
    }
    if (r === rows - 1 || skip?.(s)) continue;
    for (let c = 0; c < w - 1; c++) {
      const a = r * w + c;
      idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  if (geo.attributes.normal.getY(0) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    geo.setIndex(idx);
    geo.computeVertexNormals();
  }
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

/** Slots, per side, where a zip cut opens the hem. */
function mouthsOf(course) {
  const { main } = course;
  const open = { '-1': new Set(), 1: new Set() };
  for (const side of [-1, 1]) for (let s = 0; s < main.count; s++) for (const cut of course.cuts) {
    for (const reach of [0, VERGE]) {
      const [x, , z] = pointOn(main, s, side * (main.half + reach));
      if (locate(cut, x, z, null).gap < cut.half + 0.6) open[side].add(s);
    }
  }
  return open;
}

function hem(main, side, cloth, open) {
  const at = side * (main.half + 0.35);
  const curve = [[-0.62, 0], [-0.46, 0.27], [0, 0.4], [0.46, 0.27], [0.62, 0]].map(([dx, y]) => [at + dx, y]);
  const cord = clothMaterial({ map: cordTexture(cloth.trim), fuzz: 0.5 });
  const mesh = sheet(main, curve, cord, 3.2, (s) => open[side].has(s) || open[side].has(wrapSlot(main, s + 1)));
  mesh.castShadow = true;
  return mesh;
}

/** Glass-headed pins hold the verge down and mark how far you can stray. */
function pins(course, cloth, open) {
  const { main } = course;
  const spots = [];
  for (const side of [-1, 1]) for (let s = 0; s < main.count; s += 4) if (!open[side].has(s)) spots.push([s, side]);
  const pin = sewTogether([['drum', '#dfe6f0', [0, 0.7, 0], [0.07, 0.75, 0.07]], ['ball', '#ffffff', [0, 1.55, 0], 0.34]], 0.5);
  const mesh = new THREE.InstancedMesh(pin, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 }), spots.length);
  const m = new THREE.Matrix4();
  const heads = [cloth.trim[0], '#fff6df', cloth.trees[3], cloth.trim[0]].map((c) => new THREE.Color(c));
  spots.forEach(([s, side], i) => {
    const [x, y, z] = pointOn(main, s, side * (main.half + VERGE + 0.4));
    mesh.setMatrixAt(i, m.makeRotationZ(((i * 37) % 11) * 0.02 - 0.1).setPosition(x, y - 0.4, z));
    mesh.setColorAt(i, heads[i % heads.length]);
  });
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

/** A hidden way through: cream batting between two rows of brass teeth, its slider left open at the mouth. */
function zipCut(cut, felt) {
  const group = new THREE.Group();
  const batting = clothMaterial({ color: '#fff2d2', bumpMap: felt, bumpScale: 5, fuzz: 0.5 });
  group.add(sheet(cut, [[-cut.half - 1.2, -0.25], [-cut.half, 0.0], [0, 0.05], [cut.half, 0.0], [cut.half + 1.2, -0.25]], batting, 3));
  const brass = new THREE.MeshStandardMaterial({ color: '#ffc53d', metalness: 0.55, roughness: 0.32, emissive: '#7a4a00', emissiveIntensity: 0.35 });
  const slots = [];
  for (let s = 5; s < cut.count - 5; s += 0.5) slots.push(s);
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.3, 0.5), brass, slots.length * 2);
  const m = new THREE.Matrix4();
  slots.forEach((s, i) => [-1, 1].forEach((side, k) => {
    const [x, y, z] = pointOn(cut, s, side * (cut.half + (i % 2 ? 0.1 : 0.4)));
    const h = Math.atan2(cut.tx[Math.floor(s)], cut.tz[Math.floor(s)]);
    teeth.setMatrixAt(i * 2 + k, m.makeRotationY(h).setPosition(x, y + 0.12, z));
  }));
  teeth.castShadow = teeth.receiveShadow = true;
  teeth.frustumCulled = false;
  group.add(teeth);
  const slider = new THREE.Mesh(sewTogether([
    ['box', '#ffffff', [0, 0.45, 0], [1.0, 0.4, 1.3]], ['ring', '#ffffff', [0, 1.5, 0.2], [0.7, 1.1, 1.1], [0.3, 0, 0]],
  ]), brass);
  const [x, y, z] = pointOn(cut, 6, -cut.half - 1.4);
  slider.position.set(x, y, z);
  slider.rotation.y = Math.atan2(cut.tx[6], cut.tz[6]);
  slider.castShadow = true;
  group.add(slider);
  return group;
}

/** Elastic: three bright chevrons that fling a kart forward. */
function elasticStrip(main, pad) {
  const group = new THREE.Group();
  const glow = new THREE.MeshStandardMaterial({ color: '#2fe6c8', emissive: '#12c9a8', emissiveIntensity: 0.9, roughness: 0.5, side: THREE.DoubleSide });
  for (let k = 0; k < 3; k++) {
    const pos = [];
    for (const [r, f] of [[-2.6, 0], [0, 0.9], [2.6, 0], [-2.6, 0.62], [0, 1.52], [2.6, 0.62]]) {
      const [x, y, z] = pointOn(main, pad.slot + k * 0.95 + f, r + pad.side);
      pos.push(x, y + 0.07, z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex([0, 3, 1, 3, 4, 1, 1, 4, 2, 4, 5, 2]);
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(geo, glow));
  }
  return group;
}

/** The racing line, dashed in tailor's chalk. */
function chalkLine(main) {
  const pos = [];
  const idx = [];
  for (let s = 6; s < main.count - 6; s += 3) {
    const n = pos.length / 3;
    for (const [ds, dr] of [[0, -0.13], [0, 0.13], [1.5, -0.13], [1.5, 0.13]]) {
      const i = wrapSlot(main, s + Math.round(ds));
      const [x, y, z] = pointOn(main, s + ds, main.line[i] + dr);
      pos.push(x, y + 0.05, z);
    }
    idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  mesh.name = 'chalk';
  return mesh;
}

/** A numbered chalk box for each place on the starting grid. */
function gridBox(main, place, number) {
  const paint = bannerTexture(256, 256, (g, w, h) => {
    g.strokeStyle = g.fillStyle = '#fff6df';
    g.lineWidth = 22;
    g.beginPath();
    g.moveTo(14, h);
    g.lineTo(14, 14);
    g.lineTo(w - 14, 14);
    g.lineTo(w - 14, h);
    g.stroke();
    g.font = '120px "Bagel Fat One", sans-serif';
    g.textAlign = 'center';
    g.fillText(number, w / 2, 140);
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: paint, transparent: true, depthWrite: false, opacity: 0.92 }));
  mesh.position.set(place.x + Math.sin(place.heading) * 1.3, place.y + 0.055, place.z + Math.cos(place.heading) * 1.3);
  mesh.rotation.y = place.heading;
  return mesh;
}

/** Two knitting needles, a checked banner between them, and a checked strip on the road. */
function finishLine(main) {
  const group = new THREE.Group();
  const checks = bannerTexture(1024, 128, (g, w, h) => {
    for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#20223f' : '#fffaf0'; g.fillRect((i * w) / 32, (j * h) / 4, w / 32, h / 4); }
  });
  const strip = sheet({ ...main, closed: false, count: 3 }, [[-main.half, 0.055], [0, 0.055], [main.half, 0.055]], new THREE.MeshStandardMaterial({ map: checks, roughness: 0.9 }), 4);
  group.add(strip);
  const banner = (words, size) => bannerTexture(1024, 256, (g, w, h) => {
    g.fillStyle = '#e8303a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#20223f' : '#fffaf0'; g.fillRect((i * w) / 32, j * 24, w / 32, 24); g.fillRect((i * w) / 32, h - 48 + j * 24, w / 32, 24); }
    g.fillStyle = '#fff6df';
    g.font = `${size}px "Bagel Fat One", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(words, w / 2, h / 2 + 6);
  });
  const wide = main.half + 2.6;
  const [x, y, z] = pointOn(main, 1, 0);
  const arch = new THREE.Group();
  arch.position.set(x, y, z);
  arch.rotation.y = Math.atan2(main.tx[1], main.tz[1]);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(wide * 2, 4.9, 0.25), [null, null, null, null, banner('BOBBIN DERBY', 112), banner('FINISH', 158)].map((map) => (map ? clothMaterial({ map, fuzz: 0.1, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.3 }) : clothMaterial({ color: '#b01e2a' }))));
  cloth.position.y = 9.6;
  const needles = new THREE.Mesh(sewTogether([-1, 1].flatMap((s) => [
    ['taper', '#ffcf5a', [s * wide, 6.4, 0], [0.5, 7.4, 0.5]], ['ball', '#ff4fa3', [s * wide, 14.2, 0], 1.25], ['drum', '#fff6df', [s * wide, 0.4, 0], [1.3, 0.35, 1.3]], ['drum', '#e8303a', [s * wide, 1.2, 0], [0.95, 0.6, 0.95]], ['drum', '#fff6df', [s * wide, 2.0, 0], [1.3, 0.25, 1.3]],
  ])), clothMaterial({ vertexColors: true }));
  needles.castShadow = cloth.castShadow = true;
  arch.add(cloth, needles);
  group.add(arch);
  const lamps = [-1, 0, 1].map((k) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 14), new THREE.MeshStandardMaterial({ color: '#4a4458', roughness: 0.4 }));
    lamp.position.set(k * 2.9, 6.1, -0.3);
    arch.add(lamp);
    return lamp;
  });
  group.userData.lamps = lamps;
  group.name = 'finish';
  return group;
}

/** Lights the start lamps one by one, then all green. */
export function lightLamps(roadGroup, stage) {
  const lamps = roadGroup.getObjectByName('finish')?.userData.lamps ?? [];
  lamps.forEach((lamp, i) => {
    const on = stage === 'go' || i < stage;
    const colour = stage === 'go' ? '#3dff7a' : '#ff3b3b';
    lamp.material.color.set(on ? colour : '#4a4458');
    lamp.material.emissive.set(on ? colour : '#000000');
    lamp.material.emissiveIntensity = on ? 1.6 : 0;
    lamp.scale.setScalar(on ? 1.15 : 1);
    lamp.visible = stage !== null;
  });
}
