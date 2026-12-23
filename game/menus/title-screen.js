import { CUPS, TRACKS } from '../tracks/all-tracks-and-cups.js';
import { medalCount } from '../app/medals-and-best-laps.js';
import { tallyLabel } from './count-the-contents.js';

export function titleScreen(menus, save, go) {
  menus.show('title', `
    <h1><span>Bobbin</span><span>Derby</span></h1>
    <p class="pitch">Every drift sews a seam in your colour. Ride it next lap and you fly.</p>
    <nav>
      <button data-do="cup" data-first><b>Race a cup</b><span>Three tracks, points, a trophy</span></button>
      <button data-do="single"><b>Single race</b><span>Any of ${TRACKS.length} tracks, or inside out</span></button>
      <button data-do="duo"><b>Two players</b><span>Side by side on one screen</span></button>
      <button data-do="trial"><b>Time trial</b><span>Beat your ghost, dare a friend</span></button>
      <button data-do="draw"><b>Draw a track</b><span>Chalk a loop, then race it</span></button>
      <button data-do="help"><b>How to sew</b><span>Keys, items, zip cuts</span></button>
    </nav>
    <p class="tally">${tallyLabel()}</p>
    <p class="kept">${medalCount(save)} of ${TRACKS.length * 3} medals. ${Object.keys(save.cups).length} of ${CUPS.length * 3} cups. ${Object.keys(save.zips).length} of ${TRACKS.length * 2} zip cuts found.</p>
    <p class="toggles"><button data-do="mouse">Mouse steering: ${save.options.mouse ? 'on' : 'off'}</button><button data-do="sound">Sound: ${save.options.sound ? 'on' : 'off'}</button><button data-do="chalk">Chalk line: ${save.options.chalk ? 'on' : 'off'}</button></p>`, go);
}
