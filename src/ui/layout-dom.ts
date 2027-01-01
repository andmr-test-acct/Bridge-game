// Places the DOM panels from layoutRects (M13, AC-M13-01) and reports the layout for the camera and the test hook.
// Each panel keeps its own content and visibility (`hidden`); this module only reads which are showing, measures the
// few that set their own height, and gives every panel its place. DOM.
import type { Game } from '../game';
import { layoutRects, BAND_INSET as INSET, RAIL_TAB, type Layout, type OpenState, type Rect } from './layout';
import { setIcon, setLabel } from './chrome';
import { el } from './dom';

/** The result panel is at most this wide. Wide enough that a wider system font (CI uses DejaVu Sans) still fits its text and buttons in the band. */
const RESULT_MAX_W = 680;
/** After a failure with a line about forces, so that its sentence fits on one line (M32). */
const RESULT_WIDE_W = 830;

/** `cover`: the bottom edge of a level's card (M23), which the view makes room for; 0 without one. */
type Placed = Layout & { viewport: { width: number; height: number }; cover: number };

export interface LayoutController {
  /** Measure and place everything; returns true when the free scene rectangle changed. */
  update(): boolean;
  current(): Placed;
  dispose(): void;
}

/** The top bar (the toolbar with its HUD, or the Test bar), created on first use. */
export function topBar(root: HTMLElement): HTMLElement {
  let bar = root.querySelector<HTMLElement>(':scope > .top-bar');
  if (!bar) {
    bar = el('div', { class: 'top-bar' });
    root.prepend(bar);
  }
  return bar;
}

/** The left rail (level note and hints) and its Hide / Show tab, created on first use. */
export function leftRail(root: HTMLElement): HTMLElement {
  let rail = root.querySelector<HTMLElement>(':scope > .left-rail');
  if (!rail) {
    rail = el('div', { class: 'left-rail', 'data-testid': 'left-rail' });
    const toggle = el('button', { type: 'button', class: 'rail-toggle', 'data-testid': 'left-rail-toggle' });
    toggle.addEventListener('mousedown', (e) => e.preventDefault());
    toggle.addEventListener('click', () => {
      rail!.dataset.collapsed = String(rail!.dataset.collapsed !== 'true');
      rail!.dispatchEvent(new CustomEvent('rail-toggle', { bubbles: true }));
    });
    rail.append(toggle);
    root.append(rail);
    syncToggle(rail);
  }
  return rail;
}

function syncToggle(rail: HTMLElement): void {
  const collapsed = rail.dataset.collapsed === 'true';
  const toggle = rail.querySelector<HTMLButtonElement>('[data-testid="left-rail-toggle"]')!;
  setLabel(toggle, collapsed ? '' : 'Hide');
  setIcon(toggle, collapsed ? 'chevron-right' : 'chevron-left');
  if (collapsed) toggle.setAttribute('aria-label', 'Show the level note and hints');
  else toggle.removeAttribute('aria-label');
  toggle.setAttribute('aria-expanded', String(!collapsed));
  toggle.title = collapsed ? 'Show the level note and hints' : 'Hide the level note and hints';
}

const place = (e: HTMLElement, r: Rect) => {
  e.style.left = `${r.x}px`;
  e.style.top = `${r.y}px`;
  e.style.width = `${r.width}px`;
  e.style.height = `${r.height}px`;
};

