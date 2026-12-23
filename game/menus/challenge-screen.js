import { RACERS } from '../racers/sixteen-racers.js';
import { SPEED_CLASSES } from '../racers/speed-and-grip.js';
import { clock } from '../maths.js';

/** What you see when you open a link somebody sent: whose ghost it is, the road and the time to beat. */
export function challengeScreen(menus, { track, racer, speed, time }, go) {
  const { name, thread } = RACERS[racer];
  menus.show('sheet pause dare', `
    <img src="${menus.portraits[racer]}" alt="" style="--c:${thread}">
    <h2>Beat ${clock(time)}</h2>
    <p>A friend drove ${name} for three laps of ${track.name} in ${SPEED_CLASSES[speed].name}. Their ghost is waiting on the line.</p>
    <nav><button data-do="race" data-first class="main">Race the ghost</button><button data-do="back">Not now</button></nav>`, go);
}
