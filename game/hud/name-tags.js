import { put } from './write-what-changed.js';

/** Pins a place and a name over every rival close enough to matter. `lens` is the camera the race is seen through. */
export function pinTags(hud, lens) {
  const { race, tags } = hud;
  const you = race.karts[hud.seat];
  const { clientWidth: wide, clientHeight: tall } = hud.root;
  const spot = lens.position.clone();
  race.karts.forEach((k, i) => {
    const tag = tags[i];
    if (!tag) return;
    const far = Math.hypot(k.x - lens.position.x, k.z - lens.position.z);
    spot.set(k.x, k.y + 3.9, k.z).project(lens);
    const inView = far > 6 && far < 62 && spot.z < 1 && Math.abs(spot.x) < 0.96 && !(spot.x > 0.46 && spot.y > 0.24);
    const seen = k !== you && inView && race.time > 0 && !hiddenByLeader(race, k, you);
    tag.hidden = !seen;
    if (!seen) return;
    put(hud, `tag${i}`, k.place, () => { tag.innerHTML = `<b>${k.place}</b>${k.racer.name}`; });
    tag.style.transform = `translate(-50%, -100%) translate(${((spot.x + 1) / 2) * wide}px, ${((1 - spot.y) / 2) * tall}px) scale(${Math.max(0.62, Math.min(1, 17 / far))})`;
  });
}

/** Two karts nose to tail share one tag, the one of the kart in front. */
const hiddenByLeader = (race, k, you) => race.karts.some((o) => o !== k && o !== you && o.place < k.place && Math.abs(o.metres - k.metres) < 5 && Math.abs(o.right - k.right) < 2.4);
