// The ground of a site, and the written-out fixture (tests/fixtures/sandbox/sites.json, keyed by level ID). Imports no test
// runner, so the logic tests and the browser specs both use it.
import fs from 'node:fs';
import path from 'node:path';
import type { LevelSpec } from '../../../src/core/level';
import { REPO_ROOT } from '../../support/repo';

/** What a site takes from its source level: banks, supports, piers and their prices, riverbed, road, goal and scenery. */
const GROUND = ['terrain', 'anchors', 'buildArea', 'mirrorAxisX', 'pierSlots', 'riverbed', 'road', 'goal', 'mood'] as const;
export function ground(level: Partial<LevelSpec>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of GROUND) if (level[key] !== undefined) out[key] = level[key];
  return JSON.parse(JSON.stringify(out));
}
export const fixtureGround = (): Record<string, Record<string, unknown>> =>
  JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/sandbox/sites.json'), 'utf8'));
