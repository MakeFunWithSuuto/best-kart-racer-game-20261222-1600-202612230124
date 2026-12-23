import * as THREE from 'three';
import { VERGE, pointOn } from '../tracks/road-geometry.js';
import { bannerTexture, clothMaterial, sewTogether } from './cloth-textures.js';

/** Stands a name board outside every bend, its chevrons pointing the way the road goes. */
export function postBendSigns(course, cloth) {
  const group = new THREE.Group();
  const { main, bends } = course;
  const posts = [];
  for (const bend of bends) {
    const slot = bend.from + Math.min(9, bend.slots * 0.4);
    const [x, y, z] = pointOn(main, slot, -bend.side * (main.half + VERGE + 2.2));
    const [ax, , az] = pointOn(main, bend.from - 16 + main.count, 0);
    const turn = Math.atan2(ax - x, az - z);
    const board = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.2, 0.3), boardSides(bend, cloth));
    board.position.set(x, y + 3.6, z);
    board.rotation.y = turn;
    board.castShadow = true;
    group.add(board);
    for (const s of [-3.2, 3.2]) posts.push(['drum', '#fff6df', [x + Math.cos(turn) * s, y + 1.2, z - Math.sin(turn) * s], [0.16, 2.2, 0.16]], ['ball', cloth.trim[0], [x + Math.cos(turn) * s, y + 5.5, z - Math.sin(turn) * s], 0.36]);
  }
  if (posts.length) group.add(new THREE.Mesh(sewTogether(posts, 0.5), clothMaterial({ vertexColors: true })));
  return group;
}

function boardSides(bend, cloth) {
  const paint = bannerTexture(512, 196, (g, w, h) => {
    g.fillStyle = '#fff6df';
    g.fillRect(0, 0, w, h);
    g.fillStyle = cloth.trim[0];
    g.fillRect(0, 92, w, h - 92);
    g.fillStyle = '#24264f';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '62px "Bagel Fat One", sans-serif';
    g.fillText(bend.name, w / 2, 49, w - 36);
    g.strokeStyle = '#fff6df';
    g.lineWidth = 22;
    g.lineJoin = 'round';
    for (let k = -2; k <= 2; k++) {
      const x = w / 2 + k * 84;
      g.beginPath();
      g.moveTo(x - bend.side * 18, 112);
      g.lineTo(x + bend.side * 18, 144);
      g.lineTo(x - bend.side * 18, 176);
      g.stroke();
    }
  });
  const front = clothMaterial({ map: paint, fuzz: 0.1, emissive: '#ffffff', emissiveMap: paint, emissiveIntensity: 0.2 });
  const back = clothMaterial({ color: cloth.trim[0] });
  return [back, back, back, back, front, back];
}
