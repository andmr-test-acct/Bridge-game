// M24, B-018 (AC-M24-01): no "ringed joints" when none is ringed. The screen is checked in ringed.spec.ts.
import { describe, expect, it } from 'vitest';
import { movingWords } from '../../../src/learning/forces';

const TITLE = 'This bridge can move, so nothing can be measured yet';

describe('AC-M24-01: the words for a bridge that can’t be measured', () => {
  it('AC-M24-01: with no joint named, it says the cables go slack: no ring, no number', () => {
    const [title, text] = movingWords(0);
    expect(title).toBe(TITLE);
    expect(text).toBe("Some cables go slack, so it can't hold its shape. A cable can only pull: add pieces that can push.");
    expect(text).not.toMatch(/ring|\d/);
  });

  it('AC-M24-01: with joints named, today’s words', () => {
    expect(movingWords(1)).toEqual([TITLE, 'The ringed joint is free to swing. Triangles stop a bridge from moving.']);
    expect(movingWords(3)).toEqual([TITLE, 'The 3 ringed joints are free to swing. Triangles stop a bridge from moving.']);
  });
});
