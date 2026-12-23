/** Every screen outside a race. Each screen draws itself with `show` and calls back with the choice. */
export function createMenus(root, portraits, onClick) {
  const show = (cls, html, wire) => {
    root.className = cls;
    root.innerHTML = html;
    root.hidden = !html;
    root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { onClick(); wire[b.dataset.do]?.(b.dataset.with, b); }));
    root.querySelector('[data-first]')?.focus();
  };
  return { show, portraits, hide: () => show('', '', {}) };
}

export function pauseScreen(menus, go) {
  menus.show('sheet pause', '<h2>Paused</h2><nav><button data-do="resume" data-first class="main">Keep racing</button><button data-do="again">Restart race</button><button data-do="quit">Quit to title</button></nav>', go);
}
