import { describe, expect, it } from 'vitest';
import { levelNoteText } from '../../../src/ui/toolbar';

describe('levelNoteText (AC-M6-23)', () => {
  it('is the description alone without a pier', () => {
    expect(levelNoteText({ description: 'Rock banks 8 m apart.' })).toBe('Rock banks 8 m apart.');
    expect(levelNoteText({})).toBe('');
  });
  it('adds how to buy and sell the pier, its price, and that it connects only once bought', () => {
    const t = levelNoteText({ description: 'A river.', pierSlots: [{ cost: 1500 }] });
    expect(t.startsWith('A river. To buy the pier ($1,500), tap or click its dashed outline; tap it again to sell it.')).toBe(true);
    expect(t).toMatch(/only once it's bought/);
  });
});
