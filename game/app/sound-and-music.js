import { clamp } from '../maths.js';

const TUNES = { // one bar per string; letters are scale steps, dots are rests
  gingham: { bpm: 152, root: 57, scale: [0, 2, 4, 5, 7, 9, 11], bass: 'a.c.e.c.', lead: ['e.gea.g.', 'e.cde...', 'f.afg.e.', 'd.bcd...'] },
  corduroy: { bpm: 144, root: 55, scale: [0, 2, 3, 5, 7, 8, 10], bass: 'a..ae.a.', lead: ['a.cde.dc', 'e.g.e...', 'f.edc.de', 'a...e...'] },
  denim: { bpm: 156, root: 60, scale: [0, 2, 4, 5, 7, 9, 10], bass: 'a.a.e.g.', lead: ['c.e.g.a.', 'g.e.c.d.', 'f.a.g.e.', 'c...g...'] },
  lace: { bpm: 148, root: 62, scale: [0, 2, 4, 6, 7, 9, 11], bass: 'a.e.c.e.', lead: ['g.f.e.c.', 'd.e.g...', 'a.g.e.d.', 'e...c...'] },
  velvet: { bpm: 140, root: 53, scale: [0, 2, 3, 5, 7, 9, 10], bass: 'a.ae.ca.', lead: ['a..c.e.d', 'c..a....', 'd..f.e.c', 'a..e....'] },
  tartan: { bpm: 158, root: 58, scale: [0, 2, 4, 5, 7, 9, 10], bass: 'aaaaeeee', lead: ['a.abc.ec', 'd.dcb.g.', 'a.abc.ea', 'g.edc...'] },
};
const pitch = (tune, letter, up = 0) => 440 * 2 ** ((tune.root + tune.scale['abcdefg'.indexOf(letter)] + up - 69) / 12);

