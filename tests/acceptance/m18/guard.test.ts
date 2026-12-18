// M18a1 acceptance: the guard of AC-M18-01 (earlier tests never import the pack). It imports nothing from src/, so it runs
// (and passes) before the registry exists; the fixture check keeps it from passing because it looked at nothing.
//
// Contract: no file under tests/acceptance/m02 to m16, tests/integration or tests/e2e, and no unit test written before M18
// (the list frozen in tests/fixtures/m18/pre-m18-unit-tests.txt), imports src/levels/packs or src/levels/world.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';

// ---- The guard: earlier tests don't depend on the pack ----

const IMPORT_OF_PACK = /(?:from\s*|import\s*\(\s*|import\s+|require\s*\(\s*)['"][^'"]*src\/levels\/(?:packs|world)(?:\/[^'"]*)?['"]/;
const TS = /\.(?:test|spec)\.ts$/;

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : TS.test(e.name) ? [path.join(dir, e.name)] : []));
}

describe('AC-M18-01: the guard (earlier tests never import the pack)', () => {
  const abs = (rel: string) => path.join(REPO_ROOT, rel);
  const earlyMilestones = fs
    .readdirSync(abs('tests/acceptance'))
    .filter((d) => /^m(0[2-9]|1[0-6])$/.test(d))
    .map((d) => abs(`tests/acceptance/${d}`));
  // "any unit test written before M18": the list frozen when M18a1's tests were written (tests/fixtures/m18/pre-m18-unit-tests.txt).
  const earlyUnit = fs
    .readFileSync(abs('tests/fixtures/m18/pre-m18-unit-tests.txt'), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map(abs)
    .filter((f) => fs.existsSync(f));
  const files = [...earlyMilestones.flatMap(walk), ...walk(abs('tests/integration')), ...walk(abs('tests/e2e')), ...earlyUnit];

  it('AC-M18-01: fixture check: the guard really looks at the earlier tests (many files, many of them reading src/levels)', () => {
    expect(files.length).toBeGreaterThan(150);
    const readLevels = files.filter((f) => /src\/levels['"]/.test(fs.readFileSync(f, 'utf8')));
    expect(readLevels.length).toBeGreaterThan(40);
    expect(IMPORT_OF_PACK.test(`import { PACKS } from '../../../src/levels/packs';`)).toBe(true);
    expect(IMPORT_OF_PACK.test(`const w = await import("../src/levels/world/checks")`)).toBe(true);
    expect(IMPORT_OF_PACK.test(`import { LEVELS } from '../../../src/levels';`)).toBe(false);
  });

  it('AC-M18-01: no test under tests/acceptance/m02 to m16, tests/integration, tests/e2e, or written before M18 in tests/unit imports src/levels/packs or src/levels/world', () => {
    const offenders = files.filter((f) => IMPORT_OF_PACK.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(REPO_ROOT, f));
    expect(offenders).toEqual([]);
  });
});
