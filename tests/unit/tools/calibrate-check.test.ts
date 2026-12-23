import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { cutOffLine, noDesignLine } from '../../../tools/lib/cut-off';
import { idOf, loadEntries } from '../../../tools/lib/levels';
import { REPO_ROOT } from '../../support/repo';
import { npmScript, rawFixture, tempDir, writeLevels } from '../../support/validation';

// The calibration check in parallel parts, and saying when a run was cut off (AC-M10-15 and AC-M11-14, revised 2026-12-22).

const cal = fs.readFileSync(path.join(REPO_ROOT, '.github/workflows/calibrate.yml'), 'utf8');

describe('calibrate.yml: the check runs in parallel parts that cover every level', () => {
  const parts = [...cal.matchAll(/^ {10}- \{ part: ([\w-]+), levels: '(--only|--except) ([\w,-]+)' \}$/gm)].map((m) => ({ part: m[1], option: m[2], ids: m[3].split(',') }));

  it('has one part for everything else, so a new level is always checked, and it leaves out exactly the levels with a part of their own', () => {
    const rest = parts.filter((p) => p.option === '--except');
    const own = parts.filter((p) => p.option === '--only').flatMap((p) => p.ids);
    expect(rest).toHaveLength(1);
    expect(own.length).toBeGreaterThan(0);
    expect(new Set(own).size, 'no level in two parts').toBe(own.length);
    expect([...rest[0].ids].sort()).toEqual([...own].sort());
    expect(parts).toHaveLength([...cal.matchAll(/^ +- \{ part:/gm)].length);
  });

  it('names only levels that exist, and checks every level of every pack exactly once (the world levels too)', () => {
    const ids = loadEntries({ allPacks: true }).map((e) => idOf(e.raw)!);
    expect(ids).toEqual(expect.arrayContaining(['stone-arch', 'stone-viaduct', 'railway-truss']));
    for (const id of parts.flatMap((p) => p.ids)) expect(ids).toContain(id);
    const checked = parts.flatMap((p) => ids.filter((id) => p.ids.includes(id) === (p.option === '--only')));
    expect([...checked].sort()).toEqual([...ids].sort());
  });

  it('gives the Stone viaduct a part of its own: its one-pier run is the longest of all', () => {
    expect(parts).toContainEqual({ part: 'stone-viaduct', option: '--only', ids: ['stone-viaduct'] });
  });

  it('runs every part to the end, and hands each its own levels', () => {
    expect(cal).toMatch(/^ {6}fail-fast: false$/m);
    expect(cal).toMatch(/run: npm run optimize-level -- --all --check --all-packs \$\{\{ matrix\.levels \}\}$/m);
  });
});

describe('optimize-level --only and --except', () => {
  const dir = writeLevels(tempDir(), Object.fromEntries(['one', 'two', 'three'].map((id) => [`${id}.json`, { ...rawFixture('fx-easy'), id }])));
  const checked = (...args: string[]) => {
    const r = npmScript('optimize-level', ['--all', '--check', '--dir', dir, ...args]);
    return { status: r.status, text: r.stdout + r.stderr, ids: [...r.stdout.matchAll(/^Level \d+ \((\w+)\)/gm)].map((m) => m[1]).sort() };
  };

  it('--only takes just those levels, and --except takes all the others', () => {
    expect(checked('--only', 'one,three').ids).toEqual(['one', 'three']);
    expect(checked('--except', 'one,three').ids).toEqual(['two']);
  }, 30_000);

  it('stops on a level that isn’t there, so a renamed level can’t drop out unseen', () => {
    for (const option of ['--only', '--except']) {
      const r = checked(option, 'one,four');
      expect(r.status, option).toBe(2);
      expect(r.text).toContain(`${option}: no level with the id "four"`);
    }
  }, 30_000);

  it('refuses both together, or either without --all', () => {
    expect(checked('--only', 'one', '--except', 'two').status).toBe(2);
    expect(npmScript('optimize-level', ['one', '--dir', dir, '--check', '--only', 'one']).status).toBe(2);
  }, 30_000);
});

describe('a restricted run that the time limit cut off', () => {
  it('is named in the check’s output, with how far it got, and a finished run isn’t', () => {
    const raw = rawFixture('fx-easy') as Record<string, unknown>;
    const design = raw.reference;
    const at = (steps: number) => writeLevels(tempDir(), { 'fx-easy.json': { ...raw, calibration: { bestCost: 1, design, seed: 1, steps, optimiser: 1, restricted: { 'rock-anchors': { bestCost: 1, design, seed: 1, steps } } } } });
    const cut = npmScript('optimize-level', ['--all', '--check', '--dir', at(2000), '--time-limit', '0.001']);
    expect(cut.stdout).toMatch(/the rock-anchors run was cut off by the time limit after \d+ of 2000 steps, so it wasn't fully checked/);
    const done = npmScript('optimize-level', ['--all', '--check', '--dir', at(2)]);
    expect(done.stdout + done.stderr).toContain('the rock-anchors run');
    expect(done.stdout + done.stderr).not.toContain('cut off');
  }, 60_000);

  it('never says "still finds no design" when it was cut off', () => {
    const run = { best: null, seed: 1, steps: 300, stepsRun: 17 };
    expect(cutOffLine('no-cable', { ...run, stoppedByTimeLimit: true })).toBe("the no-cable run was cut off by the time limit after 17 of 300 steps, so it wasn't fully checked");
    expect(noDesignLine('no-cable', { ...run, stoppedByTimeLimit: true })).toBe('the no-cable run found no design before it was cut off (none is recorded)');
    expect(noDesignLine('no-cable', { ...run, stepsRun: 300, stoppedByTimeLimit: false })).toBe('the no-cable run still finds no design, as recorded');
  });
});
