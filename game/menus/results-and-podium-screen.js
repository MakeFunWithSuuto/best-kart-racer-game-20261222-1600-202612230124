import { players } from '../race/one-or-two-players.js';
import { clock, ordinal } from '../maths.js';

/** The finishing order, with what the race earned you. */
export function resultsScreen(menus, { race, rows, news, points, last }, next) {
  const people = players(race).map((i) => race.karts[i]).sort((a, b) => a.finalPlace - b.finalPlace);
  const [you, other] = people;
  const line = other ? `${you.racer.name} beats ${other.racer.name}` : race.solo ? 'Run complete' : you.finalPlace === 1 ? 'You won by a thread!' : `You finished ${ordinal(you.finalPlace)}`;
  menus.show('results', `
    <h2>${line}</h2>
    <ol>${rows.map((r, i) => `<li class="${people.includes(r.kart) ? 'you' : ''}" style="--c:${r.kart.racer.thread}"><b>${i + 1}</b><img src="${menus.portraits[r.kart.racer.index]}" alt=""><span>${r.kart.racer.name}</span><time>${clock(r.time)}</time>${points ? `<em>${points[r.kart.id]} pts</em>` : ''}</li>`).join('')}</ol>
    <p class="news">${news.join(' ')}</p>
    <nav><button data-do="next" data-first class="main">${race.course.track.id.startsWith('own-') ? 'Draw again' : last ? 'Finish' : 'Next track'}</button><button data-do="again">Race again</button><button data-do="quit">Quit to title</button></nav>`, next);
}

export function podiumScreen(menus, { cup, table }, done) {
  menus.show('results podium', `
    <h2>${cup.name}</h2>
    <ol>${table.map((t, i) => `<li class="${t.you ? 'you' : ''}" style="--c:${t.racer.thread}"><b>${i + 1}</b><img src="${menus.portraits[t.racer.index]}" alt=""><span>${t.racer.name}</span><em>${t.points} pts</em></li>`).join('')}</ol>
    <nav><button data-do="done" data-first class="main">Back to title</button></nav>`, { done });
}
