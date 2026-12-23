import * as THREE from 'three';
import { seededDice } from '../maths.js';

/** Eight worlds, each cut from one kind of cloth. */
export const CLOTHS = {
  gingham: {
    patches: ['#6cc24a', '#8fd35f', '#4fa83d', '#b5e07a', '#f6e27a', '#5cb85a'], verge: '#c9ec8f', road: '#3a3f7d', trim: ['#ff4d4d', '#fff6df'],
    sky: ['#3fa9f0', '#bfe9ff'], fog: '#cdeeff', sun: '#fff1c9', shade: '#8fc4ff', trees: ['#2f8f4e', '#49ab3c', '#ff8fb0', '#ffd34d'], hill: 11, light: 3.1,
  },
  corduroy: {
    patches: ['#e8843c', '#d9662b', '#f2a65a', '#c9502a', '#f6c779', '#b8452a'], verge: '#f7cf8a', road: '#43305c', trim: ['#19a7a0', '#fff1d6'],
    sky: ['#ff9a56', '#ffe2ae'], fog: '#ffdcae', sun: '#ffe0a8', shade: '#c79bd6', trees: ['#2f8f7e', '#e2b53a', '#8b3f2c', '#1f7a70'], hill: 18, light: 3.0,
  },
  denim: {
    patches: ['#4f86c6', '#3a6cab', '#79a9dc', '#f3e6c4', '#2f5a94', '#e8d3a0'], verge: '#f7e8bf', road: '#26305e', trim: ['#ff8a1f', '#fff6df'],
    sky: ['#2f8fe0', '#c8ecff'], fog: '#c9eaff', sun: '#fff4d6', shade: '#8ab6ff', trees: ['#23a08a', '#ff7a5c', '#1f7fc0', '#ffd34d'], hill: 6, light: 3.2, sea: '#1fa8d8',
  },
  lace: {
    patches: ['#eaf4ff', '#d3e6fb', '#ffffff', '#c3dbf5', '#ffe1ec', '#dcefff'], verge: '#ffffff', road: '#4a3f86', trim: ['#ff5f93', '#ffffff'],
    sky: ['#6fb6f5', '#ffe9f3'], fog: '#e9f1ff', sun: '#fff0f6', shade: '#a9c4ff', trees: ['#7ad0e8', '#ffffff', '#ff9fc4', '#9db8f5'], hill: 16, light: 2.6,
  },
  velvet: {
    patches: ['#4b2a86', '#3a2170', '#6237a8', '#2f1c5c', '#7a3fa0', '#51308f'], verge: '#8a5ccf', road: '#1c1838', trim: ['#ffd23f', '#fff6df'],
    sky: ['#160f3d', '#7a3f9c'], fog: '#4c2c7e', sun: '#cfc4ff', shade: '#7a5cff', trees: ['#ff5fae', '#27c5c0', '#ffd23f', '#9a6bff'], hill: 14, light: 2.3, night: true,
  },
  tartan: {
    patches: ['#2f7d4f', '#b8323a', '#256a5a', '#7d2f52', '#3f8f56', '#d9a13a'], verge: '#a9cf7c', road: '#30345f', trim: ['#ffd23f', '#c22d3a'],
    sky: ['#5f9fd6', '#f3e6cf'], fog: '#dfe6dc', sun: '#fff0cf', shade: '#9fb4e6', trees: ['#1f6a45', '#a03b7a', '#2b8a5b', '#d9a13a'], hill: 22, light: 2.9,
  },
  satin: {
    patches: ['#ff9fb8', '#ffc3a8', '#f77fa0', '#ffe0b8', '#e8658f', '#ffb38a'], verge: '#fff0d8', road: '#4a2a6a', trim: ['#19c5b8', '#fff6df'],
    sky: ['#ff8fa8', '#ffe6b0'], fog: '#ffd9c0', sun: '#ffdca0', shade: '#d59aff', trees: ['#19b5a5', '#ff5f93', '#ffd34d', '#7a5cff'], hill: 6, light: 3.0, sea: '#28c4c0',
  },
  burlap: {
    patches: ['#d8b06a', '#c7964a', '#e8cd8f', '#a8b04a', '#b97a35', '#e0a04a'], verge: '#eed9a2', road: '#3d3350', trim: ['#e8502a', '#fff3d6'],
    sky: ['#58b0d8', '#fff0c4'], fog: '#f6e8c0', sun: '#ffe6a6', shade: '#a8b8e6', trees: ['#c8502a', '#8a9a2e', '#e8a82a', '#6a7a2a'], hill: 13, light: 3.1,
  },
};

