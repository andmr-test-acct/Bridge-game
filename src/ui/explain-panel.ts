// The explanation side panel on the right (M9, AC-M9-13): the card for the last failed test, with See it and Close.
// DOM. It sits below the HUD and the toolbar, and the result panel and the replay bar take the width left of it.
// Test IDs are part of the M9 contract (docs/acceptance/M09-explanations.md).
import type { Game } from '../game';

/** The panel's width (px); the result panel and the replay bar leave this much room. */
export const EXPLAIN_PANEL_WIDTH = 320;
const GAP = 8;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}

function button(testId: string, label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = el('button', { type: 'button', 'data-testid': testId, ...(cls ? { class: cls } : {}) }, label);
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.addEventListener('click', onClick);
  return b;
}

/** The bottom edge of an element, if it is showing. */
const bottomOf = (e: Element | null): number => {
  if (!e || (e as HTMLElement).hidden) return 0;
  const r = e.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? r.bottom : 0;
};

export interface ExplainPanel {
  update(): void;
  dispose(): void;
}

export function mountExplainPanel(root: HTMLElement, game: Game): ExplainPanel {
  const panel = el('aside', { class: 'explain-panel', 'data-testid': 'explain-panel', role: 'complementary', 'aria-label': 'Explanation' });
  const head = el('div', { class: 'card-head' });
  const context = el('div', { class: 'card-context', 'data-testid': 'card-context' });
  const close = button('card-close', '✕ Close', () => game.closeExplanation());
  head.append(context, close);
  const title = el('h2', { class: 'card-title', 'data-testid': 'card-title' });
  const whatHead = el('h3', {}, 'What happened');
  const what = el('p', { class: 'card-what', 'data-testid': 'card-what' });
  const whyHead = el('h3', {}, 'Why');
  const why = el('p', { class: 'card-why', 'data-testid': 'card-why' });
  const physicsToggle = button('card-physics-toggle', 'The physics', () => setPhysics(!!physics.hidden), 'physics-toggle');
  physicsToggle.setAttribute('aria-expanded', 'false');
  const physics = el('p', { class: 'card-physics', 'data-testid': 'card-physics' });
  physics.hidden = true;
  const setPhysics = (open: boolean) => {
    physics.hidden = !open;
    physicsToggle.setAttribute('aria-expanded', String(open));
    physicsToggle.textContent = open ? '▾ The physics' : '▸ The physics';
  };
  setPhysics(false);
  const fixHead = el('h3', {}, 'How to think about fixing it');
  const fix = el('ul', { class: 'card-fix', 'data-testid': 'card-fix' });
  const seeIt = button('card-see-it', 'See it', () => game.seeIt(), 'primary');
  seeIt.title = 'Open Force Analysis, or mark the problem on the bridge';
  panel.append(head, title, whatHead, what, whyHead, why, physicsToggle, physics, fixHead, fix, seeIt);
  root.append(panel);

  let shown = '';
  const update = () => {
    const d = game.explanation;
    const open = !!d && game.screen === 'build';
    panel.hidden = !open;
    root.classList.toggle('explain-open', open);
    root.style.setProperty('--explain-w', `${EXPLAIN_PANEL_WIDTH}px`);
    if (!d || !open) {
      shown = '';
      setPhysics(false);
      return;
    }
    panel.dataset.rule = d.rule;
    if (d.variant) panel.dataset.variant = d.variant;
    else delete panel.dataset.variant;
    context.textContent = game.explanationContext;
    const key = JSON.stringify(d.card);
    if (key !== shown) {
      shown = key;
      title.textContent = d.card.title;
      what.textContent = d.card.what;
      why.textContent = d.card.why;
      physics.textContent = d.card.physics;
      setPhysics(false);
      fix.replaceChildren(...d.card.fixes.map((f) => el('li', { 'data-testid': 'card-fix-option' }, f)));
    }

    // Below the toolbar, the Force Analysis bar and a HUD at the top; above a HUD at the bottom (touch screens).
    const vh = window.innerHeight;
    const hud = root.querySelector<HTMLElement>('.hud');
    const hudRect = hud && !hud.hidden ? hud.getBoundingClientRect() : null;
    const hudAtTop = !!hudRect && hudRect.top < vh / 2;
    const top = Math.max(bottomOf(root.querySelector('.toolbar')), bottomOf(root.querySelector('[data-testid="analysis-bar"]')), hudAtTop ? hudRect!.bottom : 0) + GAP;
    const bottom = hudRect && !hudAtTop ? vh - hudRect.top + GAP : 10;
    panel.style.top = `${Math.round(top)}px`;
    panel.style.bottom = `${Math.round(bottom)}px`;
  };
  update();
  const off = game.subscribe(() => update());
  return {
    update,
    dispose() {
      off();
      root.classList.remove('explain-open');
      panel.remove();
    },
  };
}
