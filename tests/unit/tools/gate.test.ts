import { describe, expect, it } from 'vitest';
import { classify, exitCode, milestoneDir, parseMilestones, sortMilestoneIds } from '../../../tools/lib/gate';

describe('parseMilestones', () => {
  it('accepts valid statuses', () => {
    expect(parseMilestones({ milestones: { M2: 'done', M3: 'in-progress', M4: 'planned' } })).toEqual({
      M2: 'done',
      M3: 'in-progress',
      M4: 'planned',
    });
  });

  it('rejects unknown statuses and bad IDs with a clear message', () => {
    expect(() => parseMilestones({ milestones: { M2: 'finished' } })).toThrow(/M2.*finished/);
    expect(() => parseMilestones({ milestones: { X1: 'done' } })).toThrow(/X1/);
    expect(() => parseMilestones({})).toThrow(/milestones/);
  });
});

describe('milestoneDir / sortMilestoneIds', () => {
  it('zero-pads to two digits', () => {
    expect(milestoneDir('M2')).toBe('m02');
    expect(milestoneDir('M11')).toBe('m11');
  });

  it('sorts numerically', () => {
    expect(sortMilestoneIds(['M10', 'M2', 'M11', 'M3'])).toEqual(['M2', 'M3', 'M10', 'M11']);
  });
});

describe('classify / exitCode', () => {
  it('planned milestones are skipped', () => {
    expect(classify('planned', undefined)).toEqual({ label: 'skipped (planned)', blocking: false });
  });

  it('passing milestones pass regardless of status', () => {
    expect(classify('done', 'passed').label).toBe('passed');
    expect(classify('in-progress', 'passed').label).toBe('passed');
  });

  it('failures block only for done milestones', () => {
    expect(classify('done', 'failed')).toEqual({ label: 'failed (blocking)', blocking: true });
    expect(classify('in-progress', 'failed')).toEqual({ label: 'failed (non-blocking)', blocking: false });
  });

  it('a milestone with no tests counts as failed', () => {
    expect(classify('done', 'no-tests')).toEqual({ label: 'failed (blocking): no acceptance tests found', blocking: true });
    expect(classify('in-progress', 'no-tests').blocking).toBe(false);
  });

  it('exit code is 1 only when something blocks', () => {
    expect(exitCode([{ label: 'passed', blocking: false }])).toBe(0);
    expect(exitCode([{ label: 'passed', blocking: false }, { label: 'failed (blocking)', blocking: true }])).toBe(1);
  });
});
