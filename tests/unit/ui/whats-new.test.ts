import { afterEach, expect, it, vi } from 'vitest';
import { WhatsNew } from '../../../src/game/whats-new';
import { mountWhatsNew } from '../../../src/ui/whats-new';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

class Node extends FakeElement {
  open = false;
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus = vi.fn();
}

afterEach(() => vi.unstubAllGlobals());

it.each(['back', 'keep', 'escape', 'see'])('returns to the result or menu after %s', (action) => {
  const doc = Object.assign(fakeDocument(), { createElement: (tag: string) => new Node(tag), activeElement: null as Node | null });
  const history = { state: { screen: 'build' }, pushState: vi.fn(), back: vi.fn() };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('history', history);
  const root = new Node('root');
  const next = new Node('button');
  let stars: 0 | 1 = 0;
  const news = new WhatsNew({ stars: () => stars }, null);
  const menu = vi.fn();
  const view = mountWhatsNew(root as unknown as HTMLElement, news, next as unknown as HTMLButtonElement, menu);

  view.update();
  expect(history.pushState).not.toHaveBeenCalled();
  stars = 1;
  news.passed();
  view.update();
  view.update();
  expect(history.pushState).toHaveBeenCalledTimes(1);
  const see = root.all('whats-new-see')[0] as Node;
  const keep = root.all('whats-new-keep')[0] as Node;
  expect(see.focus).toHaveBeenCalledOnce();
  doc.activeElement = keep;
  root.all('whats-new-card')[0].dispatch('keydown', { key: 'Tab' });
  expect(see.focus).toHaveBeenCalledTimes(2);
  doc.activeElement = see;
  root.all('whats-new-card')[0].dispatch('keydown', { key: 'Tab', shiftKey: true });
  expect(keep.focus).toHaveBeenCalledOnce();

  if (action === 'keep') keep.dispatch('click');
  if (action === 'see') see.dispatch('click');
  if (action === 'escape') {
    view.escape();
    view.escape();
  }
  expect(history.back).toHaveBeenCalledTimes(action === 'back' ? 0 : 1);
  expect(view.back()).toBe(true);
  expect(news.card).toBe(false);
  expect(view.back()).toBe(false);
  expect(view.escape()).toBe(false);
  expect(menu).toHaveBeenCalledTimes(action === 'see' ? 1 : 0);
  expect(next.focus).toHaveBeenCalledTimes(action === 'see' ? 0 : 1);
  view.dispose();
  expect(root.children).toHaveLength(0);
});
