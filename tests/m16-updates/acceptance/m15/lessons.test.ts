// Revised 2026-12-16 for M16 (AC-M16-04): River crossing's lesson rows are "A pier, or a longer span?" (one-pier against pier-without) and "Where to put the pier" (one-pier against deep-pier); the examples with 5142 and 6809 are only numbers and stay.
// M15 acceptance: the lesson verdicts (AC-M15-03) and the `npm run lessons` report (AC-M15-04).
// docs/acceptance/M15-lessons.md. Thresholds (decision 2): ignoring a lesson costs at least 10% more, or leaves no
// design; a choice's two options are within 15% of each other.
import { describe, expect, it } from 'vitest';
import { CHOICE_LIMIT, LESSONS, MATTERS_LIMIT, lessonVerdict } from '../../../../src/validation/lessons';
import { npmScript } from '../../../support/validation';

describe('AC-M15-03: the verdicts follow the thresholds', () => {
  it('AC-M15-03: the thresholds are 10% and 15%', () => {
    expect([MATTERS_LIMIT, CHOICE_LIMIT]).toEqual([0.1, 0.15]);
  });

  it('AC-M15-03: matters: the dearer side at 1.10× passes, at 1.09× fails; no design on the dearer side passes, on the cheaper side fails', () => {
    expect(lessonVerdict('matters', 1000, 1100)).toEqual({ verdict: 'passes', difference: 10 });
    expect(lessonVerdict('matters', 1821, 2245)).toEqual({ verdict: 'passes', difference: 23 });
    expect(lessonVerdict('matters', 1000, 1090)).toEqual({ verdict: 'fails', difference: 9 });
    expect(lessonVerdict('matters', 1821, 1821)).toEqual({ verdict: 'fails', difference: 0 });
    expect(lessonVerdict('matters', 6092, 5604)).toEqual({ verdict: 'fails', difference: -8 });
    expect(lessonVerdict('matters', 11800, null)).toEqual({ verdict: 'passes', difference: null });
    expect(lessonVerdict('matters', null, 2000)).toEqual({ verdict: 'fails', difference: null });
  });

  it('AC-M15-03: choice: 1.15× apart passes, 1.16× fails, either way round; a missing side fails', () => {
    expect(lessonVerdict('choice', 1000, 1150)).toEqual({ verdict: 'passes', difference: 15 });
    expect(lessonVerdict('choice', 1150, 1000)).toEqual({ verdict: 'passes', difference: 15 });
    expect(lessonVerdict('choice', 1000, 1160)).toEqual({ verdict: 'fails', difference: 16 });
    expect(lessonVerdict('choice', 5142, 6809)).toEqual({ verdict: 'fails', difference: 32 });
    expect(lessonVerdict('choice', 9419, null)).toEqual({ verdict: 'fails', difference: null });
  });

  it('AC-M15-03: every level with a restricted run names its lesson checks, and levels 1 and 2 have none', () => {
    expect(Object.keys(LESSONS).sort()).toEqual(['cable-stays', 'heavy-river', 'last-crossing', 'marsh', 'river-crossing', 'soft-ground', 'stronger-stuff', 'the-canyon']);
    expect(LESSONS['soft-ground']).toEqual([expect.objectContaining({ kind: 'matters', with: 'level', without: 'rock-anchors', dearer: 'with' })]);
    expect(LESSONS['river-crossing']).toEqual([
      expect.objectContaining({ kind: 'choice', with: 'one-pier', without: 'pier-without' }),
      expect.objectContaining({ kind: 'matters', with: 'one-pier', without: 'deep-pier', dearer: 'without' }),
    ]);
    expect(LESSONS['cable-stays']).toEqual([expect.objectContaining({ kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' })]);
  });
});

describe('AC-M15-04: npm run lessons prints the lesson table', () => {
  const rows = (out: string) => out.split('\n').filter((l) => l.trim());

  it('AC-M15-04: one level: a header and its row, with both costs, the difference and the verdict; exit 0', () => {
    const r = npmScript('lessons', ['soft-ground'], 60_000);
    expect(r.status, r.stderr).toBe(0);
    const lines = rows(r.stdout);
    expect(lines[0]).toMatch(/Level.*Lesson.*With.*Without.*Difference.*Verdict/);
    const row = lines.find((l) => l.includes('Soft ground'))!;
    expect(row, r.stdout).toBeDefined();
    expect(row).toMatch(/^\s*4\s+Soft ground/);
    for (const part of ['$2,245', '$1,821', '+23%', 'passes']) expect(row, row).toContain(part);
  });

  it('AC-M15-04: known designs count: Cable stays without cables is the $5,604 truss, and it fails', () => {
    const r = npmScript('lessons', ['cable-stays'], 60_000);
    expect(r.status, r.stderr).toBe(0);
    const row = rows(r.stdout).find((l) => l.includes('Cable stays'))!;
    expect(row, r.stdout).toContain('$5,604');
    expect(row).not.toContain('$6,809');
    expect(row).toContain('fails');
  });

  it('AC-M15-04: all levels: one row per check, levels 1 and 2 say there is no lesson to check, no design is printed, exit 0', () => {
    const r = npmScript('lessons', [], 120_000);
    expect(r.status, r.stderr).toBe(0);
    const lines = rows(r.stdout).slice(1);
    const checks = Object.values(LESSONS).reduce((n, c) => n + c.length, 0);
    expect(lines.length, r.stdout).toBe(checks + 2);
    for (const name of ['First crossing', 'Wider gap']) expect(lines.find((l) => l.includes(name)), name).toContain('no lesson to check');
    for (const l of lines.filter((x) => x.includes('The canyon') || x.includes('Last crossing'))) expect(l).toMatch(/passes|fails/);
    expect(r.stdout).toContain('no design');
    expect(r.stdout).not.toMatch(/"joints"|"members"|\bM\d+\b/);
  });

  it('AC-M15-04: an unknown level or option is a usage error (exit 2)', () => {
    expect(npmScript('lessons', ['no-such-level'], 30_000).status).toBe(2);
    expect(npmScript('lessons', ['--fast'], 30_000).status).toBe(2);
  });
});
