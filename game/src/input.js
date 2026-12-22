import { clamp } from './maths.js';

const KEYS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], gas: ['ArrowUp', 'KeyW'], brake: ['ArrowDown', 'KeyS'],
  drift: ['Space', 'ShiftLeft', 'ShiftRight'], item: ['KeyE', 'Enter', 'KeyX'], back: ['KeyC'],
};

/** Reads the keyboard, or the mouse when mouse steering is on: point to steer, hold left to drift, right-click for the item. */
export function listenForDriver(canvas) {
  const down = new Set();
  const mouse = { on: false, x: 0, drift: false, item: false };
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    down.add(e.code);
  });
  addEventListener('keyup', (e) => down.delete(e.code));
  addEventListener('blur', () => { down.clear(); mouse.drift = mouse.item = false; });
  addEventListener('mousemove', (e) => { mouse.x = clamp((e.clientX / innerWidth - 0.5) * 3.2, -1, 1); });
  addEventListener('mousedown', (e) => { if (e.button === 0) mouse.drift = true; if (e.button === 2) mouse.item = true; });
  addEventListener('mouseup', (e) => { if (e.button === 0) mouse.drift = false; if (e.button === 2) mouse.item = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const held = (name) => KEYS[name].some((k) => down.has(k));
  let steer = 0;
  return {
    mouse,
    lookingBack: () => held('back'),
    read(dt) {
      const want = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
      const rate = want === 0 || want * steer < 0 ? 11 : 6.5;
      steer += clamp(want - steer, -rate * dt, rate * dt);
      const useMouse = mouse.on && want === 0;
      return {
        steer: useMouse ? mouse.x : steer,
        gas: held('gas') || (mouse.on && !held('brake')) ? 1 : 0,
        brake: held('brake') ? 1 : 0,
        drift: held('drift') || (mouse.on && mouse.drift),
        item: held('item') || (mouse.on && mouse.item),
      };
    },
  };
}
