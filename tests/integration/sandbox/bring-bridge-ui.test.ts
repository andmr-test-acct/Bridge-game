import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Game } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { READY } from '../../../src/sandbox/starter';
import { Progress } from '../../../src/storage/progress';
import { resultCopies } from '../../../src/ui/result-copies';
import { fillShelf } from '../../../src/ui/sandbox/destroy-shelf';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

class Control extends FakeElement {
  open = false;
  offsetTop = 0;
  offsetHeight = 0;
  clientHeight = 0;
  scrollTop = 0;
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus() {}
  select() {}
}

beforeEach(() => {
  vi.stubGlobal('document', { ...fakeDocument(), createElement: (tag: string) => new Control(tag) });
});
afterEach(() => vi.unstubAllGlobals());

function setup() {
  const values = new Map<string, string>();
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    key: (i: number) => [...values.keys()][i] ?? null,
    get length() { return values.size; },
  };
  const game = new Game(undefined, new Progress(store, LEVELS.map(level => level.id)), store);
  game.openLevel(0);
  game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
  game.progress.recordResult(LEVELS[1].id, { stars: 1, cost: 0, design: game.editor.design });
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  expect(game.result?.passed).toBe(true);
  return { game, values };
}

it('shows the five ready-made choices inside their closed-by-default group', () => {
  const { game, values } = setup();
  expect(game.bringBridge.saveCopy('Kept bridge').ok).toBe(true);
  values.set('bridge-game.sandbox.save.s2', '{');
  const shelf = new Control('div');
  const choose = vi.fn();
  fillShelf(shelf as unknown as HTMLElement, game, vi.fn(), choose);

  const [ready] = shelf.all('destroy-group-ready');
  const [readyItems] = shelf.all('destroy-group-ready-items') as Control[];
  expect(ready.attrs['aria-expanded']).toBe('false');
  ready.dispatch('click');
  expect(ready.attrs['aria-expanded']).toBe('true');
  expect(readyItems.children[0].children.map(child => child.textContent))
    .toEqual(READY.map((bridge, index) => index ? `${bridge.name} · ${bridge.level.name}` : bridge.name));
  const [mine] = shelf.all('destroy-group-mine');
  const [mineItems] = shelf.all('destroy-group-mine-items');
  mine.dispatch('click');
  expect(mineItems.textContent).toContain('Kept bridge');
  expect(mineItems.textContent).toMatch(/can.t be read/i);
  const [first] = shelf.all('destroy-group-first') as Control[];
  const [items] = shelf.all('destroy-group-first-items') as Control[];
  const list = first.parent as Control;
  first.offsetTop = 54;
  items.offsetTop = 100;
  items.offsetHeight = 40;
  list.clientHeight = 120;
  first.dispatch('click');
  expect(mine.attrs['aria-expanded']).toBe('false');
  expect(list.scrollTop).toBe(20);
  expect(shelf.scrollTop).toBe(0);
  first.dispatch('click');
  items.offsetHeight = 130;
  first.dispatch('click');
  expect(list.scrollTop).toBe(54);

  items.children.at(-1)!.children[0].dispatch('click');
  expect(choose).toHaveBeenCalledWith(null, 'level:first-crossing');
});

it('cancels or saves through the shared dialog and leaves the stopped result in place', () => {
  const { game } = setup();
  const root = new Control('root');
  const [create] = resultCopies(root as unknown as HTMLElement, game) as unknown as Control[];
  const result = game.result;
  create.dispatch('click');
  expect((root.all('destroy-copy-name')[0] as unknown as HTMLInputElement).value).toBe('First crossing copy 1');
  root.all('destroy-copy-cancel')[0].dispatch('click');
  expect(root.children).toHaveLength(0);
  expect(game.sandboxStore!.load(false).saves).toHaveLength(0);
  create.dispatch('click');
  root.all('destroy-copy-save')[0].dispatch('click');
  expect(game.sandboxStore!.load(false).saves[0]).toMatchObject({ name: 'First crossing copy 1' });
  expect(root.children).toHaveLength(0);
  expect(game.result).toBe(result);
});
