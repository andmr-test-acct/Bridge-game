// What's new (M23): the data's lookups, the pointer's word, and the list of what you've seen.
import { describe, expect, it } from 'vitest';
import { BELOW_LEVEL, forPointer, introOf, unlockAfter } from '../../../src/learning/intros';
import { Progress, SEEN_KEY } from '../../../src/storage/progress';
import { Game } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';

describe('introductions', () => {
  it('finds a level’s card, and what passing the level before unlocks', () => {
    expect(introOf('stronger-stuff')?.title).toBe('Steel');
    expect(introOf('marsh')).toBeNull();
    const order = ['wider-gap', 'stronger-stuff', 'soft-ground'];
    expect(unlockAfter('wider-gap', order)?.unlock).toBe('steel');
    expect(unlockAfter('stronger-stuff', order), 'a card that unlocks nothing').toBeNull();
    expect(unlockAfter('soft-ground', order), 'the last level').toBeNull();
    expect(BELOW_LEVEL).toBe('soft-ground');
  });

  it('changes only the word "tap"', () => {
    expect(forPointer('Tap a tape, tap it.', 'mouse')).toBe('Click a tape, click it.');
    expect(forPointer('Tap it.', 'touch')).toBe('Tap it.');
  });
});

describe('what you’ve seen', () => {
  const store = (refuses = false) => {
    const data = new Map<string, string>();
    return {
      data,
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (refuses) throw new Error('full');
        data.set(k, v);
      },
      removeItem: (k: string) => void data.delete(k),
    };
  };

  it('is kept once each, beside another tab’s, and remembered when storage refuses', () => {
    const s = store();
    const p = new Progress(s, []);
    p.see('a');
    s.data.set(SEEN_KEY, 'a,b');
    p.see('a');
    p.see('c');
    expect(s.data.get(SEEN_KEY)!.split(',').sort()).toEqual(['a', 'b', 'c']);
    const full = new Progress(store(true), []);
    full.see('a');
    expect([full.hasSeen('a'), full.hasSeen('b')]).toEqual([true, false]);
  });

  it('a card shows one at a time with a support’s: asking about a support closes it', () => {
    const levels = Object.fromEntries(ALL_LEVELS.slice(0, 3).map((l) => [l.id, { stars: 1, ownStars: 1 }]));
    const s = store();
    s.data.set('bridge-game.progress', JSON.stringify({ version: 1, levels }));
    const game = new Game(undefined, new Progress(s, ALL_LEVELS.map((l) => l.id)));
    game.openLevel(3);
    expect(game.introShown?.level).toBe('soft-ground');
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 0, y: -2 }, pxToWorld: 0.02 });
    game.builder.pointerUp();
    expect([game.introShown, game.supportCard?.id]).toEqual([null, 'A3']);
    game.askIntro();
    expect([game.introShown?.level, game.supportCard]).toEqual(['soft-ground', null]);
  });
});
