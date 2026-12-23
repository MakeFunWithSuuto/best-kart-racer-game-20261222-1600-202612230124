import { clamp } from '../maths.js';

const LEFT_HAND = { left: ['KeyA'], right: ['KeyD'], gas: ['KeyW'], brake: ['KeyS'], drift: ['Space', 'ShiftLeft'], item: ['KeyE', 'KeyX'], back: ['KeyC'] };
const RIGHT_HAND = { left: ['ArrowLeft'], right: ['ArrowRight'], gas: ['ArrowUp'], brake: ['ArrowDown'], drift: ['ShiftRight', 'Slash'], item: ['Enter'], back: ['Period'] };
const BOTH_HANDS = Object.fromEntries(Object.keys(LEFT_HAND).map((name) => [name, [...LEFT_HAND[name], ...RIGHT_HAND[name]]]));

/**
 * Reads the keyboard, gamepads, or the mouse when mouse steering is on: point to steer, hold left to drift, right-click for the item.
 * `share(true)` splits the keyboard: player one on W A S D, player two on the arrows.
 */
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

  let hands = [BOTH_HANDS];
  const steer = [0, 0];
  const held = (seat, name) => hands[seat][name].some((k) => down.has(k));

  function read(seat, dt) {
    const pad = padFor(seat, hands.length);
    const useMouse = mouse.on && hands.length === 1;
    const want = clamp((held(seat, 'right') ? 1 : 0) - (held(seat, 'left') ? 1 : 0) + pad.steer, -1, 1);
    const rate = want === 0 || want * steer[seat] < 0 ? 11 : 6.5;
    steer[seat] += clamp(want - steer[seat], -rate * dt, rate * dt);
    const brake = held(seat, 'brake') || pad.brake;
    return {
      steer: useMouse && want === 0 ? mouse.x : steer[seat],
      gas: held(seat, 'gas') || pad.gas || (useMouse && !brake) ? 1 : 0,
      brake: brake ? 1 : 0,
      drift: held(seat, 'drift') || pad.drift || (useMouse && mouse.drift),
      item: held(seat, 'item') || pad.item || (useMouse && mouse.item),
    };
  }

  return {
    mouse,
    share(two) { hands = two ? [LEFT_HAND, RIGHT_HAND] : [BOTH_HANDS]; steer.fill(0); },
    lookingBack: (seat) => held(seat, 'back') || padFor(seat, hands.length).back,
    read: (dt) => hands.map((_, seat) => read(seat, dt)),
  };
}

const NO_PAD = { steer: 0, gas: false, brake: false, drift: false, item: false, back: false };

/** A lone gamepad goes to the second player when two are racing, so the other can keep the keyboard. */
function padFor(seat, seats) {
  const pads = [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected && p.mapping === 'standard');
  const pad = seats === 2 && pads.length === 1 ? [null, pads[0]][seat] : pads[seat];
  if (!pad) return NO_PAD;
  const on = (...buttons) => buttons.some((b) => pad.buttons[b]?.pressed);
  const stick = Math.abs(pad.axes[0]) > 0.18 ? pad.axes[0] : 0;
  return { steer: stick + (on(15) ? 1 : 0) - (on(14) ? 1 : 0), gas: on(0, 7), brake: on(1, 6), drift: on(4, 5), item: on(2), back: on(3) };
}
