import { describe, expect, it } from 'vitest';
import { alreadyPassed, clock, duration, parseRecords, type RunRecord } from '../../../tools/lib/runlog';

const rec = (over: Partial<RunRecord>): RunRecord => ({
  at: '2026-12-07T12:00:00.000Z',
  commit: 'abc',
  clean: true,
  milestone: 'M8',
  selection: 'all',
  runners: 'vitest,playwright',
  outcome: 'passed',
  seconds: 10,
  ...over,
});
const key = { commit: 'abc', milestone: 'M8', selection: 'all', runners: 'vitest,playwright' };

describe('parseRecords', () => {
  it('reads one record per line and ignores blank lines and a line cut short', () => {
    const text = `${JSON.stringify(rec({}))}\n\n${JSON.stringify(rec({ milestone: 'M9' }))}\n{"at":"2026-`;
    expect(parseRecords(text).map((r) => r.milestone)).toEqual(['M8', 'M9']);
  });
});

describe('alreadyPassed (--resume)', () => {
  it('is true when the latest matching record passed on a clean tree at this commit', () => {
    expect(alreadyPassed([rec({ outcome: 'failed' }), rec({})], key)).toBe(true);
  });
  it('is false when the latest matching record failed', () => {
    expect(alreadyPassed([rec({}), rec({ outcome: 'failed' })], key)).toBe(false);
  });
  it('ignores records from another commit, a dirty tree, another selection or other runners', () => {
    expect(alreadyPassed([rec({ commit: 'def' })], key)).toBe(false);
    expect(alreadyPassed([rec({ clean: false })], key)).toBe(false);
    expect(alreadyPassed([rec({ selection: 'ids:AC-M8-22' })], key)).toBe(false);
    expect(alreadyPassed([rec({ runners: 'vitest' })], key)).toBe(false);
    expect(alreadyPassed([], key)).toBe(false);
  });
});

describe('duration / clock', () => {
  it('formats seconds and minutes', () => {
    expect(duration(9.6)).toBe('10s');
    expect(duration(154.2)).toBe('2m 34s');
  });
  it('gives the UTC time of day', () => {
    expect(clock(new Date('2026-12-07T13:04:05.678Z'))).toBe('13:04:05');
  });
});