/** Everything you hear is synthesised here: engine, needle, hits, items and a tune per cloth. */
export function createSound() {
  let ctx = null;
  let out = null;
  let engine = null;
  let needle = null;
  let tune = null;
  let beat = 0;
  let due = 0;
  let muted = false;

  const wake = () => {
    if (ctx) { ctx.resume(); return; }
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = muted ? 0 : 0.55;
    const squash = ctx.createDynamicsCompressor();
    out.connect(squash).connect(ctx.destination);
    engine = hum('sawtooth', 420);
    needle = hum('square', 1600);
  };

  function hum(type, cut) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    filter.frequency.value = cut;
    gain.gain.value = 0;
    osc.connect(filter).connect(gain).connect(out);
    osc.start();
    return { osc, filter, gain };
  }

  function note(freq, at, length, { type = 'triangle', loud = 0.2, slide = 1 } = {}) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function hiss(at, length, { loud = 0.2, cut = 1200, type = 'bandpass' } = {}) {
    const frames = Math.ceil(ctx.sampleRate * length);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = type;
    filter.frequency.value = cut;
    gain.gain.value = loud;
    src.connect(filter).connect(gain).connect(out);
    src.start(at);
  }

  const CUES = {
    lamp: (t) => note(330, t, 0.28, { type: 'square', loud: 0.12 }),
    go: (t) => { note(660, t, 0.6, { type: 'square', loud: 0.16 }); note(990, t, 0.6, { loud: 0.12 }); },
    boost: (t, e) => { note(160 + e.level * 60, t, 0.35, { type: 'sawtooth', loud: 0.22, slide: 3.2 }); hiss(t, 0.35, { loud: 0.25, cut: 900 }); },
    tension: (t, e) => note([0, 520, 700, 940][e.level], t, 0.12, { type: 'square', loud: 0.1, slide: 1.3 }),
    ride: (t, e) => { note(440 + e.level * 90, t, 0.1, { loud: 0.12 }); note(660 + e.level * 90, t + 0.06, 0.14, { loud: 0.12 }); },
    thread: (t) => { hiss(t, 0.3, { loud: 0.3, cut: 2600 }); [0, 7, 12].forEach((s, i) => note(780 * 2 ** (s / 12), t + i * 0.05, 0.16, { loud: 0.16 })); },
    spin: (t) => { hiss(t, 0.25, { loud: 0.6, cut: 500, type: 'lowpass' }); note(500, t, 0.8, { type: 'triangle', loud: 0.3, slide: 0.2 }); },
    blocked: (t) => { note(1400, t, 0.3, { loud: 0.25, slide: 0.8 }); note(2100, t, 0.2, { loud: 0.15 }); },
    tin: (t) => [0, 4, 7, 12].forEach((s, i) => note(520 * 2 ** (s / 12), t + i * 0.045, 0.12, { loud: 0.16 })),
    drawn: (t) => note(1040, t, 0.2, { type: 'square', loud: 0.1 }),
    use: (t) => note(300, t, 0.2, { type: 'sawtooth', loud: 0.18, slide: 2.4 }),
    snip: (t) => { hiss(t, 0.05, { loud: 0.4, cut: 4200 }); hiss(t + 0.08, 0.05, { loud: 0.4, cut: 5200 }); },
    cut: (t) => { for (let i = 0; i < 9; i++) note(500 + i * 110, t + i * 0.028, 0.04, { type: 'square', loud: 0.07 }); },
    bump: (t) => note(120, t, 0.16, { type: 'sine', loud: 0.5, slide: 0.5 }),
    nudge: (t) => note(170, t, 0.1, { type: 'sine', loud: 0.3, slide: 0.6 }),
    land: (t) => note(90, t, 0.12, { type: 'sine', loud: 0.35, slide: 0.6 }),
    lap: (t) => [0, 5, 9].forEach((s, i) => note(660 * 2 ** (s / 12), t + i * 0.09, 0.2, { loud: 0.18 })),
    finish: (t) => [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => note(523 * 2 ** (s / 12), t + i * 0.11, 0.3, { type: 'square', loud: 0.14 })),
    click: (t) => note(620, t, 0.06, { type: 'square', loud: 0.07 }),
  };

  return {
    wake,
    mute(quiet) { muted = quiet; if (out) out.gain.value = quiet ? 0 : 0.55; },
    cue(type, event = {}) { if (ctx && CUES[type]) CUES[type](ctx.currentTime, event); },
    playTune(name) { tune = TUNES[name] ?? null; beat = 0; due = 0; },
    /** Engine and needle pitch follow the kart; the tune is scheduled a little ahead. */
    follow(kart, fast) {
      if (!ctx) return;
      const now = ctx.currentTime;
      const v = kart ? clamp(kart.speed / 32, 0, 1.4) : 0;
      engine.osc.frequency.setTargetAtTime(48 + v * 92 + (kart?.boost.time > 0 ? 24 : 0), now, 0.05);
      engine.gain.gain.setTargetAtTime(kart ? 0.05 + v * 0.05 : 0, now, 0.1);
      const sewing = kart?.sewing && Math.floor(now * 26) % 2 === 0;
      needle.osc.frequency.setTargetAtTime(210 + (kart?.drift.wound ?? 0) * 60, now, 0.02);
      needle.gain.gain.setTargetAtTime(sewing ? 0.035 : 0, now, 0.006);
      if (!tune) return;
      const step = 30 / (tune.bpm * (fast ? 1.14 : 1));
      if (due < now) due = now + 0.03;
      while (due < now + 0.14) {
        const bar = Math.floor(beat / 8);
        const k = beat % 8;
        const shift = [0, 0, 5, 7][bar % 4];
        const b = tune.bass[k];
        const l = tune.lead[bar % 4][k];
        if (b !== '.') note(pitch(tune, b, shift - 24), due, step * 1.4, { loud: 0.17 });
        if (l !== '.') note(pitch(tune, l, bar % 8 > 3 ? 12 : 0), due, step * 1.7, { type: 'square', loud: 0.045 });
        if (k % 4 === 2) hiss(due, 0.09, { loud: 0.12, cut: 2600 });
        hiss(due, 0.03, { loud: 0.05, cut: 7000 });
        due += step;
        beat++;
      }
    },
  };
}
