import * as THREE from 'three';
import { tensionOf } from '../kart.js';
import { CLOTHS, feltBump } from './cloth.js';
import { layRoadMeshes, lightLamps } from './road.js';
import { postBendSigns } from './signs.js';
import { dressScenery } from './scenery.js';
import { buildKart, poseKart } from './karts.js';
import { layRibbons, refreshRibbons } from './ribbons.js';
import { buildNotions, syncNotions } from './notions.js';
import { createSparks, stepSparks, throwSparks } from './sparks.js';
import { createCamera } from './camera.js';
import { hangStreaks, rushPast } from './streaks.js';

export const BAND = { bottom: 0.13 }; // share of the screen the race display covers

/** Owns the renderer and whatever race is currently on show. */
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const stage = { renderer, felt: feltBump(), camera: createCamera(1), set: null, covered: { left: 0, bottom: 0 }, clock: 0, pace: { time: 0, frames: 0, sharpness: 1 } };
  stage.fit = () => {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75) * stage.pace.sharpness);
    renderer.setSize(w, h, false);
    const { lens } = stage.camera;
    lens.aspect = w / h;
    const { left, bottom } = stage.covered;
    lens.setViewOffset(w, h, w * left * -0.5, h * bottom * 0.5, w, h);
    lens.updateProjectionMatrix();
  };
  addEventListener('resize', stage.fit);
  stage.fit();
  return stage;
}

/** Moves the middle of the picture clear of whatever covers the left or the bottom of the screen. */
export function makeRoom(stage, { left = 0, bottom = 0 } = {}) {
  stage.covered = { left, bottom };
  stage.fit();
}

/** Builds the scene for a race: cloth world, karts, seams, tins. */
export function openRace(stage, race) {
  closeRace(stage);
  const cloth = CLOTHS[race.course.track.cloth];
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(cloth.fog, 130, 520);
  const sun = new THREE.DirectionalLight(cloth.sun, cloth.light);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 58, bottom: -58, near: 10, far: 220 });
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0004;
  const road = layRoadMeshes(race.course, cloth, stage.felt);
  const racers = race.karts.map((k) => k.racer);
  const ribbons = layRibbons(race.course, race.seams, racers, race.you);
  const models = racers.map((r) => buildKart(r, stage.felt));
  const notions = buildNotions(race.course, stage.felt);
  const sparks = createSparks();
  const streaks = hangStreaks();
  const fill = new THREE.DirectionalLight('#ffffff', cloth.night ? 0.7 : 0.95); // follows the camera so no kart shows you a dark back
  scene.add(
    new THREE.HemisphereLight(cloth.sky[1], cloth.patches[0], cloth.night ? 1.5 : 1.35), new THREE.AmbientLight(cloth.shade, cloth.night ? 0.9 : 0.35), sun, sun.target,
    dressScenery(race.course, cloth, race.course.track.cloth, stage.felt), road, postBendSigns(race.course, cloth), ribbons, notions.group, sparks.points, streaks, fill, fill.target, ...models.map((m) => m.root),
  );
  stage.set = { scene, sun, road, ribbons, models, notions, sparks, streaks, fill, race, cloth };
  stage.camera.yaw = null;
  stage.camera.at.set(0, 0, 0);
}

function closeRace(stage) {
  stage.set?.scene.traverse((o) => {
    if (!o.geometry?.userData.shared) o.geometry?.dispose();
    for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); }
  });
  stage.set = null;
}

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

function moveGhost({ root, trail }, time) {
  const at = Math.min(trail.length - 2, Math.max(0, time * 10));
  const i = Math.floor(at);
  if (!trail[i + 1]) return;
  const [x, y, z, h] = trail[i];
  const [x2, y2, z2, h2] = trail[i + 1];
  root.position.set(x, y, z).lerp(new THREE.Vector3(x2, y2, z2), at - i);
  root.rotation.y = h + (h2 - h) * (at - i);
}

export function drawRace(stage, dt, focus) {
  syncRace(stage, dt, focus);
  const eye = stage.camera.lens.position;
  for (const { root } of stage.set.models) if (root.position.distanceTo(eye) < 4.4) root.visible = false; // never block the view
  stage.set.fill.position.copy(eye);
  stage.set.fill.target.position.set(focus.x, focus.y, focus.z);
  stage.renderer.render(stage.set.scene, stage.camera.lens);
}

/** Trades sharpness for smoothness: after a slow second the picture is drawn with fewer pixels. */
export function keepPace(stage, dt) {
  const { pace } = stage;
  pace.time += dt;
  if (++pace.frames < 50) return;
  if (pace.time / pace.frames > 1 / 42 && pace.sharpness > 0.5) {
    pace.sharpness *= 0.82;
    stage.fit();
  }
  pace.time = pace.frames = 0;
}

