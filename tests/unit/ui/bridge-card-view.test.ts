// The bridge card and the bridge book's DOM (M18b1 AC-M18-17; M18b3 AC-M18-49, 50), mounted on a fake DOM over the real Game.
// A unit test, not an integration one: it reads the world pack, which AC-M18-01 keeps out of tests/integration.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game, CARD_DELAY_MS } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { LEVELS } from '../../../src/levels';
import { Progress } from '../../../src/storage/progress';
import { mountBridgeCard } from '../../../src/ui/bridge-card';
import type { Design } from '../../../src/core/design';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

const arch = ALL_LEVELS.find((l) => l.id === 'stone-arch')!;
/** The pack's second level: the page after the Stone arch's (M18c revision: it was the Stone viaduct). */
const second = ALL_LEVELS[ALL_LEVELS.findIndex((l) => l.id === 'stone-arch') + 1];

function mount(starred: string[]) {
  const progress = new Progress(null, ALL_LEVELS.map((l) => l.id));
  const empty = { schemaVersion: 1, joints: [], members: [] } as Design;
  for (const id of [...LEVELS.map((l) => l.id), ...starred]) progress.recordResult(id, { stars: 1, cost: 1, design: empty, assisted: false });
  const game = new Game(ALL_LEVELS[0], progress);
  const root = new FakeElement('root');
  const view = mountBridgeCard(root as unknown as HTMLElement, game);
  const one = (id: string) => {
    const found = root.all(id);
    expect(found, id).toHaveLength(1);
    return found[0];
  };
  return { game, root, view, one };
}

describe('the bridge card and book on the page', () => {
  let doc: ReturnType<typeof fakeDocument>;
  beforeEach(() => {
    vi.useFakeTimers();
    doc = fakeDocument();
    vi.stubGlobal('document', doc);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows nothing until asked, then an open spread with the bridge’s text and drawing', () => {
    const { game, root, one } = mount(['stone-arch']);
    expect(root.all('bridge-book')).toHaveLength(0);
    expect(root.all('bridge-card')).toHaveLength(0);
    game.openBook('world');
    const card = arch.card!;
    expect(one('bridge-book-page').getAttribute('data-state')).toBe('open');
    expect(one('bridge-book-drawing').innerHTML).toBe(card.picture);
    expect(one('bridge-book-name').textContent).toBe(card.name);
    expect(one('bridge-book-about').textContent).toBe(card.about);
    expect(one('bridge-book-more').textContent).toContain('Rialto Bridge');
    expect(one('bridge-book-why').textContent).toBe(`Why this structure works: ${card.why}`);
    expect(one('bridge-book-stamp').textContent).toContain('PASSED');
    expect(one('bridge-book-link').getAttribute('href')).toBe(card.link);
  });

  it('turns by button, tab, arrow key and swipe; a locked spread names nothing', () => {
    const { game, root, one } = mount(['stone-arch']);
    game.openBook('world');
    one('bridge-book-next').dispatch('click');
    expect(game.bookPage).toBe(1);
    const spread = one('bridge-book-page');
    expect(spread.getAttribute('data-state')).toBe('locked');
    expect(spread.textContent).toContain(`Pass Level 2 · ${second.name} to add this card.`);
    expect(spread.textContent).not.toContain(second.card!.name);
    expect(one('bridge-book-drawing').innerHTML).toBe('');
    expect(root.all('bridge-book-play')).toHaveLength(0);
    one('bridge-book-prev').dispatch('click');
    expect(game.bookPage).toBe(0);
    root.all('bridge-book-entry')[1].dispatch('click');
    expect(game.bookPage).toBe(1);
    doc.dispatch('keydown', { key: 'ArrowLeft' });
    expect(game.bookPage).toBe(0);
    doc.dispatch('keydown', { key: 'a' });
    const host = root.all('bridge-book-page')[0].parent!;
    const swipe = (pointerType: string, from: number, to: number) => {
      host.dispatch('pointerdown', { pointerType, pointerId: 1, clientX: from, clientY: 0 });
      host.dispatch('pointerup', { pointerType, pointerId: 1, clientX: to, clientY: 0 });
    };
    swipe('mouse', 200, 0);
    expect(game.bookPage, 'a mouse drag is not a swipe').toBe(0);
    swipe('touch', 200, 160);
    expect(game.bookPage, 'too short').toBe(0);
    swipe('touch', 200, 0);
    expect(game.bookPage).toBe(1);
    host.dispatch('pointercancel');
  });

  it('closes by ×, and by a press on the backdrop', () => {
    const { game, root, one } = mount([]);
    game.openBook('world');
    one('bridge-book-close').dispatch('click');
    expect(root.all('bridge-book')).toHaveLength(0);
    game.openBook('world');
    one('bridge-book-layer').dispatch('click');
    expect(root.all('bridge-book')).toHaveLength(0);
  });

  it('Play this level opens that level and closes the book', () => {
    const { game, root, one } = mount(['stone-arch']);
    game.openBook('world');
    one('bridge-book-play').dispatch('click');
    expect(game.level.id).toBe('stone-arch');
    expect(root.all('bridge-book')).toHaveLength(0);
  });

  it('after a first pass the card shows the drawing and the line about the bridge, and × closes it', () => {
    const { game, root, one, view } = mount([]);
    game.openLevel(ALL_LEVELS.indexOf(arch));
    game.editor.loadDesign(JSON.stringify(arch.reference));
    game.startTest();
    while (!game.test!.ended) game.test!.advance(1 / 60);
    game.finishTest();
    vi.advanceTimersByTime(CARD_DELAY_MS);
    expect(one('bridge-card-about').textContent).toBe(arch.card!.about);
    expect(one('bridge-card-drawing').innerHTML).toBe(arch.card!.picture);
    expect(one('bridge-card').dataset.from).toBe('result');
    one('bridge-card-close').dispatch('click');
    expect(root.all('bridge-card')).toHaveLength(0);
    view.dispose();
    expect(root.children).toHaveLength(0);
  });
});
