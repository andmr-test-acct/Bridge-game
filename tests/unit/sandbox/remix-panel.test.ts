import { afterEach, expect, test, vi } from 'vitest';
import type { Game } from '../../../src/game';
import { mountRemixes } from '../../../src/ui/sandbox/remixes';
import { FakeElement } from '../../support/fake-dom';

afterEach(() => vi.unstubAllGlobals());

test('Escape, repeated Escape and Tab stay within the current layer', () => {
  const root = new FakeElement('root');
  const first = { focus: vi.fn() };
  const last = { focus: vi.fn() };
  const back = vi.fn();
  vi.stubGlobal('history', { back });
  vi.stubGlobal('document', { createElement: (tag: string) => new FakeElement(tag) });
  const ui = mountRemixes(root as unknown as HTMLElement, {} as Game);
  const panel = Object.assign(root.children[0], { querySelectorAll: () => [first, last] });
  const stopPropagation = vi.fn();
  const press = (key: string, props = {}) => panel.dispatch('keydown', { key, stopPropagation, ...props });
  press('Tab', { target: last });
  expect(first.focus).toHaveBeenCalledOnce();
  press('Tab', { target: first, shiftKey: true });
  expect(last.focus).toHaveBeenCalledOnce();
  press('Escape');
  press('Escape', { repeat: true });
  press('z');
  expect(stopPropagation).toHaveBeenCalledTimes(5);
  expect(back).toHaveBeenCalledOnce();
  panel.dispatch('cancel');
  expect(back).toHaveBeenCalledTimes(2);
  expect(ui.back()).toBe(false);
  ui.dispose();
});
