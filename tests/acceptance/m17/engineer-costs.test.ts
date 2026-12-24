// M17a acceptance: every level has an engineer's cost (AC-M17-34).
//
// Contract (docs/acceptance/M17a-engineers-badge.md, "Conventions"):
//   `engineerCost` is a top-level field of a level's JSON, outside `calibration`, and of the loaded level (LevelSpec, optional).
//   `npm run validate-levels` fails a level of the game's collections that has no `engineerCost`. A level from --dir may have none.
//   `validateLevelFully` fails any level whose `engineerCost` isn't a whole number above 0 and below the level's three-star target. In both
//   cases the failed check's message has the word `engineerCost` in it.
// The figures are in tests/fixtures/m17/engineer-costs.json, one line a level.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel } from '../../../src/core/level-schema';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { checkReference, costOf } from '../../../src/validation/robustness';
import { validateLevelFully } from '../../../src/validation/validate';
import { compactLevelJson } from '../../../tools/lib/strip-calibration';
import { designOf, npmScript, rawFixture, tempDir, topLevelBlocks, writeLevels } from '../../support/validation';
import { COST_IDS, ENGINEER_COSTS, kept, levelRaw, levelText, type Raw } from './support/engineer';

type WithCost = { engineerCost?: number };
interface Report {
  id: string | null;
  status: string;
  checks: { status: string; message: string }[];
}
const complaints = (r: Report) => r.checks.filter((c) => c.status === 'fail' && c.message.includes('engineerCost'));
const worldFixture = (over: Raw): Raw => ({ ...(JSON.parse(fs.readFileSync(path.resolve('tests/fixtures/m18/world-fixture-1.json'), 'utf8')) as Raw), ...over });

/** `validate-levels --pack world --json`, with these levels as the world collection. */
function validateWorld(world: Raw[]) {
  const file = path.join(tempDir('m17-'), 'overrides.json');
  fs.writeFileSync(file, JSON.stringify({ world }));
  process.env.BRIDGE_PACK_OVERRIDES = file;
  try {
    return npmScript('validate-levels', ['--pack', 'world', '--json']);
  } finally {
    delete process.env.BRIDGE_PACK_OVERRIDES;
  }
}
const reports = (stdout: string) => (JSON.parse(stdout) as { levels: Report[] }).levels;

describe('AC-M17-34: every level has an engineer’s cost', () => {
  it('AC-M17-34: the list of figures has every shipped level, and no other', () => {
    expect([...COST_IDS].sort()).toEqual(ALL_LEVELS.map((l) => l.id).sort());
    expect(
      ALL_LEVELS.filter((l) => (l as WithCost).engineerCost === undefined).map((l) => l.id),
      'levels without one',
    ).toEqual([]);
  });

  for (const id of COST_IDS) {
    it(`AC-M17-34: ${id}: its figure is the agreed one, a whole number below its three-star target, and it’s in the shipped game`, () => {
      const level = ALL_LEVELS.find((l) => l.id === id) as (typeof ALL_LEVELS)[number] & WithCost;
      expect(level.engineerCost).toBe(ENGINEER_COSTS[id]);
      expect(Number.isInteger(level.engineerCost)).toBe(true);
      expect(level.engineerCost).toBeGreaterThan(0);
      expect(level.engineerCost).toBeLessThan(level.stars.three);
      const shipped = JSON.parse(compactLevelJson(levelText(id))) as Raw;
      expect(shipped.calibration, 'fixture check: the shipped form').toBeUndefined();
      expect(shipped.engineerCost, 'the shipped form keeps it').toBe(ENGINEER_COSTS[id]);
    });

    it(`AC-M17-34: ${id}: the bridge kept for it costs that or less, and passes with the safety margin`, () => {
      const level = loadLevel(levelRaw(id));
      const design = designOf(level, kept(id));
      expect(checkReference(level, design)).toMatchObject({ passes: true, robust: true, failures: [] });
      expect(costOf(level, design)).toBeLessThanOrEqual((level as WithCost).engineerCost ?? 0);
    });
  }
});

describe('AC-M17-34: the level check', () => {
  it('AC-M17-34: validate-levels fails a level of a collection that has no engineer’s cost, and passes one that has', () => {
    const { engineerCost: _, ...bare } = levelRaw('stone-arch') as Raw;
    const r = validateWorld([{ ...bare, engineerCost: ENGINEER_COSTS['stone-arch'] }, { ...bare, id: 'stone-arch-again' }]);
    const [good, none] = reports(r.stdout);
    expect(complaints(good)).toEqual([]);
    expect(good.status, 'fixture check: nothing else is wrong').not.toBe('fail');
    expect(complaints(none)).toHaveLength(1);
    expect(none.status).toBe('fail');
    expect(r.status).toBe(1);
  });

  it('AC-M17-34: a custom level may have none', () => {
    const dir = writeLevels(tempDir('m17-'), { 'custom.json': rawFixture('fx-medium') });
    const r = npmScript('validate-levels', ['--dir', dir, '--json']);
    expect(complaints(reports(r.stdout)[0])).toEqual([]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  it('AC-M17-34: a figure that isn’t a whole number above 0 and below the three-star target fails', () => {
    const three = (worldFixture({}).stars as { three: number }).three;
    const check = (engineerCost: unknown) => complaints(validateLevelFully(worldFixture({ engineerCost }), { index: 1 }) as Report).length;
    expect(check(three - 1), 'fixture check: just below is right').toBe(0);
    for (const bad of [three, three + 1, 0, -1821, 1820.5, '1821', null]) expect(check(bad), `${JSON.stringify(bad)}`).toBeGreaterThan(0);
  });

  it('AC-M17-34: calibrating a level again leaves its figure as it was', () => {
    const { stars, ...rest } = rawFixture('fx-medium');
    const raw = { ...rest, stars, engineerCost: 1700 };
    const file = path.join(writeLevels(tempDir('m17-'), { 'fx-medium.json': raw }), 'fx-medium.json');
    const before = fs.readFileSync(file, 'utf8');
    const r = npmScript('optimize-level', ['fx-medium', '--dir', path.dirname(file), '--steps', '10', '--write']);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const after = fs.readFileSync(file, 'utf8');
    expect((JSON.parse(after) as Raw).calibration, 'fixture check: it was calibrated').toBeDefined();
    const figure = (text: string) => topLevelBlocks(text).filter((b) => b.key === 'engineerCost');
    expect(figure(after)).toEqual(figure(before));
    expect(figure(after)).toHaveLength(1);
  });
});
