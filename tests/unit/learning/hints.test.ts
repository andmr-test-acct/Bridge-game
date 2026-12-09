import { describe, expect, it } from 'vitest';
import {
  ASSIST_NOTE_ORIGIN,
  ASSIST_NOTE_VISIT,
  HINT_COUNT,
  HINT_TITLES,
  assistNote,
  assistedLine,
  confirmBody,
  confirmTitle,
  hintButtonLabel,
  hintButtonTitle,
  partialLine,
  starsLabel,
} from '../../../src/learning/hints';

describe('hint texts', () => {
  it('counts four hints with their titles', () => {
    expect(HINT_COUNT).toBe(4);
    expect(HINT_TITLES).toHaveLength(HINT_COUNT);
  });

  it('labels the Hint button with the hints left, then "No more hints"', () => {
    expect([0, 1, 2, 3, 4].map((n) => hintButtonLabel(n))).toEqual(['Hint (4 left)', 'Hint (3 left)', 'Hint (2 left)', 'Hint (1 left)', 'No more hints']);
  });

  it('titles the button with the next hint, or says all are revealed', () => {
    expect(hintButtonTitle(0)).toBe('Next: Getting started');
    expect(hintButtonTitle(2)).toBe('Next: Part of the solution');
    expect(hintButtonTitle(3)).toBe('Next: The full solution');
    expect(hintButtonTitle(4)).toMatch(/revealed/);
  });

  it('words the confirmation for each guide', () => {
    expect(confirmTitle('partial')).toBe('Show part of the solution?');
    expect(confirmTitle('full')).toBe('Show the full solution?');
    expect(confirmBody('partial')).toContain("part of this level's solution");
    expect(confirmBody('full')).toContain("this level's full solution");
    expect(confirmBody('full')).toContain('every pass counts as assisted');
  });

  it('describes the partial guide', () => {
    expect(partialLine(5, 15)).toBe("5 of the solution's 15 members, as a see-through guide.");
  });

  it('gives the assist note: the visit first, then the origin, else none', () => {
    expect(assistNote(true, 'solution')).toBe(ASSIST_NOTE_VISIT);
    expect(assistNote(true, 'player')).toBe(ASSIST_NOTE_VISIT);
    expect(assistNote(false, 'solution')).toBe(ASSIST_NOTE_ORIGIN);
    expect(assistNote(false, 'player')).toBeNull();
  });

  it('gives the Assisted line, with the outline sentence only when a star is semi-solid', () => {
    expect(assistedLine(true, false)).toBe('Assisted: you saw the solution on this visit.');
    expect(assistedLine(false, false)).toBe('Assisted: your design came from the solution.');
    expect(assistedLine(true, true)).toBe('Assisted: you saw the solution on this visit. Stars earned with help stay outlined until you earn them with your own design.');
  });

  it('labels the stars, naming those earned with help', () => {
    expect(starsLabel(2, 2)).toBe('2 of 3 stars');
    expect(starsLabel(2, 3)).toBe('2 of 3 stars, 1 more earned with help');
    expect(starsLabel(3, 1)).toBe('3 of 3 stars');
  });
});
