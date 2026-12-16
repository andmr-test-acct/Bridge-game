// Revised 2026-12-16 for M16 (AC-M16-08, AC-M11-13): River crossing's and Heavy river's fixtures are the explicit designs in tests/fixtures/m16/wrong/ (the build copies them over tests/fixtures/levels-wrong/); Heavy river's card is bottom-chord-tension (PLAN_M16).
// M11 acceptance: the typical wrong first attempt gets the intended card (AC-M11-13).
//
// Contract (docs/acceptance/M11-levels.md, AC-M11-13 and the table): for each level, tests/fixtures/levels-wrong/<id>.json
// holds its typical wrong first attempt. The new levels' geometry doesn't exist yet, so each fixture is a recipe
// applied to the level as loaded (its reference, changed step by step; tests/support/wrong-attempts.ts), or, once
// the level exists, an explicit design. On the real level the attempt's test fails (the fixture check), and M9's
// diagnose chooses the rule in the table. Revised 2026-11-29 (from the M11 build): level 9's card is bottom-chord-tension,
// and level 10's fixture is an explicit design (a deep steel truss that pulls out a soil anchor).
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { diagnose } from '../../../../src/learning/diagnosis';
import { LEVELS } from '../../../../src/levels';
import { playOut } from '../../../support/diagnosis';
import { tenLevels } from '../../../support/m11';
import { PLAN_M16 as PLAN } from '../../../support/m16-plan';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';
import { wrongAttempt as wrongAttemptFile, wrongDesign, type WrongAttempt } from '../../../support/wrong-attempts';

const wrongAttempt = (id: string): WrongAttempt =>
  id === 'river-crossing' || id === 'heavy-river' ? (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m16/wrong', `${id}.json`), 'utf8')) as WrongAttempt) : wrongAttemptFile(id);

describe('AC-M11-13: the typical wrong first attempt gets the intended card', () => {
  it('AC-M11-13: (fixture check) there’s one fixture per level, each naming its level and the table’s card', () => {
    tenLevels(LEVELS);
    for (const p of PLAN) {
      const fx = wrongAttempt(p.id);
      expect(fx.level, p.id).toBe(p.id);
      expect(fx.rule, `${p.id}: the card in the table`).toBe(p.wrongRule);
      expect(fx.design !== undefined || (fx.steps ?? []).length > 0, `${p.id}: a design, or a recipe`).toBe(true);
    }
  });

  for (const p of PLAN) {
    it(`AC-M11-13: level ${p.n} (${p.id}): the wrong first attempt fails, and gets the ${p.wrongRule} card`, () => {
      const level = tenLevels(LEVELS)[p.n - 1] as LevelSpec;
      const fx = wrongAttempt(p.id);
      const design = wrongDesign(level, fx);
      expect(design.members.length, 'fixture check: the attempt has members').toBeGreaterThan(0);
      const played = playOut(level, design);
      expect(played.result.outcome, `fixture check: ${fx.description} fails on the real level`).toBe('lose');
      const d = diagnose({ level, design, result: played.result, vehicles: played.vehicles });
      expect(d.rule, `${p.id}: ${JSON.stringify(played.result.failure ?? played.result.reason)}`).toBe(p.wrongRule);
      if (fx.variant !== undefined) expect(d.variant).toBe(fx.variant);
    });
  }
});
