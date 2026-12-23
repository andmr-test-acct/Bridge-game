import { assert, expect } from 'vitest';
import type { Design } from '../../../src/core/design';
import { startOptions } from '../../../src/sandbox/start-options';
import { campaign } from './campaign';
import { success } from './fixtures';

export function requests(id: string, best: Design | null = null, last: Design | null = null) {
  const { view, stars } = campaign(best, last);
  stars.set(id, 1);
  return () => success(startOptions(view, id)).choices;
}

type Choice = ReturnType<ReturnType<typeof requests>>[number];

export function available(choice: Choice) {
  assert(choice.ok, choice.ok ? '' : choice.reason);
  return choice;
}

// Hand-counted intermediate points on the 8 m and 12 m decks. No editor or answer lookup.
export function road(xs: number[]): Design {
  const joints = xs.map((x, i) => ({ id: 'J' + (i + 1), x, y: 0 }));
  const ends = ['A1', ...joints.map(j => j.id), 'A2'];
  return {
    schemaVersion: 1, joints,
    members: ends.slice(1).map((b, i) => ({ id: 'M' + (i + 1), a: ends[i], b, material: 'road' })),
  };
}

export function beam(material: 'steel' | 'wood' | 'masonry' = 'wood'): Design {
  return {
    schemaVersion: 1, joints: [{ id: 'tip', x: 1, y: 0 }],
    members: [{ id: 'brace-7', a: 'A1', b: 'tip', material }],
  };
}

export function unavailable(choice: Choice, reason: RegExp) {
  assert(!choice.ok, 'Expected an unavailable choice');
  expect(choice.reason).toMatch(/\p{L}+.*\s+.*\p{L}+/u);
  expect(choice.reason).toMatch(reason);
  expect(choice).not.toHaveProperty('design');
}
