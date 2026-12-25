// The guided First crossing's cards (the welcome, then the steps), "Show me the guide", and the outline on the control to press
// next (M19b2, AC-M19-18 and 19). DOM; layout-dom places the cards.
import type { Game } from '../game';
import { leftRail } from './layout-dom';

/** The controls a text names, drawn bold. */
const NAMES = /Lay road|Test|Wood|Force Analysis|Back to build|Explain|Next level|Build|Select|Esc|Cancel|Clear/g;
const HEADING = "<b>Let's build your first bridge</b>";

export interface GuidePanel {
  update(): void;
  dispose(): void;
}

export function mountGuidePanel(root: HTMLElement, game: Game): GuidePanel {
  const box = document.createElement('div');
  box.innerHTML = `<button data-testid=guide-again>Show me the guide</button><div class=guide-card data-testid=guide-welcome>${HEADING}<p>The car has to get across the gap. We'll take it one step at a time.</p><button class=primary data-testid=guide-start>Show me how</button> <button data-testid=guide-decline>I'll work it out</button></div><div class=guide-card data-testid=guide-panel><button data-testid=guide-skip>Skip</button>${HEADING}<small></small><p aria-live=polite></p><p></p></div>`;
  const [again, welcome, card] = box.children as unknown as HTMLElement[];
  const [, , start, decline] = welcome.children as unknown as HTMLElement[];
  const [skip, , count, text, note] = card.children as unknown as HTMLElement[];
  again.onclick = () => game.askTour(true);
  skip.onclick = decline.onclick = () => game.askTour(false);
  start.onclick = () => game.startTour();
  leftRail(root).append(again);
  root.append(welcome, card);

  /** Written only when it changes, so it isn't read out again. */
  const write = (e: HTMLElement, s: string) => {
    if (e.dataset.text !== s) e.innerHTML = (e.dataset.text = s).replace(NAMES, '<b>$&</b>');
  };
  const update = () => {
    const shown = game.tourShown;
    const greeting = game.tourGreeting;
    welcome.hidden = !greeting;
    // Out of sight behind Help, the demo and the badge's card, but keeping its place, so the view doesn't move.
    const away = game.helpOpen || game.demoShown || !!game.badgeCard;
    welcome.style.visibility = card.style.visibility = away ? 'hidden' : '';
    // Beside a result, Explain takes the card's room; the outline stays.
    card.hidden = !shown || greeting || !!(game.result && game.explanation) || game.compareOpen;
    again.hidden = shown || !game.tourLevel; // the rail itself is away outside Build and during a run
    for (const e of root.querySelectorAll('[data-guide]')) e.removeAttribute('data-guide');
    if (!shown || greeting || away) return;
    const step = game.tourStep();
    write(count, step.number ? `Step ${step.number} of 6` : '');
    write(text, step.text);
    write(note, step.note ?? '');
    skip.hidden = step.id === 'done'; // nothing left to skip
    // Not what's already chosen (Wood, Force Analysis) or can't be pressed.
    for (const id of step.outline) {
      const control = root.querySelector<HTMLElement>(`[data-testid="${id}"]:not([aria-pressed=true],:disabled)`);
      if (control) control.dataset.guide = 'true';
    }
  };
  return {
    update,
    dispose() {
      again.remove();
      welcome.remove();
      card.remove();
    },
  };
}
