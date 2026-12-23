// The grid menu under the arrow beside Fit view (M20a, AC-M20-22 and 23). DOM.
import { GRID_SIZES, type Builder } from './builder';

export interface GridMenu {
  /** Show the size in use; close if something else has taken the screen. */
  update(away: boolean): void;
  dispose(): void;
}

export function mountGridMenu(root: HTMLElement, arrow: HTMLButtonElement, builder: () => Builder): GridMenu {
  const menu = document.createElement('div');
  menu.className = 'grid-menu';
  menu.dataset.testid = 'grid-menu';
  menu.setAttribute('role', 'group');
  menu.setAttribute('aria-label', 'Grid spacing');
  menu.hidden = true;
  menu.append(Object.assign(document.createElement('span'), { textContent: 'Grid spacing' }));
  const sizes = [...GRID_SIZES].reverse().map((size) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.testid = `grid-${size}`;
    b.textContent = `${size} m`;
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => {
      builder().setGrid(size);
      open(false);
    };
    menu.append(b);
    return [size, b] as const;
  });
  root.append(menu);
  arrow.setAttribute('aria-expanded', 'false');

  const mark = () => sizes.forEach(([size, b]) => b.setAttribute('aria-pressed', String(builder().gridSize === size)));
  function open(yes: boolean): void {
    if (menu.hidden !== yes) return;
    const focused = menu.contains(document.activeElement);
    menu.hidden = !yes;
    arrow.setAttribute('aria-expanded', String(yes));
    if (yes) {
      mark();
      const r = arrow.getBoundingClientRect();
      menu.style.left = `${Math.max(0, r.left - 80)}px`;
      menu.style.top = `${r.bottom + 4}px`;
    } else if (focused) arrow.focus();
  }
  // A click with no pointer behind it is Enter: the focus goes to the size in use.
  arrow.onclick = (e) => {
    open(!!menu.hidden);
    if (!e.detail && !menu.hidden) sizes.find(([size]) => size === builder().gridSize)![1].focus();
  };

  // Before the game's own handlers: a press on the scene, or Escape, only closes the menu.
  const press = (e: Event) => {
    const t = e.target as Element;
    if (menu.hidden || menu.contains(t) || arrow.contains(t)) return;
    open(false);
    if (t.tagName === 'CANVAS') {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const key = (e: KeyboardEvent) => {
    if (menu.hidden || e.key !== 'Escape') return;
    open(false);
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const resize = () => open(false);
  window.addEventListener('pointerdown', press, true);
  window.addEventListener('keydown', key, true);
  window.addEventListener('resize', resize);

  return {
    update(away) {
      if (away) open(false);
      else if (!menu.hidden) mark();
    },
    dispose() {
      window.removeEventListener('pointerdown', press, true);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', resize);
      menu.remove();
    },
  };
}
