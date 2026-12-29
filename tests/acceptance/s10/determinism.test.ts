// AC-S10-02, Node: the snow runs match tests/fixtures/determinism/hashes-snow.json. THE BUILD RECORDS THAT FILE ONCE (the
// user's rule from S5) as { note, runs: fingerprintAll(snowCases()) }, the note giving the date and the implementation's
// commit, and never regenerates it. tests/determinism/determinism-snow.spec.ts does Chromium and WebKit.
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fingerprintAll, simulate, snowCases } from './determinism-cases';
import { snowAt } from './fixtures';

const FILE = 'tests/fixtures/determinism/hashes-snow.json';

it('AC-S10-02: every checkpoint case really snows on its bridge, and two runs agree', () => {
  for (const c of snowCases()) {
    const { events, step } = simulate(c);
    for (let i = 0; i < 480; i++) step();
    expect(snowAt(events, 8)!.pile, c.name).toBeGreaterThan(0);
  }
  expect(fingerprintAll(snowCases())).toEqual(fingerprintAll(snowCases()));
}, 60000);

it('AC-S10-02: Node matches the checkpoints recorded once by the build', () => {
  expect(existsSync(FILE), `${FILE} has been recorded`).toBe(true);
  const stored = JSON.parse(readFileSync(FILE, 'utf8')) as { note: string; runs: unknown };
  expect(stored.note, 'the date it was recorded').toMatch(/\d{4}-\d{2}-\d{2}/);
  expect(stored.note, 'the commit it was recorded from').toMatch(/\b[0-9a-f]{7,40}\b/);
  expect(fingerprintAll(snowCases())).toEqual(stored.runs);
}, 60000);
