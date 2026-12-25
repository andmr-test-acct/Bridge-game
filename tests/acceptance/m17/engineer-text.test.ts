// M17a acceptance: who has the badge, and the line's words: the two functions on their own (AC-M17-35, 36).
//
// Contract (docs/acceptance/M17a-engineers-badge.md, "Conventions"), src/scoring/engineer.ts, no DOM:
//   hasBadge(engineerCost: number | undefined, bestCost: number | null): boolean
//   engineerText(engineerCost: number | undefined, stars: number, assisted: boolean, before: number | null, after: number | null, cost: number): string
//     `stars` are this pass's. `before` and `after` are the saved best cost just before and just after it, as in bestText (M20b).
//     `cost` is this pass's (M23 revision).
// Revised 2026-12-25 (M23, Clear and honest; the user agreed): when this pass isn't your best, the gap starts "Your best is" (AC-M23-59).
// Revised 2026-12-25 (the user's play-test: AC-M23-23): the gap's new words.
import { describe, expect, it } from 'vitest';
import { engineerText, hasBadge } from '../../../src/scoring/engineer';

describe('AC-M17-35: hasBadge', () => {
  for (const [what, engineer, best, has] of [
    ['below the engineer’s cost', 6212, 5900, true],
    ['equal to it', 6212, 6212, true],
    ['a dollar above', 6212, 6213, false],
    ['a few cents above, the same in whole dollars', 6212, 6212.4, true],
    ['nearly a dollar above, the next whole dollar', 6212, 6212.6, false],
    ['no best of your own', 6212, null, false],
    ['a level with no figure', undefined, 100, false],
    ['a level with no figure and no best', undefined, null, false],
  ] as const)
    it(`AC-M17-35: ${what}: ${has ? 'the badge' : 'no badge'}`, () => expect(hasBadge(engineer, best)).toBe(has));
});

describe('AC-M17-36: engineerText', () => {
  for (const [what, args, line] of [
    ['a first three-star pass', [6212, 3, false, null, 6392], '$180 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'],
    ['a dearer one: the gap is from your best', [6212, 3, false, 6392, 6392, 6500], 'Your best is $180 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'],
    ['the same as your best', [6212, 3, false, 6392, 6392, 6392], '$180 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'],
    ['a dollar above', [6212, 3, false, 6392, 6213], '$1 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'],
    ['whole dollars, as the player sees them', [6212, 3, false, null, 6391.6], '$180 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'],
    ['four figures', [23_860, 3, false, null, 25_050], '$1,190 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'],
    ['equal to the engineer’s, the first time', [6212, 3, false, 6392, 6212], 'Engineer\'s badge earned!'],
    ['equal to it on the first pass of all', [6212, 3, false, null, 6212], 'Engineer\'s badge earned!'],
    ['below it', [6212, 3, false, 6392, 5900], 'Engineer\'s badge earned!'],
    ['the same to the dollar', [6212, 3, false, 6392, 6212.4], 'Engineer\'s badge earned!'],
    ['a dearer pass when you already had it', [6212, 3, false, 6212, 6212], 'Engineer\'s badge'],
    ['a cheaper pass when you already had it', [6212, 3, false, 6212, 5900], 'Engineer\'s badge'],
    ['two stars', [6212, 2, false, null, 6612], ''],
    ['two stars, when your best has three', [6212, 2, false, 6392, 6392], ''],
    ['two stars, when your best has the badge', [6212, 2, false, 6212, 6212], ''],
    ['one star, when your best has the badge', [6212, 1, false, 6212, 6212], ''],
    ['with help, and none of your own', [6212, 3, true, null, null], ''],
    ['with help, when your best has three stars', [6212, 3, true, 6392, 6392], ''],
    ['with help, when your best has the badge', [6212, 3, true, 6212, 6212], ''],
    ['a level with no figure', [undefined, 3, false, null, 100], ''],
  ] as const)
    it(`AC-M17-36: ${what}: "${line}"`, () => expect(engineerText(...(args as unknown as Parameters<typeof engineerText>))).toBe(line));
});
