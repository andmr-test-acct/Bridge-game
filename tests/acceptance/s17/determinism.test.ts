// AC-S17-02, Node: the tornado runs match tests/fixtures/determinism/hashes-tornado.json. THE BUILD RECORDS THAT FILE ONCE (the
// user's rule from S5) as { note, runs: fingerprintAll(tornadoCases()) }, the note giving the date and the implementation's
// commit, and never regenerates it. tests/determinism/determinism-tornado.spec.ts does Chromium and WebKit.
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fingerprintAll, simulate, tornadoCases } from './determinism-cases';
import { windAt } from './fixtures';

const FILE = 'tests/fixtures/determinism/hashes-tornado.json';

it('AC-S17-02: every checkpoint case really has a tornado on its bridge, and two runs agree', () => {
  for (const c of tornadoCases()) {
    const { events, step } = simulate(c);
    const last = c.calls.at(-1)!.frame;
    for (let i = 0; i < last + 240; i++) step();
    expect(windAt(events, (last + 240) / 60), c.name).not.toBeNull();
  }
  expect(fingerprintAll(tornadoCases())).toEqual(fingerprintAll(tornadoCases()));
}, 60000);

it('AC-S17-02: Node matches the checkpoints recorded once by the build', () => {
  expect(existsSync(FILE), `${FILE} has been recorded`).toBe(true);
  const stored = JSON.parse(readFileSync(FILE, 'utf8')) as { note: string; runs: unknown };
  expect(stored.note, 'the date it was recorded').toMatch(/\d{4}-\d{2}-\d{2}/);
  expect(stored.note, 'the commit it was recorded from').toMatch(/\b[0-9a-f]{7,40}\b/);
  expect(fingerprintAll(tornadoCases())).toEqual(stored.runs);
}, 60000);
