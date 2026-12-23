import { RACERS } from '../racers/sixteen-racers.js';
import { SPEED_CLASSES } from '../racers/speed-and-grip.js';

const bars = (n) => `<i class="bars">${'<u></u>'.repeat(n)}${'<s></s>'.repeat(5 - n)}</i>`;

/** `who` is 'racer', or 'mate' when the second player picks. `heading` says whose turn it is. */
export function racerScreen(menus, save, done, back, who = 'racer', heading = 'Pick your thread') {
  const taken = who === 'mate' ? save.last.racer : -1;
  menus.show('sheet racers', `
    <header><h2>${heading}</h2>
    <div class="row">${SPEED_CLASSES.map((s, i) => `<button data-do="speed" data-with="${i}" class="pill ${i === save.last.speed ? 'on' : ''}"><b>${s.name}:</b> ${s.note}</button>`).join('')}<button data-do="back">Back</button></div></header>
    <div class="grid sixteen">${RACERS.map((r, i) => `<button data-do="pick" data-with="${i}" style="--c:${r.thread}" ${i === taken ? 'disabled' : i === save.last[who] ? 'data-first' : ''}>
      <img src="${menus.portraits[i]}" alt=""><b>${r.name}</b>
      <span class="stats">Speed ${bars(r.speed)} Grip ${bars(r.grip)} Zip ${bars(r.zip)} Weight ${bars(r.weight)}</span><span>${r.line}</span></button>`).join('')}</div>`, {
    pick: (i) => { save.last[who] = +i; save.keep(); done(); },
    speed: (i, b) => { save.last.speed = +i; save.keep(); b.parentElement.querySelectorAll('button').forEach((o) => o.classList.toggle('on', o === b)); },
    back,
  });
}
