import { SLOT } from './road-geometry.js';
import { closedCurve, layRoad } from './lay-road.js';
import { addZipCut, tangentCut } from './zip-cut-shortcuts.js';
import { chalkRacingLine } from './racing-line.js';
import { placeTricks } from './road-tricks.js';
import { placeTins } from '../items/item-tins.js';
import { startingGrid } from '../race/twelve-kart-grid.js';

/** Turns a track's control points into a drivable course: road, zip cuts, racing line, tins, moving tricks, grid. */
export function buildCourse(pattern) {
  const track = cutToSize(pattern);
  const main = layMain(pattern);
  const course = { track, main, roads: [main], cuts: [], length: main.count * SLOT };
  for (const cut of track.cuts) addZipCut(course, cut);
  for (const [from, to] of track.zips ?? []) addZipCut(course, tangentCut(main, from, to));
  main.line = chalkRacingLine(main);
  course.tins = placeTins(course);
  course.elastic = track.elastic.map((f) => ({ slot: Math.round(f * main.count) % main.count, side: 0 }));
  course.tricks = placeTricks(course);
  course.grid = startingGrid(main);
  return course;
}

/** The road alone, without its cuts and furniture. */
export function layMain(pattern) {
  const { pts, zips, softness = zips ? 26 : 7, width } = cutToSize(pattern);
  return layRoad(closedCurve(pts, softness), true, width / 2);
}

/** Tracks are drawn small, like paper patterns, and enlarged here. */
function cutToSize(track, scale = 1.3) {
  const grow = ([x, z, ...rest]) => [x * scale, z * scale, ...rest];
  const cuts = track.cuts.map((c) => ({ from: grow(c.from), to: grow(c.to), via: c.via.map(grow) }));
  return { ...track, pts: track.pts.map(grow), cuts };
}
