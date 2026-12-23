// The guided First crossing's panel, which takes the level note's place, "Show me again", and the outline on the control to
// press next (M19b2, AC-M19-18 and 19). DOM.
import type { Game } from '../game';
import { leftRail } from './layout-dom';

/** The controls a step's text names, drawn bold. */
const NAMES = /Lay road|Test|Wood|Force Analysis|Explain/g;

export interface GuidePanel {
  update(): void;
  dispose(): void;
}

export function mountGuidePanel(root: HTMLElement, game: Game): GuidePanel {
  const box = document.createElement('div');
  box.innerHTML =
    '<button data-testid=guide-again>Show me again</button><div class="level-note guide-panel" data-testid=guide-panel><b></b><p aria-live=polite></p><button data-testid=guide-skip>Skip</button></div>';
  const [again, panel] = box.children as unknown as HTMLElement[];
  const [head, text, skip] = panel.children as unknown as HTMLElement[];
  again.onclick = () => game.askTour(true);
  skip.onclick = () => game.askTour(false);
  leftRail(root).append(again, panel);

  let written = '';
  const update = () => {
    const shown = game.tourShown;
    panel.hidden = !shown;
    again.hidden = shown || !game.tourLevel; // the rail itself is away outside Build and during a run
    for (const e of root.querySelectorAll('[data-guide]')) e.removeAttribute('data-guide');
    if (!shown) return;
    const step = game.tourStep();
    head.textContent = (step.number && `Step ${step.number} of 6`) as string; // null when done, which empties it
    // Written only when it changes, so it isn't read out again.
    if (step.text !== written) text.innerHTML = (written = step.text).replace(NAMES, '<b>$&</b>');
    // Not what's already chosen (Wood, Force Analysis) or can't be pressed.
    for (const id of step.outline) {
      const control = root.querySelector<HTMLElement>(`[data-testid="${id}"]:not([aria-pressed=true],:disabled)`);
      if (control) control.dataset.guide = 'true';
    }
  };
  return {
    update,
    dispose() {
      panel.remove();
      again.remove();
    },
  };
}
