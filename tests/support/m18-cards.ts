// M18a2: the diagnosis cards and failure banners of the main levels' fixtures, as text, to compare with the baseline stored in
// tests/fixtures/m18/diagnosis-baseline.json (written from the code before stone existed; AC-M18-12: "for road, wood, steel and
// cable every message is unchanged"). Node only. It runs the M9 diagnosis fixtures and the M11 wrong attempts of the main levels
// except levels 9 and 10 (nothing about them is copied into M18's files).
import fs from 'node:fs';
import path from 'node:path';
import { diagnose } from '../../src/learning/diagnosis';
import { LEVELS } from '../../src/levels';
import { DIAGNOSIS_FIXTURES, diagnosisFixture, playOut } from './diagnosis';
import { REPO_ROOT } from './repo';
import { wrongAttempt, wrongDesign } from './wrong-attempts';
import { runDesign } from './validation';
import type { LevelSpec } from '../../src/core/level';
import type { Design } from '../../src/core/design';

export interface CardSnapshot {
  rule: string;
  variant: string | null;
  title: string;
  what: string;
  why: string;
  physics: string;
  fixes: string[];
  banner: string | null;
}

const SKIPPED = new Set(['the-canyon', 'last-crossing']);

function snapshot(level: LevelSpec, design: Design): CardSnapshot {
  const played = playOut(level, design);
  const d = diagnose({ level, design, result: played.result, vehicles: played.vehicles });
  const banner = runDesign(level, design).banner;
  return { rule: d.rule, variant: d.variant, title: d.card.title, what: d.card.what, why: d.card.why, physics: d.card.physics, fixes: d.card.fixes, banner };
}

export function cardSnapshots(): Record<string, CardSnapshot> {
  const out: Record<string, CardSnapshot> = {};
  for (const name of DIAGNOSIS_FIXTURES) {
    const f = diagnosisFixture(name);
    out[`fixture/${name}`] = snapshot(f.level, f.design);
  }
  for (const level of LEVELS) {
    if (SKIPPED.has(level.id)) continue;
    const file = path.join(REPO_ROOT, 'tests/fixtures/levels-wrong', `${level.id}.json`);
    if (!fs.existsSync(file)) continue;
    out[`wrong/${level.id}`] = snapshot(level, wrongDesign(level, wrongAttempt(level.id)));
  }
  return out;
}

export const BASELINE_FILE = path.join(REPO_ROOT, 'tests/fixtures/m18/diagnosis-baseline.json');
export const readBaseline = (): Record<string, CardSnapshot> => JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf8')) as Record<string, CardSnapshot>;
