import * as THREE from 'three';
import { clamp, ease, smooth, turnTo } from '../maths.js';
import { pointOn, wrapSlot } from '../course.js';

/** Metres behind and above your kart, and how far ahead of it to look: high enough to see the road over your driver's head. */
const CHASE = { gap: 8.8, up: 5.7, ahead: 10 };

/** Follows a kart, leans into its drift, stretches on boost, and shakes when it is hit. */
export function createCamera(aspect) {
  const lens = new THREE.PerspectiveCamera(62, aspect, 0.3, 2000);
  return { lens, yaw: null, at: new THREE.Vector3(), look: new THREE.Vector3(), shake: 0, fov: 62, widen: 0, back: 0, height: 0 };
}

export function chaseKart(cam, kart, dt, lookBack = false) {
  const { lens } = cam;
  const want = kart.heading + kart.drift.angle * -0.3;
  if (cam.yaw === null) { cam.yaw = want; cam.height = kart.y; cam.fov = 62; }
  cam.yaw += turnTo(cam.yaw, want) * (1 - Math.exp(-(kart.spin > 0 ? 1.5 : 7) * dt));
  cam.height = ease(cam.height, kart.y, 6, dt);
  const pushed = kart.boost.time > 0 || kart.iron > 0 ? 1 : 0;
  cam.back = ease(cam.back, pushed, 5, dt);
  cam.fov = ease(cam.fov, 62 + 13 * cam.back + clamp((kart.speed - 20) * 0.3, 0, 4), 6, dt);
  const yaw = cam.yaw + (lookBack ? Math.PI : 0);
  const gap = CHASE.gap + cam.back * 0.7;
  lens.position.set(kart.x - Math.sin(yaw) * gap, cam.height + CHASE.up, kart.z - Math.cos(yaw) * gap);
  cam.look.set(kart.x + Math.sin(yaw) * CHASE.ahead, cam.height + 1.0, kart.z + Math.cos(yaw) * CHASE.ahead);
  settle(cam, dt);
}

/** Before the lights: glide down the grid from the front row to your kart. */
export function flyGrid(cam, race, you, t, dt) {
  const { main } = race.course;
  const k = smooth(0, 1, t);
  const front = pointOn(main, 9 - 14 * k, 8.5 - 5 * k);
  cam.lens.position.set(front[0], front[1] + 2.6 + 3 * Math.sin(k * Math.PI), front[2]);
  const target = pointOn(main, wrapSlot(main, main.count - 5), 0);
  cam.look.set(target[0] + (you.x - target[0]) * k, target[1] + 1, target[2] + (you.z - target[2]) * k);
  cam.fov = 52;
  settle(cam, dt);
}

/** Fixed trackside cameras: [slot, metres right, height] for the lens and for what it looks at. */
const TRACKSIDE = {
  grid: { eye: [3.4, -0.4, 3.5], look: [-7, 0.2, 0.4], fov: 52 },
  flag: { eye: [8.8, 3.2, 2.2], look: [-3, 0.1, 4.8], fov: 63 },
};

export function tracksideShot(cam, race, spot, dt) {
  const { main } = race.course;
  const { eye, look, fov } = TRACKSIDE[spot];
  const at = ([slot, right, up]) => { const [x, y, z] = pointOn(main, wrapSlot(main, Math.floor(slot)) + (slot % 1), right); return [x, y + up, z]; };
  cam.lens.position.set(...at(eye));
  cam.look.set(...at(look));
  cam.fov = fov;
  settle(cam, dt);
}

/** After the flag: circle the winner, nose first. */
export function circleKart(cam, kart, time, dt) {
  const a = kart.heading + Math.PI - 0.7 + time * 0.35;
  cam.lens.position.set(kart.x - Math.sin(a) * 6.4, kart.y + 2.5, kart.z - Math.cos(a) * 6.4);
  cam.look.set(kart.x, kart.y + 1.5, kart.z);
  cam.fov = 50;
  settle(cam, dt);
}

/** Beside the drawing paper: from high up behind the pack, so the road you drew can be recognised. */
export function kiteShot(cam, kart, time, dt) {
  const a = kart.heading + Math.sin(time * 0.1) * 0.25;
  if (cam.yaw === null) cam.yaw = a;
  cam.yaw += turnTo(cam.yaw, a) * (1 - Math.exp(-1.6 * dt));
  cam.lens.position.set(kart.x - Math.sin(cam.yaw) * 22, kart.y + 14, kart.z - Math.cos(cam.yaw) * 22);
  cam.look.set(kart.x + Math.sin(cam.yaw) * 3, kart.y, kart.z + Math.cos(cam.yaw) * 3);
  cam.fov = 60;
  settle(cam, dt);
}

/** The attract loop behind the menus: a slow crane shot over the pack. */
export function craneShot(cam, kart, time, dt) {
  const a = kart.heading + 2.5 + Math.sin(time * 0.12) * 0.7;
  const x = kart.x - Math.sin(a) * 11;
  const z = kart.z - Math.cos(a) * 11;
  if (cam.at.lengthSq() === 0) cam.at.set(x, kart.y + 5, z);
  cam.at.lerp(new THREE.Vector3(x, kart.y + 4.6, z), 1 - Math.exp(-3 * dt));
  cam.lens.position.copy(cam.at);
  cam.look.set(kart.x, kart.y + 1.2, kart.z);
  cam.fov = 55;
  settle(cam, dt);
}

function settle(cam, dt) {
  const { lens } = cam;
  cam.shake = Math.max(0, cam.shake - dt * 2.2);
  const s = cam.shake ** 2 * 0.5;
  if (s > 0) lens.position.add(new THREE.Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 1.6, Math.random() - 0.5).multiplyScalar(s));
  lens.lookAt(cam.look);
  const fov = cam.fov + cam.widen;
  if (Math.abs(lens.fov - fov) > 0.01) {
    lens.fov = fov;
    lens.updateProjectionMatrix();
  }
}