export function mountLayout(root: HTMLElement, game: Game, onChange: () => void): LayoutController {
  const q = (sel: string) => root.querySelector<HTMLElement>(sel);
  const touch = matchMedia('(any-pointer: coarse)');
  const shown = (e: HTMLElement | null): e is HTMLElement => !!e && !e.hidden;
  let last: Placed = { cover: 0, ...layoutRects({ width: window.innerWidth, height: window.innerHeight }, { topBarHeight: 0, analysisBarHeight: 0, leftRail: 'closed', rightRail: false, bandHeight: 0 }), viewport: { width: window.innerWidth, height: window.innerHeight } };
  let lastFree: Rect | null = null;

  const onRailToggle = () => {
    const rail = q('.left-rail');
    if (rail) syncToggle(rail);
    update();
    onChange();
  };
  root.addEventListener('rail-toggle', onRailToggle);

  const update = (): boolean => {
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const building = game.screen === 'build';
    const top = q('.top-bar');
    const analysis = q('[data-testid="analysis-bar"]');
    const rail = q('.left-rail');
    const noteOrHints = building && (!!q('.level-note:not([hidden])') || shown(q('[data-testid="hint-panel"]')));
    const fix = q('[data-testid="fix-panel"]');
    const forces = q('[data-testid="forces-panel"]');
    const result = q('[data-testid="result-panel"]');
    const replay = q('[data-testid="replay-bar"]');

    // Natural heights of the top bar and the analysis bar at full width.
    let topH = 0;
    if (top) {
      top.hidden = !building;
      if (building) {
        top.style.width = `${viewport.width}px`; // before measuring: at the old width it wraps differently
        top.style.height = 'auto';
        topH = top.getBoundingClientRect().height;
      }
    }
    let anaH = 0;
    const anaOn = building && game.compareOpen && shown(analysis);
    if (!anaOn && analysis?.style.top) analysis.removeAttribute('style');
    if (analysis && anaOn) {
      analysis.style.left = '0px';
      analysis.style.width = `${viewport.width}px`;
      analysis.style.height = 'auto';
      anaH = analysis.getBoundingClientRect().height;
    }

    const railState: OpenState['leftRail'] = !noteOrHints ? 'closed' : rail?.dataset.collapsed === 'true' ? 'collapsed' : 'open';
    const forcesOn = building && shown(forces);
    const base: OpenState = {
      topBarHeight: topH, analysisBarHeight: anaH, leftRail: railState, rightRail: false, bandHeight: 0,
      forces: forcesOn ? (game.analysis.simple ? 'simple' : 'all') : undefined,
    };

    // The bottom band: Force Analysis's strip, the result panel, the replay bar or Help me fix it.
    const band = layoutRects(viewport, base).regions.find((r) => r.id === 'bottom-band')!.rect;
    const resultOn = building && shown(result);
    // Not while the guide's card is beside it.
    const resultMax = touch.matches && result?.classList.contains('result-carry') ? viewport.width : result?.querySelector('.failure-banner+.result-forces:not([hidden])') && !q('.guide-card:not([hidden])') ? RESULT_WIDE_W : RESULT_MAX_W;
    const replayOn = building && shown(replay);
    const fixOn = building && shown(fix);
    let bandH = 0;
    const restX = band.x + INSET;
    const restW = Math.max(0, band.x + band.width - INSET - restX);
    const measure = (e: HTMLElement, w: number) => {
      e.style.width = `${w}px`;
      e.style.height = 'auto';
      e.style.maxHeight = 'none';
      return e.offsetHeight;
    };
    // Measuring sets a panel to its natural height, which resets its scroll position; put it back afterwards.
    const scrolls = [forces, result, replay, fix].map((e) => [e, e?.scrollTop ?? 0] as const);
    const heights: number[] = [];
    if (forcesOn) heights.push(measure(forces!, restW));
    if (resultOn) heights.push(measure(result!, Math.min(resultMax, restW)));
    if (replayOn) heights.push(measure(replay!, restW));
    if (fixOn) heights.push(measure(fix!, restW));
    if (heights.length) bandH = Math.max(...heights) + 2 * INSET;

    const layout = layoutRects(viewport, { ...base, bandHeight: bandH });
    const rect = (id: string) => layout.regions.find((r) => r.id === id)!.rect;

    if (top && building) place(top, rect('top-bar'));
    if (analysis && anaOn) {
      analysis.style.top = `${rect('analysis-bar').y}px`;
      analysis.style.height = `${rect('analysis-bar').height}px`;
    }
    if (rail) {
      rail.hidden = railState === 'closed';
      rail.dataset.state = railState;
      if (railState !== 'closed') place(rail, rect('left-rail'));
    }
    const b = rect('bottom-band');
    const maxH = Math.max(0, b.height - 2 * INSET);
    const put = (e: HTMLElement, x: number, w: number) => {
      e.style.left = `${x}px`;
      e.style.top = `${b.y + INSET}px`;
      e.style.width = `${w}px`;
      e.style.height = 'auto';
      e.style.maxHeight = `${maxH}px`;
    };
    if (forcesOn) put(forces!, restX, restW);
    if (resultOn) put(result!, restX, Math.min(resultMax, restW));
    if (replayOn) put(replay!, restX, restW);
    if (fixOn) {
      // Along the bottom; with The physics open it grows upwards, to half the screen at most, and scrolls inside (AC-M23-41).
      put(fix!, restX, restW);
      const h = Math.min(measure(fix!, restW), viewport.height / 2);
      fix!.style.maxHeight = `${viewport.height / 2}px`;
      fix!.style.top = `${viewport.height - INSET - h}px`;
    }
    for (const [e, top] of scrolls) if (e && top > 0) e.scrollTop = top;

    // A tap beside the result panel and the other panels is Back to build: a clear layer over the whole screen, under every panel.
    const backdrop = q('[data-testid="result-backdrop"]');
    if (backdrop) {
      place(backdrop, { x: 0, y: 0, width: viewport.width, height: viewport.height });
    }
    // The storage notice (AC-M21-07): in Build just under the toolbar, in the middle, no wider than keeps it clear of
    // the rails. What else sits at the top of the scene moves down below it.
    const note = q('[data-testid="storage-notice"]');
    let below = 0;
    if (note) {
      const { x, y, width } = layout.freeRect;
      const mid = viewport.width / 2;
      note.style.top = building ? `${y + 8}px` : '';
      note.style.maxWidth = building ? `${2 * Math.min(mid - x, x + width - mid) - 16}px` : '';
      if (building && shown(note)) below = note.offsetHeight + 8;
    }
    /** At the top centre of the scene. */
    const atTop = (e: HTMLElement) => {
      const f = layout.freeRect;
      e.style.left = `${f.x + 8}px`;
      e.style.right = `${viewport.width - f.x - f.width + 8}px`;
      e.style.top = `${f.y + 8 + below}px`;
      e.style.bottom = 'auto';
    };
    // A level's card, what a result unlocked, the offer of a hint, or the demo (M23): one at a time.
    const news = q(':is(.intro-card, .demo-card):not([hidden])');
    const tip = news?.dataset.testid === 'fix-note';
    if (news) atTop(news);
    if (news && tip) {
      news.style.top = 'auto';
      news.style.bottom = `${INSET + 3}px`;
    }
    const line = q('.tb-line');
    if (line) {
      line.style.left = `${layout.freeRect.x + layout.freeRect.width / 2}px`;
      line.style.top = `${layout.freeRect.y + 8 + below}px`;
    }
    const say = q('[data-testid="message"]');
    if (say) {
      const low = [forces, result, replay, fix, tip ? news : null, q('.tb-line.low')].filter(shown);
      const topOf = Math.min(viewport.height, ...low.map((e) => e.getBoundingClientRect().top));
      say.style.bottom = `${low.length ? viewport.height - topOf + 8 : 16}px`;
    }
    const cover = !tip && news?.matches('.intro-card') && !resultOn ? news.getBoundingClientRect().bottom : 0;
    // The guide's card (AC-M19-18 and 21): at the top centre of the scene, or beside the result panel.
    const guide = q('.guide-card:not([hidden])');
    if (building && guide) {
      guide.classList.toggle('beside', resultOn);
      atTop(guide);
      if (resultOn) {
        guide.style.left = `${restX + Math.min(resultMax, restW) + INSET}px`;
        guide.style.right = guide.style.bottom = `${INSET}px`;
        guide.style.top = 'auto';
      } else {
        // The scene gives the card a little room, so it sits above the build area.
        layout.freeRect.y += 40;
        layout.freeRect.height -= 40;
      }
    }
    // The bridge card beside the result panel: in the free rectangle, at its right, so it never covers the panel's buttons (M18b1, AC-M18-17).
    const bridgeCard = q('[data-testid="bridge-card"]');
    if (bridgeCard && shown(bridgeCard) && bridgeCard.dataset.from === 'result') {
      const f = layout.freeRect;
      const w = Math.max(0, Math.min(340, f.width - 16));
      bridgeCard.style.width = `${w}px`;
      bridgeCard.style.left = `${f.x + f.width - w - 8}px`;
      bridgeCard.style.top = `${f.y + 8 + below}px`;
      bridgeCard.style.height = 'auto';
      bridgeCard.style.maxHeight = `${Math.max(0, f.height - 16 - below)}px`;
    }
    // The compare view fills the free rectangle (AC-M13-01).
    const compare = q('[data-testid="compare-view"]');
    if (compare && shown(compare)) place(compare, { ...layout.freeRect, y: layout.freeRect.y + below, height: layout.freeRect.height - below });
    last = { ...layout, viewport, cover };
    const f = layout.freeRect;
    const changed = !lastFree || lastFree.x !== f.x || lastFree.y !== f.y || lastFree.width !== f.width || lastFree.height !== f.height;
    lastFree = { ...f };
    return changed;
  };

  return {
    update,
    current: () => last,
    dispose() {
      root.removeEventListener('rail-toggle', onRailToggle);
    },
  };
}

export { RAIL_TAB };
