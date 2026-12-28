// AC-S9-02, Node: the rock-fall runs match tests/fixtures/determinism/hashes-rocks.json. THE BUILD RECORDS THAT FILE
// ONCE (the user's rule from S5) as { note, runs: fingerprintAll(rockCases()) }, the note giving the date and the
// implementation's commit, and never regenerates it. tests/determinism/determinism-rocks.spec.ts does the browsers.
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { watchContact } from './fixtures';
import { fingerprintAll, rockCases, simulate } from './determinism-cases';

const FILE = 'tests/fixtures/determinism/hashes-rocks.json';

it('AC-S9-02: every checkpoint case has rocks that reach its bridge, and two runs agree', () => {
  const cases = rockCases();
  for (const c of cases) {
    const { sim, events } = simulate(c);
    let pushes = 0;
    watchContact(events, (p) => void (pushes += p.length));
    for (let i = 0; i < 240; i++) sim.step();
    expect(pushes, c.name).toBeGreaterThan(0);
  }
  expect(fingerprintAll(cases)).toEqual(fingerprintAll(rockCases()));
}, 30000);

it('AC-S9-02: Node matches the checkpoints recorded once by the build', () => {
  expect(existsSync(FILE), `${FILE} has been recorded`).toBe(true);
  const stored = JSON.parse(readFileSync(FILE, 'utf8')) as { note: string; runs: unknown };
  expect(stored.note, 'the date it was recorded').toMatch(/\d{4}-\d{2}-\d{2}/);
  expect(stored.note, 'the commit it was recorded from').toMatch(/\b[0-9a-f]{7,40}\b/);
  expect(fingerprintAll(rockCases())).toEqual(stored.runs);
}, 30000);
