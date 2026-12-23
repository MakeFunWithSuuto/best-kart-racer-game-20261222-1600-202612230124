import { announce, game, save, sound, stage } from './session.js';
import { findZip } from './medals-and-best-laps.js';
import { narrate, shout } from '../hud/shout-the-news.js';
import { TRACKS } from '../tracks/all-tracks-and-cups.js';
import { burstFor } from '../view/bursts-for-hits-and-boosts.js';

/** Turns what just happened in the race into sound, sparks and a word on screen. */
export function reactTo(event) {
  const { race, huds } = game;
  burstFor(stage, event);
  if (!huds.length) return;
  const hud = huds.find((h) => h.seat === event.kart.id);
  if (hud || event.type === 'go') sound.cue(event.type, event);
  if (event.type === 'snip' && huds.some((h) => h.seat === event.loser)) sound.cue('snip');
  huds.forEach((h) => narrate(h, event));
  if (!hud) return;
  if (event.type === 'cut' && !game.setup.own && findZip(save, race.course.track.id, event.kart.roadId)) shout(hud, 'New zip cut found!', { tone: 'good', small: `${Object.keys(save.zips).length} of ${TRACKS.length * 2}`, aside: true });
  if (event.type === 'lap') announce(`Lap ${event.lap + 1} of ${race.laps}`);
  if (event.type === 'finish') announce(`Finished ${event.place}`);
}