/** Brings the scene up to date with the race without drawing it. */
export function syncRace(stage, dt, focus) {
  const { set, renderer } = stage;
  const { race } = set;
  stage.clock += dt;
  if (set.ghost) moveGhost(set.ghost, race.time);
  race.karts.forEach((k, i) => {
    poseKart(set.models[i], k, stage.clock, dt);
    if (dt > 0) trailSparks(set.sparks, k, dt);
  });
  refreshRibbons(set.ribbons);
  syncNotions(set.notions, race, stage.clock);
  lightLamps(set.road, race.phase === 'lights' ? Math.max(0, Math.floor(race.time + 3)) + (race.time > -3 ? 1 : 0) : race.time < 2.5 ? 'go' : null);
  rushPast(set.streaks, focus, dt);
  stepSparks(set.sparks, dt, renderer.domElement.height);
  const reach = new THREE.Vector3(Math.sin(focus.heading) * 22, 0, Math.cos(focus.heading) * 22);
  set.sun.target.position.set(focus.x, focus.y, focus.z).add(reach);
  set.sun.position.copy(set.sun.target.position).add(new THREE.Vector3(-46, 78, 34));
}

export const TENSION_COLOURS = ['#fff6df', '#ffe14d', '#ff8a1f', '#ff3fa0'];

/** Lint off soft ground, needle sparks while a drift winds, streaks under boost. */
function trailSparks(sparks, k, dt) {
  const back = (side, up = 0.25, reach = 1.1) => [k.x - Math.sin(k.heading) * reach - Math.cos(k.heading) * side, k.y + up, k.z - Math.cos(k.heading) * reach + Math.sin(k.heading) * side];
  const chance = (rate) => Math.random() < rate * dt;
  if (k.rough && k.speed > 7 && !k.air) for (const s of [-0.9, 0.9]) if (chance(26)) throwSparks(sparks, 'puff', 1, back(s), { colour: '#fff3da', speed: 1.4, up: 2, size: 0.85, life: 0.6 });
  if (k.drift.dir !== 0 && !k.air) {
    const colour = TENSION_COLOURS[tensionOf(k)];
    for (const s of [-1, 1]) if (chance(48)) throwSparks(sparks, 'spark', 1, back(s, 0.2, 1.2), { colour, speed: 3.4, up: 3.4, size: 0.5 + tensionOf(k) * 0.14, life: 0.34, spread: 0.2 });
    for (const s of [-1, 1]) if (chance(34)) throwSparks(sparks, 'puff', 1, back(s, 0.2, 1.5), { colour: '#fff6e6', speed: 1.4, up: 1.6, size: 1.0, life: 0.7 });
  }
  if (k.boost.time > 0 && chance(40)) throwSparks(sparks, 'spark', 1, back(0, 0.8, 1.9), { colour: '#ffd23f', speed: 2, up: 1, size: 0.7, life: 0.35 });
  if (k.stitches > 0 && k.speed > 12 && chance(26)) throwSparks(sparks, 'snip', 1, back(0, 0.3, 1.4), { colour: k.racer.thread, speed: 1.6, up: 3, size: 0.45, life: 0.5, fall: 5 });
}

/** One burst per race event, so every hit, pickup and cut can be read at a glance. */
export function burstFor(stage, event) {
  const { sparks } = stage.set;
  const k = event.kart;
  const at = [k.x, k.y + 1, k.z];
  if (event.type === 'spin') {
    throwSparks(sparks, 'star', 14, at, { colour: '#ffe14d', speed: 7, up: 8, size: 0.75, life: 0.9, fall: 9 });
    throwSparks(sparks, 'puff', 12, at, { colour: '#ffffff', speed: 5, up: 4, size: 1.6, life: 0.6 });
    if (event.kart.id === stage.set.race.you) stage.camera.shake = 1;
  } else if (event.type === 'tin') {
    for (const colour of ['#ff3f8e', '#ffd23f', '#fffaf0']) throwSparks(sparks, 'star', 5, at, { colour, speed: 6, up: 7, size: 0.5, life: 0.6, fall: 10 });
  } else if (event.type === 'boost') {
    throwSparks(sparks, 'puff', 9, at, { colour: TENSION_COLOURS[event.level], speed: 4, up: 2, size: 1.1, life: 0.4 });
  } else if (event.type === 'snip') {
    throwSparks(sparks, 'snip', 16, [k.x, k.y + 0.4, k.z], { colour: stage.set.race.karts[event.loser].racer.thread, speed: 5, up: 6, size: 0.6, life: 0.7, fall: 9 });
  } else if (event.type === 'land' || event.type === 'bump') {
    throwSparks(sparks, 'puff', 6, [k.x, k.y + 0.2, k.z], { colour: '#fff3da', speed: 3, up: 1.5, size: 0.9, life: 0.4 });
    if (event.type === 'bump' && k.id === stage.set.race.you) stage.camera.shake = 0.5;
  } else if (event.type === 'finish') {
    for (const colour of ['#ffc91f', '#e8303a', '#19b5f1', '#74d420', '#ff4fa3']) throwSparks(sparks, 'star', 26, [k.x, k.y + 3, k.z], { colour, speed: 13, up: 13, size: 0.6, life: 2.4, fall: 7, drag: 1, spread: 3 });
  } else if (event.type === 'cut') {
    throwSparks(sparks, 'puff', 14, at, { colour: '#fff3da', speed: 5, up: 4, size: 1.3, life: 0.6 });
  }
}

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
