import { players } from '../race/one-or-two-players.js';
import { clock, ordinal } from '../maths.js';

const THREAD = 0.3; // seconds. Win by less and you won by a thread

const board = (menus, lines) => `<ol>${lines.map((l, i) => `<li class="${l.you ? 'you' : ''}" style="--c:${l.racer.thread}"><b>${i + 1}</b><img src="${menus.portraits[l.racer.index]}" alt=""><span>${l.name ?? l.racer.name}</span>${l.time ? `<time>${clock(l.time)}</time>` : ''}${l.points === undefined ? '' : `<em>${l.points} pts</em>`}</li>`).join('')}</ol>`;

/** The finishing order, with what the race earned you. After a time trial you can send the run to a friend. */
export function resultsScreen(menus, { race, rows, news, points, last, canDare }, next) {
  const people = players(race).map((i) => race.karts[i]).sort((a, b) => a.finalPlace - b.finalPlace);
  const lines = rows.map(({ kart, time }) => ({ racer: kart.racer, time, you: people.includes(kart), points: points?.[kart.id] }));
  if (race.ghost) lines.push({ racer: race.ghost.racer, name: race.ghost.sent ? `${race.ghost.racer.name} the ghost` : 'Your old best', time: race.ghost.time });
  lines.sort((a, b) => a.time - b.time);
  menus.show('results', `
    <h2>${headline(race, people, lines)}</h2>
    ${board(menus, lines)}
    <p class="news">${news.join(' ')}</p>
    <nav><button data-do="next" data-first class="main">${race.course.track.id.startsWith('own-') ? 'Draw again' : last ? 'Finish' : 'Next track'}</button><button data-do="again">Race again</button>${canDare ? '<button data-do="dare">Dare a friend</button>' : ''}<button data-do="quit">Quit to title</button></nav>`, next);
}

function headline(race, [you, other], lines) {
  if (other) return `${you.racer.name} beats ${other.racer.name}`;
  if (race.solo) return !race.ghost ? 'Run complete' : lines[0].you ? 'You beat the ghost!' : 'The ghost holds on';
  if (you.finalPlace > 1) return `You finished ${ordinal(you.finalPlace)}`;
  return lines[1].time - lines[0].time < THREAD ? 'You won by a thread!' : 'You won!';
}

export function podiumScreen(menus, { cup, table }, done) {
  menus.show('results podium', `
    <h2>${cup.name}</h2>
    ${board(menus, table)}
    <nav><button data-do="done" data-first class="main">Back to title</button></nav>`, { done });
}
