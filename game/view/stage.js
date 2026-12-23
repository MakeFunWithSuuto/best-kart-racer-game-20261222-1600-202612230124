import * as THREE from 'three';
import { CLOTHS, feltBump } from './cloth-textures.js';
import { layRoadMeshes, lightLamps } from './road-and-hems.js';
import { postBendSigns } from './bend-signs.js';
import { dressScenery } from './cloth-scenery.js';
import { runMachine } from './giant-sewing-room.js';
import { buildKart, poseKart } from './stuffed-racers.js';
import { layRibbons, refreshRibbons } from './sewn-seams.js';
import { buildNotions, syncNotions } from './tins-and-flying-items.js';
import { hangTricks, moveTricks } from './moving-road-tricks.js';
import { createSparks, stepSparks } from './sparks.js';
import { trailSparks } from './bursts-for-hits-and-boosts.js';
import { moveGhost } from './time-trial-ghost.js';
import { createCamera } from './cameras.js';
import { hangStreaks, rushPast } from './speed-streaks.js';

export const ONE_VIEW = { bottom: 0.05 }; // share of the screen to keep under your kart for the race display
export const TWO_VIEWS = { bottom: 0.08, split: true };

/** Owns the renderer and whatever race is currently on show. `eyes` are the cameras, two when the screen is split. */
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const eyes = [createCamera(1), createCamera(1)];
  const stage = { renderer, felt: feltBump(), eyes, camera: eyes[0], set: null, covered: {}, clock: 0, pace: { time: 0, frames: 0, sharpness: 1 } };
  stage.fit = () => {
    const { left = 0, bottom = 0, split = false } = stage.covered;
    const w = split ? innerWidth / 2 : innerWidth;
    const h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75) * stage.pace.sharpness);
    renderer.setSize(innerWidth, h, false);
    for (const cam of eyes) {
      cam.widen = split ? 10 : 0;
      cam.lens.aspect = w / h;
      cam.lens.setViewOffset(w, h, w * left * -0.5, h * bottom * 0.5, w, h);
      cam.lens.updateProjectionMatrix();
    }
  };
  addEventListener('resize', stage.fit);
  stage.fit();
  return stage;
}

/** Moves the middle of the picture clear of whatever covers the `left` or the `bottom` of the screen, or splits it in two. */
export function makeRoom(stage, covered = {}) {
  stage.covered = covered;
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
  const scenery = dressScenery(race.course, cloth, race.course.track.cloth, stage.felt);
  const road = layRoadMeshes(race.course, cloth, stage.felt);
  const racers = race.karts.map((k) => k.racer);
  const ribbons = layRibbons(race.course, race.seams, racers, race.you);
  const models = racers.map((r) => buildKart(r, stage.felt));
  const notions = buildNotions(race.course, stage.felt);
  const tricks = hangTricks(race.course, stage.felt);
  const sparks = createSparks();
  const streaks = stage.eyes.map(hangStreaks);
  const fill = new THREE.DirectionalLight('#ffffff', cloth.night ? 0.7 : 0.95); // follows the camera so no kart shows you a dark back
  scene.add(
    new THREE.HemisphereLight(cloth.sky[1], cloth.patches[0], cloth.night ? 1.5 : 1.35), new THREE.AmbientLight(cloth.shade, cloth.night ? 0.9 : 0.35), sun, sun.target,
    scenery.group, road, postBendSigns(race.course, cloth), ribbons, notions.group, tricks.group, sparks.points, ...streaks, fill, fill.target, ...models.map((m) => m.root),
  );
  stage.set = { scene, sun, scenery, road, ribbons, models, notions, tricks, sparks, streaks, fill, race, cloth };
  for (const cam of stage.eyes) {
    cam.yaw = null;
    cam.at.set(0, 0, 0);
  }
}

function closeRace(stage) {
  stage.set?.scene.traverse((o) => {
    if (!o.geometry?.userData.shared) o.geometry?.dispose();
    for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); }
  });
  stage.set = null;
}

/** Brings the scene up to date with the race without drawing it. */
export function syncRace(stage, dt, watched) {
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
  moveTricks(set.tricks, race.time);
  runMachine(set.scenery.moving, stage.clock);
  lightLamps(set.road, race.phase === 'lights' ? Math.max(0, Math.floor(race.time + 3)) + (race.time > -3 ? 1 : 0) : race.time < 2.5 ? 'go' : null);
  watched.forEach((kart, i) => rushPast(set.streaks[i], kart, dt));
  stepSparks(set.sparks, dt, renderer.domElement.height);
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
