import { put } from './write-what-changed.js';

/** Pins a place and a name over the rivals close enough to matter, nearest first. A tag that would cover another stays away. */
export function pinTags(hud, lens) {
  const { race, tags } = hud;
  if (!tags.length) return;
  const { clientWidth: wide, clientHeight: tall } = hud.root;
  const letter = Math.min(wide / 90, tall * 0.016); // close to one letter of a full-size tag
  const spot = lens.position.clone();
  const near = race.karts.map((kart, i) => ({ kart, tag: tags[i], i, far: Math.hypot(kart.x - lens.position.x, kart.z - lens.position.z) })).sort((a, b) => a.far - b.far);
  const news = { x: 14 * letter, y: 21 * letter, half: 14 * letter, high: 6 * letter }; // where small news is written
  const taken = hud.el.shout.matches('.show.aside') ? [news] : [];
  for (const { kart, tag, i, far } of near) {
    spot.set(kart.x, kart.y + 3.9, kart.z).project(lens);
    const x = ((spot.x + 1) / 2) * wide;
    const y = ((1 - spot.y) / 2) * tall;
    const scale = Math.max(0.62, Math.min(1, 17 / far));
    const inView = far > 6 && far < 62 && spot.z < 1 && Math.abs(spot.x) < 0.96 && !(spot.x > 0.46 && spot.y > 0.24);
    const half = (kart.racer.name.length * 0.55 + 2.4) * letter * scale;
    const covers = taken.some((t) => Math.abs(t.x - x) < t.half + half && Math.abs(t.y - y) < t.high);
    tag.hidden = kart.id === hud.seat || race.time <= 0 || !inView || covers;
    if (tag.hidden) continue;
    taken.push({ x, y, half, high: 3.4 * letter });
    put(hud, `tag${i}`, kart.place, () => { tag.innerHTML = `<b>${kart.place}</b>${kart.racer.name}`; });
    tag.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px) scale(${scale})`;
  }
}
