/** Writes to the page only what changed since the last frame. */
export function put(hud, key, value, write) {
  if (hud.shown[key] === value) return;
  hud.shown[key] = value;
  write(value);
}
