import { $, game, menus, save, stage } from './session.js';
import { startRace } from './start-a-race.js';
import { pickDuoTrack, showDrawing, showTitle } from './game-modes.js';
import { bestRun, keepGhost, recordRace } from './medals-and-best-laps.js';
import { packChallenge } from './challenge-links.js';
import { copyLink } from './copy-a-link.js';
import { podiumScreen, resultsScreen } from '../menus/results-and-podium-screen.js';
import { finalStandings } from '../race/gaps-in-seconds.js';
import { CUPS, TRACKS } from '../tracks/all-tracks-and-cups.js';
import { SPEED_CLASSES } from '../racers/speed-and-grip.js';
import { makeRoom } from '../view/stage.js';
import { clock } from '../maths.js';

const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];

/** Saves what one player's race earned, and says so. */
function keepRecords({ race, setup, trail }) {
  const you = race.karts[race.you];
  const news = [];
  if (race.solo) {
    if (setup.mirror) return ['Inside out runs are not kept.'];
    const fresh = keepGhost(save, setup.trackId, save.last.speed, { racer: you.racer.index, time: you.finished, trail });
    if (race.ghost) news.push(`${Math.abs(you.finished - race.ghost.time).toFixed(2)} seconds ${you.finished < race.ghost.time ? 'faster' : 'off'}.`);
    news.push(fresh ? 'New best run. Your ghost now drives this line.' : `Best run ${clock(bestRun(save, setup.trackId, save.last.speed).time)}.`);
    return news;
  }
  const speed = SPEED_CLASSES[save.last.speed].id;
  const { newLap, newMedal, medal } = recordRace(save, { trackId: race.course.track.id, speed, place: you.finalPlace, bestLap: you.bestLap });
  if (newMedal) news.push(`New ${['', 'bronze', 'silver', 'gold'][medal]} medal.`);
  news.push(`${newLap ? 'New best lap' : 'Best lap'} ${clock(newLap ? you.bestLap : save.laps[`${race.course.track.id}/${speed}`])}.`);
  if (you.neatBends) news.push(`${you.neatBends} bends held over 80%.`);
  if (you.cuts && !setup.own) news.push(`${you.cuts} zip ${you.cuts === 1 ? 'cut' : 'cuts'} taken, ${Object.keys(save.zips).length} of ${TRACKS.length * 2} found.`);
  return news;
}

/** Two players keep a running score against each other instead of records. */
function settleDuel({ race, wins }) {
  const [one, two] = [race.karts[race.you], race.karts[race.mate]];
  wins[one.finished < two.finished ? 0 : 1]++;
  return [`${Math.abs(one.finished - two.finished).toFixed(2)} seconds apart.`, `Races won: ${one.racer.name} ${wins[0]}, ${two.racer.name} ${wins[1]}.`];
}

/** Scores the race and shows the finishing order. */
export function finishRace() {
  const { race, setup, cup } = game;
  const rows = finalStandings(race);
  const news = setup.duo ? settleDuel(game) : keepRecords(game);
  if (cup) rows.forEach((r, i) => { cup.points[r.kart.id] += POINTS[i]; });
  const lastRound = !cup || cup.round === 2;
  $('hud').hidden = true;
  makeRoom(stage);
  game.mode = 'results';
  resultsScreen(menus, { race, rows, news, points: cup?.points, last: lastRound && !setup.duo, canDare: setup.solo && !setup.mirror }, {
    dare: (_, button) => copyLink(`c=${packChallenge({ trackId: setup.trackId, speed: save.last.speed, ...bestRun(save, setup.trackId, save.last.speed) })}`, button),
    next: () => {
      if (setup.duo) return pickDuoTrack();
      if (setup.own) return showDrawing();
      if (!cup) return showTitle();
      if (lastRound) return finishCup();
      cup.round++;
      return startRace({ trackId: CUPS[cup.index].tracks[cup.round] });
    },
    again: () => { if (cup) rows.forEach((r, i) => { cup.points[r.kart.id] -= POINTS[i]; }); startRace(setup); },
    quit: showTitle,
  });
}

function finishCup() {
  const { cup } = game;
  const table = cup.field.map((racer, i) => ({ racer, points: cup.points[i], you: i === 0 })).sort((a, b) => b.points - a.points);
  const place = table.findIndex((t) => t.you) + 1;
  const key = `${cup.index}/${SPEED_CLASSES[save.last.speed].id}`;
  save.cups[key] = Math.min(save.cups[key] ?? 9, place);
  save.keep();
  podiumScreen(menus, { cup: CUPS[cup.index], table }, showTitle);
}