/** Felt, wool and denim all catch light at their edges; this adds that fuzz to a standard material. */
export function clothMaterial({ fuzz = 0.45, bumpScale = 1.4, ...rest } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, bumpScale, ...rest });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.fuzz = { value: fuzz };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float fuzz;')
      .replace('#include <opaque_fragment>', `
        float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
        outgoingLight += diffuseColor.rgb * rim * fuzz;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `cloth${fuzz}`;
  return m;
}

function canvas(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  return c;
}

function texture(c, colour = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shade(hex, by) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, by);
  return `#${c.getHexString()}`;
}

/** Fills one patch of the quilt with a print: gingham, dots, stripes, cord, plaid or plain felt. */
function printPatch(g, x, y, s, colour, print) {
  g.save();
  g.beginPath();
  g.rect(x, y, s, s);
  g.clip();
  g.fillStyle = colour;
  g.fillRect(x, y, s, s);
  const light = shade(colour, 0.09);
  const dark = shade(colour, -0.08);
  const n = 8;
  const q = s / n;
  if (print === 'gingham') {
    g.globalAlpha = 0.55;
    g.fillStyle = light;
    for (let i = 0; i < n; i += 2) { g.fillRect(x + i * q, y, q, s); g.fillRect(x, y + i * q, s, q); }
  } else if (print === 'dots') {
    g.fillStyle = light;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { g.beginPath(); g.arc(x + (i + 0.5) * q, y + (j + 0.5) * q, q * 0.32, 0, 7); g.fill(); }
  } else if (print === 'cord') {
    for (let i = 0; i < n * 2; i++) { g.fillStyle = i % 2 ? light : dark; g.globalAlpha = 0.5; g.fillRect(x + (i * q) / 2, y, q / 2, s); }
  } else if (print === 'plaid') {
    g.globalAlpha = 0.45;
    g.fillStyle = dark;
    for (const k of [1, 2, 5]) { g.fillRect(x + k * q, y, q, s); g.fillRect(x, y + k * q, s, q); }
    g.fillStyle = '#fff3c9';
    g.fillRect(x + 3.6 * q, y, q * 0.18, s);
    g.fillRect(x, y + 3.6 * q, s, q * 0.18);
  } else if (print === 'lace') {
    g.strokeStyle = '#ffffff';
    g.lineWidth = q * 0.16;
    for (let r = 1; r < 5; r++) { g.beginPath(); g.arc(x + s / 2, y + s / 2, r * q * 0.8, 0, 7); g.stroke(); }
  } else {
    g.globalAlpha = 0.25;
    g.fillStyle = light;
    for (let i = 0; i < n; i++) g.fillRect(x, y + i * q, s, q * 0.3);
  }
  g.restore();
}

