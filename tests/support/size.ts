// The single file's overall size limit (AC-M14-27), in one place. A slice that hasn't merged also has its own growth limit, in its own
// size test; once it has merged, its test checks only this limit (the user agreed, 2026-12-24; docs/TESTING.md).
import fs from 'node:fs';
import { expect } from '@playwright/test';
import { requireBuild } from './builds';

/** At most this many bytes in all. Revised 2026-12-31 (M35, AC-M35-07; the user agreed): was 650,000 after 580,000, 550,000, 531,000, 470,000 and 430,000 before that. */
export const SIZE_LIMIT = 700_000;

const n = (bytes: number) => bytes.toLocaleString('en-US');

/** dist-single/bridge-game.html is a real build, holds each of `texts` (so it has the slice in it), and is within the limit. */
export function expectWithinSizeLimit(texts: readonly string[] = []): void {
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of texts) expect(html.includes(text), `fixture check: a build with "${text}"`).toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes, 'fixture check: a real build').toBeGreaterThan(100_000);
  expect(bytes, `${n(bytes)} bytes; the overall limit is ${n(SIZE_LIMIT)}`).toBeLessThanOrEqual(SIZE_LIMIT);
}
