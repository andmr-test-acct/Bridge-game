import { afterEach, expect, test, vi } from 'vitest';
import { FakeElement, fakeDocument } from '../../support/fake-dom';
import { mountRemixes } from '../../../src/ui/sandbox/remixes';
import type { Game } from '../../../src/game';

afterEach(() => vi.unstubAllGlobals());

test('list, confirm and edit through the store, with Back at each step', () => {
  const root = new FakeElement('root');
  class Node extends FakeElement {
    open = false;
    getContext() {
      return { fillRect() {}, strokeRect() {}, setLineDash() {}, beginPath() {}, moveTo() {}, lineTo() {}, fill() {}, stroke() {} }; // strokeRect, setLineDash: the places draw here since M27
    }
    showModal() { this.open = true; }
    close() { this.open = false; }
    focus() {}
    get parentElement() { return this.parent; }
    removeAttribute(key: string) { delete this.attrs[key]; }
    querySelector() { return null; }
  }
  vi.stubGlobal('document', { ...fakeDocument(), createElement: (tag: string) => new Node(tag) });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.stubGlobal('history', { pushState: vi.fn(), back: vi.fn() });
  const store = {
    load: () => ({ saves: [{ id: 's1', name: 'Ice' }, { id: 's2', reason: 'Broken' }] }),
    remove: vi.fn(() => ({ ok: true })),
    rename: vi.fn(() => ({ ok: false, reason: 'Blocked' })),
    create: vi.fn(() => ({ ok: true, id: 's3' })),
  };
  const game = {
    screen: 'menu', place: { kind: 'custom' }, sandboxStore: store, navigate: vi.fn(),
    progress: { last: () => null },
    campaignView: { stars: () => 1, levelOpen: () => true, best: () => null, last: () => null },
  };
  const ui = mountRemixes(root as unknown as HTMLElement, game as unknown as Game);
  const nodes = (n: FakeElement): FakeElement[] => [n, ...n.children.flatMap(nodes)];
  const click = (label: string) => {
    const panel = root.children[1] as Node;
    nodes(panel.open ? panel : root).find(n => n.tag === 'button' && n.textContent.includes(label))!.dispatch('click');
  };
  game.screen = 'sandbox';
  ui.update();
  expect(root.textContent).toContain('Broken');
  click('Rename');
  click('Rename');
  expect(store.rename).toHaveBeenCalledWith('s1', 'Ice');
  expect(root.textContent).toContain('Blocked');
  click('Cancel');
  click('Delete');
  click('Delete');
  expect(store.remove).toHaveBeenCalledWith('s1');
  // Confirming a Delete returns to the list by itself, without browser history (Claude, 2026-12-24).
  click('Remix a level');
  click('First crossing');
  click('Create');
  expect(store.create).toHaveBeenCalledWith(expect.objectContaining({ start: 'empty' }));
  expect(game.navigate).toHaveBeenCalledWith('build', { kind: 'sandbox-save', saveId: 's3' });
  game.screen = 'build';
  ui.update();
  ui.dispose();
  expect(root.children).toHaveLength(0);
});
