import { expect, it, vi } from 'vitest';
import { WhatsNew, WHATS_NEW_KEY } from '../../../src/game/whats-new';

it('writes nothing for visits before the real unlock and remembers a later visit', () => {
  const stars = new Set(['wider-gap']);
  const progress = { stars: (id: string) => stars.has(id) ? 1 as const : 0 as const };
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => { data.set(key, value); }),
  };
  const news = new WhatsNew(progress, storage);
  news.opened('create');
  news.passed();
  expect(news.card).toBe(false);
  expect(storage.setItem).not.toHaveBeenCalled();

  stars.add('first-crossing');
  news.passed();
  expect(news.card).toBe(true);
  expect(data.has(WHATS_NEW_KEY)).toBe(true);
  news.closeCard();
  expect(news.isNew('create')).toBe(true);
  news.opened('create');
  news.opened('create');
  expect(storage.setItem).toHaveBeenCalledTimes(2);
  expect(new WhatsNew(progress, storage).isNew('create')).toBe(false);
});

it('keeps session state when storage reads and writes fail', () => {
  const progress = { stars: vi.fn<(_id: string) => 0 | 1>().mockReturnValue(0) };
  const refused = () => { throw new Error('Storage denied'); };
  const news = new WhatsNew(progress, { getItem: refused, setItem: refused });
  progress.stars.mockReturnValue(1);
  news.passed();
  expect(news.card).toBe(true);
  news.closeCard();
  news.passed();
  expect(news.card).toBe(false);
  news.opened('survive');
  expect(news.isNew('survive')).toBe(false);
});
