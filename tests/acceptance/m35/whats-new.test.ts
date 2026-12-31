// M35 logic (docs/acceptance/M35-whats-new.md). CONTRACT for the build, new file src/game/whats-new.ts (Game holds one as `whatsNew`):
//   WHATS_NEW_KEY = 'bridge-game.whats-new'  the only storage key M35 writes; holds both "card shown" and the sections opened.
//   class WhatsNew(progress: Pick<Progress, 'stars'>, storage: Pick<Storage, 'getItem' | 'setItem'> | null)
//     made when the game starts, BEFORE any win: if Levels 1 and 2 both have a star by then, the card never shows.
//     passed(): void        call after a win's stars are recorded
//     card: boolean         the card is showing
//     closeCard(): void
//     isNew(section: 'discover' | 'create' | 'survive'): boolean   open by the real stars (signsOpen) and not yet opened
//     opened(section): void
//   "Shown" is saved as soon as the card shows. A storage that is null or throws never breaks anything; the session still remembers.
import { describe, expect, it } from 'vitest';
import { WHATS_NEW_KEY, WhatsNew } from '../../../src/game/whats-new';

const SECTIONS = ['discover', 'create', 'survive'] as const;
function campaign(...passed: string[]) {
  const got = new Set(passed);
  return { got, stars: (id: string) => (got.has(id) ? 1 : 0) as 0 | 1 };
}
function memory() {
  const items = new Map<string, string>();
  return { items, getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) };
}
const news = (w: WhatsNew) => SECTIONS.map((s) => w.isNew(s));

describe('M35 what’s new', () => {
  it('AC-M35-04: the card shows on the win that gives Levels 1 and 2 a star, once only, also after a restart', () => {
    const progress = campaign();
    const storage = memory();
    const w = new WhatsNew(progress, storage);
    w.passed();
    progress.got.add('first-crossing');
    w.passed();
    expect([w.card, ...news(w)], 'Level 1 alone').toEqual([false, false, false, false]);
    progress.got.add('wider-gap');
    w.passed();
    expect(w.card).toBe(true);
    expect([...storage.items.keys()]).toEqual([WHATS_NEW_KEY]);
    expect(new WhatsNew(progress, storage).card, 'a reload with the card up').toBe(false);
    w.closeCard();
    w.passed();
    expect(w.card).toBe(false);
    const later = new WhatsNew(progress, storage);
    later.passed();
    expect(later.card).toBe(false);
  });

  it('AC-M35-04: no card when both levels had a star at the start; the marks still show', () => {
    const w = new WhatsNew(campaign('first-crossing', 'wider-gap'), memory());
    w.passed();
    expect([w.card, ...news(w)]).toEqual([false, true, true, true]);
  });

  it('AC-M35-05: opening a section removes its mark for good', () => {
    const progress = campaign('first-crossing', 'wider-gap');
    const storage = memory();
    const w = new WhatsNew(progress, storage);
    w.opened('create');
    expect(news(w)).toEqual([true, false, true]);
    expect(news(new WhatsNew(progress, storage))).toEqual([true, false, true]);
  });

  it('AC-M35-05: with no storage, or one that throws, nothing breaks', () => {
    const fail = () => {
      throw new Error('refused');
    };
    for (const storage of [null, { getItem: fail, setItem: fail }]) {
      const progress = campaign('first-crossing');
      const w = new WhatsNew(progress, storage);
      progress.got.add('wider-gap');
      w.passed();
      expect(w.card).toBe(true);
      w.closeCard();
      w.passed();
      w.opened('survive');
      expect([w.card, ...news(w)]).toEqual([false, true, true, false]);
    }
  });
});