/** The ground: a patchwork quilt with running stitches, and a matching puffy height map. */
export function quiltTextures(cloth, name, seed = 5) {
  const N = 6;
  const size = 1536;
  const s = size / N;
  const dice = seededDice(seed);
  const prints = { gingham: ['gingham', 'dots', 'plain'], corduroy: ['cord', 'cord', 'dots'], denim: ['plain', 'cord', 'gingham'], lace: ['lace', 'dots', 'lace'], velvet: ['plain', 'dots', 'plain'], tartan: ['plaid', 'plaid', 'plain'], satin: ['plain', 'dots', 'gingham'], burlap: ['cord', 'plaid', 'gingham'] }[name];
  let last = -1;
  const colour = canvas(size, size, (g) => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      let k = Math.floor(dice() * cloth.patches.length);
      if (k === last) k = (k + 1) % cloth.patches.length;
      last = k;
      printPatch(g, i * s, j * s, s, cloth.patches[k], prints[Math.floor(dice() * prints.length)]);
    }
    g.lineCap = 'round';
    for (let k = 0; k < N; k++) for (const o of [-13, 13]) {
      g.strokeStyle = 'rgba(255,250,235,.95)';
      g.lineWidth = 6;
      g.setLineDash([22, 20]);
      for (const [a, b, c, d] of [[k * s + o, 0, k * s + o, size], [0, k * s + o, size, k * s + o]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    }
  });
  const puff = canvas(512, 512, (g) => {
    const p = 512 / N;
    g.fillStyle = '#222';
    g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const r = g.createRadialGradient((i + 0.5) * p, (j + 0.5) * p, p * 0.1, (i + 0.5) * p, (j + 0.5) * p, p * 0.68);
      r.addColorStop(0, '#fff');
      r.addColorStop(0.7, '#aaa');
      r.addColorStop(1, '#222');
      g.fillStyle = r;
      g.fillRect(i * p, j * p, p, p);
    }
  });
  return { map: texture(colour), bump: texture(puff, false) };
}

/** Dark twill with two rows of topstitching inside each hem and a tailor's chalk centre. */
export function roadTexture(cloth) {
  return texture(canvas(1024, 512, (g, w, h) => {
    g.fillStyle = cloth.road;
    g.fillRect(0, 0, w, h);
    g.lineWidth = 3;
    for (let k = -h; k < w + h; k += 12) {
      g.strokeStyle = k % 24 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.14)';
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k + h, h);
      g.stroke();
    }
    g.setLineDash([44, 20]);
    g.lineCap = 'round';
    g.lineWidth = 9;
    g.strokeStyle = '#ffb347';
    for (const x of [44, 74, w - 74, w - 44]) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, h); g.stroke(); }
  }));
}

/** Padded verge: felt with diamond quilting, tinted by its material. */
export const vergeTexture = () => texture(canvas(512, 512, (g, w) => {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, w);
  const dice = seededDice(3);
  for (let i = 0; i < 1600; i++) { g.fillStyle = dice() > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(40,60,40,.06)'; g.fillRect(dice() * w, dice() * w, 2 + dice() * 12, 2); }
  g.lineCap = 'round';
  for (const [dx, colour] of [[5, 'rgba(30,50,60,.28)'], [0, '#ffffff']]) {
    g.strokeStyle = colour;
    g.lineWidth = 9;
    g.setLineDash([26, 22]);
    for (const k of [-w, -w / 2, 0, w / 2, w]) {
      g.beginPath();
      g.moveTo(k, dx);
      g.lineTo(k + w, w + dx);
      g.moveTo(k + w, dx);
      g.lineTo(k, w + dx);
      g.stroke();
    }
  }
}));

/** Twisted cord for the hem: the edge of the road, readable from any distance. */
export const cordTexture = ([a, b]) => texture(canvas(128, 256, (g, w, h) => {
  g.fillStyle = a;
  g.fillRect(0, 0, w, h);
  g.fillStyle = b;
  for (const y of [-h, 0, h]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 60); g.lineTo(w, y + 188); g.lineTo(0, y + 128); g.fill(); }
}));

