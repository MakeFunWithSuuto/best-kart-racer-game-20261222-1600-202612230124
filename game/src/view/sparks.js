import * as THREE from 'three';

const MAX = 1400;
const LOOKS = { puff: 0, spark: 1, star: 2, snip: 3 };

/** One pool of soft billboards for lint, drift sparks, stars and snipped thread. */
export function createSparks() {
  const attr = (n) => new THREE.BufferAttribute(new Float32Array(MAX * n), n).setUsage(THREE.DynamicDrawUsage);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', attr(3));
  geo.setAttribute('tint', attr(4));
  geo.setAttribute('look', attr(3));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { tall: { value: 800 } },
    vertexShader: `attribute vec4 tint; attribute vec3 look; varying vec4 c; varying vec3 l; uniform float tall;
      void main(){ c = tint; l = look; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = look.x * tall / max(0.5, -p.z); }`,
    fragmentShader: `varying vec4 c; varying vec3 l;
      void main(){
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float s = sin(l.z), k = cos(l.z);
        p = mat2(k, -s, s, k) * p;
        float a;
        if (l.y < 0.5) a = smoothstep(1.0, 0.25, length(p));
        else if (l.y < 1.5) a = smoothstep(1.0, 0.0, abs(p.x) * 5.0 + abs(p.y)) + 0.6 * smoothstep(0.4, 0.0, length(p));
        else if (l.y < 2.5) { float r = length(p); float t = atan(p.y, p.x); a = smoothstep(0.02, -0.02, r - (0.62 + 0.3 * cos(t * 5.0))); }
        else a = step(abs(p.y - 0.3 * sin(p.x * 5.0)), 0.16) * step(abs(p.x), 0.9);
        if (a * c.a < 0.02) discard;
        gl_FragColor = vec4(c.rgb, a * c.a);
        #include <colorspace_fragment>
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, live: [], colour: new THREE.Color() };
}

export function throwSparks(sparks, look, n, at, { colour = '#ffffff', speed = 3, up = 2, size = 0.5, life = 0.5, spread = 0.4, drag = 2, fall = 0, push = [0, 0, 0] } = {}) {
  const c = sparks.colour.set(colour);
  for (let i = 0; i < n && sparks.live.length < MAX; i++) {
    const r = () => Math.random() * 2 - 1;
    sparks.live.push({
      p: [at[0] + r() * spread, at[1] + Math.random() * spread, at[2] + r() * spread], v: [r() * speed + push[0], Math.random() * up + push[1], r() * speed + push[2]],
      rgb: [c.r, c.g, c.b], look: LOOKS[look], size: size * (0.7 + Math.random() * 0.6), life, age: 0, turn: Math.random() * 6, drag, fall,
    });
  }
}

export function stepSparks(sparks, dt, tall) {
  const { points } = sparks;
  sparks.live = sparks.live.filter((s) => (s.age += dt) < s.life);
  const { position, tint, look } = points.geometry.attributes;
  sparks.live.forEach((s, i) => {
    const slow = Math.exp(-s.drag * dt);
    for (let k = 0; k < 3; k++) { s.v[k] *= slow; s.p[k] += s.v[k] * dt; }
    s.v[1] -= s.fall * dt;
    const t = s.age / s.life;
    position.setXYZ(i, ...s.p);
    tint.setXYZW(i, ...s.rgb, (1 - t) * Math.min(1, t * 12));
    look.setXYZ(i, s.size * (s.look === 0 ? 0.7 + t : 1), s.look, s.turn + s.age * 5);
  });
  points.geometry.setDrawRange(0, sparks.live.length);
  position.needsUpdate = tint.needsUpdate = look.needsUpdate = true;
  points.material.uniforms.tall.value = tall;
}
