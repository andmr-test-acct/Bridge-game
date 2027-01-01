// Nothing else changes: simulation results, costs, stars and saves are the same on every level (AC-M23-60). Logic only.
//
// tests/fixtures/m23/clear-results.json was recorded on `main` at 9209742, before Clear and honest, by this file with RECORD=1. It's a guard: it passes
// before the build, and must still pass after it. Record it again only if a later change is agreed to move a cost or a result.
// Revised 2026-12-29 (M18d2: two more levels; the user agreed): entries for cantilever and suspension; cable-stayed now has a Next level, so its `rest` hashes moved.
// Revised 2027-01-01 (M37; the user agreed): M37 also saves the bridge of your latest pass.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { kept, type DesignJson } from '../m17/support/engineer';
import { openOn, run } from './support/game';

const FILE = path.join(REPO_ROOT, 'tests/fixtures/m23/clear-results.json');
const hash = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 16);

function savedBeforeM37(raw: string | undefined): string | undefined {
  if (raw === undefined) return raw;
  const save = JSON.parse(raw) as { levels: Record<string, { lastPass?: unknown }> };
  for (const level of Object.values(save.levels)) delete level.lastPass;
  return JSON.stringify(save);
}

/** Each level's reference, engineer's bridge and wrong attempt, tested in turn: what came of it, and what was saved. */
function played(l: LevelSpec) {
  const { game, data } = openOn(l.id, { stored: { 'bridge-game.seen': `demo,discovery,hint-offer,${l.id}` } });
  return [l.reference as unknown as DesignJson, kept(l.id), wrongDesign(l, wrongAttempt(l.id)) as DesignJson].map((design) => {
    const { passed, stars, cost, overBudgetBy, outcome, reason, failure, leftRoad, assisted, hintsUsed, canGoNext } = run(game, design);
    const sim = game.test!.sim.result();
    return { passed, stars, cost, outcome, reason, seconds: sim.duration, rest: hash([overBudgetBy, failure, leftRoad, assisted, hintsUsed, canGoNext, sim]), saved: hash(savedBeforeM37(data.get(PROGRESS_KEY))) };
  });
}

describe('AC-M23-60: nothing else changes', () => {
  if (process.env.RECORD) fs.writeFileSync(FILE, `${JSON.stringify(Object.fromEntries((ALL_LEVELS as readonly LevelSpec[]).map((l) => [l.id, played(l)])), null, 1)}\n`);
  const before = JSON.parse(fs.readFileSync(FILE, 'utf8')) as Record<string, ReturnType<typeof played>>;

  for (const l of ALL_LEVELS as readonly LevelSpec[])
    it(`AC-M23-60: ${l.id}: the same results, costs, stars and saves as before`, () => {
      expect(before[l.id], 'fixture check').toHaveLength(3);
      expect(played(l)).toEqual(before[l.id]);
    });
});
