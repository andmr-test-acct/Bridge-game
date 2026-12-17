// The runs guard (b) fingerprints (docs/ideas/same-physics-spec.md): every bundled level's reference, every wrong
// attempt (most end with a vehicle hanging or falling, so the vehicle's sin, cos and atan2 are used), and one design
// fixture. Built in Node (the wrong attempts read files); the browser test receives the designs as JSON.
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign } from '../../src/core/design';
import { LEVELS } from '../../src/levels';
import type { DeterminismCase } from './determinism';
import { REPO_ROOT as ROOT } from './repo';
import { wrongAttempt, wrongDesign } from './wrong-attempts';

export const HASHES_FILE = path.join(ROOT, 'tests/fixtures/determinism/hashes.json');

const anchorIds = (id: string) => {
  const level = LEVELS.find((l) => l.id === id)!;
  return [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
};

export function determinismCases(): DeterminismCase[] {
  const cases: DeterminismCase[] = [];
  for (const level of LEVELS) {
    if (level.reference) cases.push({ name: `${level.id}/reference`, level: level.id, design: parseDesign(JSON.stringify(level.reference), { anchorIds: anchorIds(level.id) }) });
  }
  const dir = path.join(ROOT, 'tests/fixtures/levels-wrong');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const fx = wrongAttempt(f.replace(/\.json$/, ''));
    const level = LEVELS.find((l) => l.id === fx.level);
    if (level) cases.push({ name: `wrong/${fx.level}`, level: level.id, design: wrongDesign(level, fx) });
  }
  const warren = fs.readFileSync(path.join(ROOT, 'tests/fixtures/designs/balance-warren.json'), 'utf8');
  cases.push({ name: 'first-crossing/balance-warren', level: 'first-crossing', design: parseDesign(warren, { anchorIds: anchorIds('first-crossing') }) });
  return cases;
}

export interface HashesFile {
  note: string;
  runs: Record<string, { frames: number; checkpoints: string[] }>;
}

export const readHashes = (): HashesFile => JSON.parse(fs.readFileSync(HASHES_FILE, 'utf8')) as HashesFile;