export const zigzagTexture = () => texture(canvas(128, 256, (g, w, h) => {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.42)';
  g.fillRect(0, 0, 9, h);
  g.fillRect(w - 9, 0, 9, h);
  g.strokeStyle = 'rgba(0,0,0,.36)';
  g.lineWidth = 17;
  g.lineJoin = 'round';
  g.beginPath();
  for (let k = -1; k <= 5; k++) g.lineTo(k % 2 ? w - 26 : 26, k * 64);
  g.stroke();
}));

export const feltBump = () => texture(canvas(256, 256, (g) => {
  const dice = seededDice(9);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    g.strokeStyle = dice() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.16)';
    const x = dice() * 256;
    const y = dice() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dice() * 14 - 7, y + dice() * 14 - 7);
    g.stroke();
  }
}), false);

/** A printed fabric banner; used for the start arch and signs. */
export const bannerTexture = (w, h, paint) => {
  const t = texture(canvas(w, h, paint));
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};

/** A stuffed shape: a sphere pushed towards a box. Small `soft` is boxier, 1 is a ball. */
export function pillow(soft = 0.5, seg = 18) {
  const geo = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = geo.attributes.position;
  const bend = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const v = Math.asin(THREE.MathUtils.clamp(p.getY(i), -1, 1));
    const u = Math.atan2(p.getZ(i), p.getX(i));
    p.setXYZ(i, bend(Math.cos(v), soft) * bend(Math.cos(u), soft), bend(Math.sin(v), soft), bend(Math.cos(v), soft) * bend(Math.sin(u), soft));
  }
  geo.computeVertexNormals();
  return geo;
}

/** The box of shapes, cut with n facets round. */
const shapesOf = (n) => ({
  box: pillow(0.42, n), ball: new THREE.SphereGeometry(1, n, Math.round(n * 0.7)), soft: pillow(0.7, n), cube: new THREE.BoxGeometry(2, 2, 2),
  drum: new THREE.CylinderGeometry(1, 1, 2, n), cone: new THREE.ConeGeometry(1, 2, n), ring: new THREE.TorusGeometry(1, 0.22, Math.round(n * 0.45), n + 2),
  dome: new THREE.SphereGeometry(1, n, Math.round(n * 0.45), 0, Math.PI * 2, 0, Math.PI / 2), taper: new THREE.CylinderGeometry(0.72, 1, 2, n),
});
const [FINE, PLAIN, TINY] = [20, 13, 8].map(shapesOf);
const cutFor = (size) => (size > 0.55 ? FINE : size > 0.2 ? PLAIN : TINY);

/**
 * Sews coloured shapes into one mesh-ready geometry: [shape, colour, position, half-size, rotation].
 * Small shapes get fewer facets. Lower `closeness` for things only seen from afar.
 */
export function sewTogether(parts, closeness = 1) {
  const out = { position: [], normal: [], uv: [], color: [] };
  const index = [];
  const m = new THREE.Matrix4();
  const nm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  let base = 0;
  for (const [shape, colour, at = [0, 0, 0], size = [1, 1, 1], turn = [0, 0, 0]] of parts) {
    const geo = cutFor(Math.max(...[size].flat()) * closeness)[shape];
    m.compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(...(Array.isArray(size) ? size : [size, size, size])));
    nm.getNormalMatrix(m);
    c.set(colour);
    const { position, normal, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(m);
      out.position.push(v.x, v.y, v.z);
      v.fromBufferAttribute(normal, i).applyMatrix3(nm).normalize();
      out.normal.push(v.x, v.y, v.z);
      out.uv.push(uv.getX(i) * 3, uv.getY(i) * 2);
      out.color.push(c.r, c.g, c.b);
    }
    for (let i = 0; i < geo.index.count; i++) index.push(geo.index.getX(i) + base);
    base += position.count;
  }
  const geo = new THREE.BufferGeometry();
  for (const [name, data] of Object.entries(out)) geo.setAttribute(name, new THREE.Float32BufferAttribute(data, name === 'uv' ? 2 : 3));
  geo.setIndex(index);
  return geo;
}
