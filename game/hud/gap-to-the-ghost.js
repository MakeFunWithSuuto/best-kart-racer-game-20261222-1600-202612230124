import { put } from './write-what-changed.js';
import { clock } from '../maths.js';

const ROAD = 14; // metres. Further off than this and you are not on the same road

/** Alone on the road, the box that lists your rivals says how far up or down you are on the ghost. */
export function showGhostGap(hud, you) {
  const { race, faces, el } = hud;
  const { ghost } = race;
  if (!ghost) return;
  if (race.time < 1) hud.ghostAt = 0;
  else if (!you.finished) hud.ghostAt = placeOnTrail(ghost.trail, you, hud.ghostAt);
  const gap = you.finished ? you.finished - ghost.time : race.time - hud.ghostAt / 10;
  hud.place = race.time > 1 && gap > 0 ? 2 : 1;
  put(hud, 'gaps', race.time < 1 ? 'lined up' : gap.toFixed(1), () => {
    const word = race.time < 1 ? 'Beat the ghost' : `${Math.abs(gap).toFixed(1)} s ${gap > 0 ? 'behind' : 'ahead'}`;
    el.pack.innerHTML = `<b>${word}</b><span class="${gap > 0 ? 'behind' : 'ahead'}"><img src="${faces[ghost.racer.index]}" alt="">${ghost.sent ? ghost.racer.name : 'Your best'}<i>${clock(ghost.time)}</i></span>`;
  });
}

/**
 * The moment of the ghost's run when it was where you are now. Looks up to 20 seconds on, less than a lap, so laps never mix.
 * While one of you is in a zip cut the other missed, the last answer stands.
 */
function placeOnTrail(trail, you, from) {
  let best = from;
  let nearest = ROAD ** 2;
  for (let i = from; i < Math.min(trail.length, from + 200); i++) {
    const far = (trail[i][0] - you.x) ** 2 + (trail[i][2] - you.z) ** 2;
    if (far < nearest) [best, nearest] = [i, far];
  }
  return best;
}
