import { earn, earnFinish } from './what-your-driving-earns.js';
import { ITEMS } from '../items/fourteen-items.js';
import { ROAD_TRICKS } from '../tracks/road-tricks.js';
import { clock, ordinal } from '../maths.js';

/** Big news fills the middle of the screen. Pass `aside` to keep small news out of the way of the road. */
export function shout(hud, text, { tone = 'plain', small = '', time = 1.5, aside = false } = {}) {
  hud.el.shout.innerHTML = `<b>${text}</b>${small ? `<span>${small}</span>` : ''}`;
  hud.el.shout.className = 'shout';
  void hud.el.shout.offsetWidth;
  hud.el.shout.className = `shout show ${tone} ${aside ? 'aside' : ''}`;
  hud.shoutUntil = hud.race.time + time;
}

/** Says in two words what just happened to you, or what you did to someone. */
export function narrate(hud, event) {
  const { race } = hud;
  const { type, kart } = event;
  const { name } = kart.racer;
  if (type === 'snip' && (kart.id === hud.seat || event.loser === hud.seat)) {
    if (race.time < (hud.quietUntil ?? 0)) return; // seams cross all the time, so mention it now and then
    hud.quietUntil = race.time + 7;
  }
  if (kart.id !== hud.seat) {
    if (type === 'snip' && event.loser === hud.seat) shout(hud, 'Seam cut!', { tone: 'bad', small: `${name} drifted across it`, aside: true });
    if (type === 'spin' && event.by === hud.seat) shout(hud, `${name} spins!`, { tone: 'good', small: `Your ${ITEMS[event.cause].name}` });
    return;
  }
  const says = {
    cut: () => shout(hud, 'Zip cut!', { tone: 'good', small: 'Boost through the shortcut', aside: true }),
    neat: () => earn(hud, 'neat', `${event.name}, line held ${Math.round(event.share * 100)}%`, `+${event.gain} km/h`),
    unzip: () => earn(hud, event.saved > 0 ? 'good' : 'plain', 'Zip cut', event.saved > 0 ? `${event.saved.toFixed(1)} s saved` : `${(-event.saved).toFixed(1)} s lost. Boost through it`),
    climb: () => shout(hud, `Up ${event.from - event.to} places!`, { tone: 'good', small: `${ordinal(event.from)} to ${ordinal(event.to)} in ten seconds`, aside: true }),
    dropped: () => shout(hud, 'Item lost!', { tone: 'bad', small: `${race.karts[event.by].racer.name} threw mothballs`, aside: true }),
    snip: () => shout(hud, 'Snip!', { small: `You cut ${race.karts[event.loser].racer.name}'s seam`, aside: true }),
    spin: () => shout(hud, 'Spun!', { tone: 'bad', small: `${(ITEMS[event.cause] ?? ROAD_TRICKS[event.cause]).name}. One spin, then you are safe.` }),
    thread: () => {
      shout(hud, 'Threaded!', { tone: 'good', small: `Shaved past the ${ROAD_TRICKS[event.trick.type].name}`, aside: true });
      earn(hud, 'good', 'Threaded the gap', '+22 km/h');
    },
    blocked: () => shout(hud, 'Blocked!', { tone: 'good', small: 'The thimble took it' }),
    ride: () => event.level > 1 && shout(hud, event.level === 3 ? 'Triple stitch!' : 'Double stitch!', { tone: 'stitch', small: 'Riding your own seam', aside: true }),
    lap: () => {
      showSplit(hud, event.took, Math.min(kart.bestLap, event.took));
      shout(hud, event.lap === race.laps - 1 ? 'Final lap!' : `Lap ${event.lap + 1}`, { small: 'Your seams are waiting', time: 2 });
    },
    finish: () => {
      earnFinish(hud, kart, event.place);
      shout(hud, 'Finish!', { tone: 'stitch', small: `${event.place === 1 ? 'First' : `Place ${event.place}`} in ${clock(kart.finished)}`, time: 6, aside: true });
    },
  };
  says[type]?.();
}

function showSplit(hud, took, best) {
  hud.el.split.textContent = took <= best ? `${clock(took)} best lap` : `${clock(took)}  +${(took - best).toFixed(2)}`;
}
