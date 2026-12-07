import { describe, expect, it } from 'vitest';
import { levelNoteText } from '../../../src/ui/toolbar';

describe('levelNoteText (AC-M6-23)', () => {
  it('is the description alone without a pier', () => {
    expect(levelNoteText({ description: 'Rock banks 8 m apart.' })).toBe('Rock banks 8 m apart.');
    expect(levelNoteText({})).toBe('');
  });
  it('adds how to buy and sell the pier, its price, and that a joint at its top attaches (AC-M13-09)', () => {
    const t = levelNoteText({ description: 'A river.', pierSlots: [{ cost: 1500 }] });
    expect(t).toBe(
      "A river. To buy the pier ($1,500), tap or click its dashed outline. To sell it, select it with the Select tool and press Delete, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it.",
    );
  });
});
