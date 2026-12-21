// M18b3: the Stone viaduct with four pier slots, as fixtures (the checked draft, the known designs, the one-pier near misses) and as
// the game loads it. Node only. Imports from src/, so it lives here and not in tests/support/ (TESTING.md §3).
import fs from 'node:fs';
import path from 'node:path';
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { REPO_ROOT } from '../../../support/repo';
import { designIn } from './m18-stone';

export type Json = Record<string, unknown>;
const read = (rel: string): Json => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')) as Json;

/** The checked draft with four slots (P1 8, P2 16, P3 6, P4 18; hint 1 "Buy two piers…"; a card with `about` and `picture`). */
export const draftB3Raw = (): Json => read('tests/fixtures/m18/stone-viaduct-draft-b3.json');
export const draftB3 = (): LevelSpec => loadLevel(draftB3Raw());

export interface KnownB3 { name: string; by: string; found: string; cost: number; design: unknown }
/**
 * The four known designs M18b3 stores (M15's format), one for each of these pier sets. `ceiling` is the cost the criterion's probe found
 * ($9,294, $9,410, $9,693; the optimiser, seed 1, 300 steps, from hand-built starts); a stored design must cost no more than that, and no
 * less than $9,177 (no two-pier set beats the best). The designs in tests/fixtures/m18/ are the ones this slice's writer could rebuild (see the report).
 */
export const KNOWN_B3 = 'tests/fixtures/m18/known-designs-stone-viaduct-b3.json';
export const KNOWN_FINAL = 'tests/fixtures/known-designs/stone-viaduct.json';
export const knownB3 = (file: string = KNOWN_B3): KnownB3[] => (read(file) as unknown as { designs: KnownB3[] }).designs;
export const EXPECTED_KNOWN: { label: string; piers: string[]; ceiling: number }[] = [
  { label: '8 m + 16 m', piers: ['P1', 'P2'], ceiling: 9177 },
  { label: '8 m + 18 m', piers: ['P1', 'P4'], ceiling: 9294 },
  { label: '6 m + 18 m', piers: ['P3', 'P4'], ceiling: 9410 },
  { label: '6 m + 16 m', piers: ['P2', 'P3'], ceiling: 9693 },
];
export const BEST = 9177;

export interface OnePier { name: string; piers: string[]; design: unknown }
/** Designs that buy one pier and still lose: the nearest ones found (a long arch over a pier at one slot). */
export const onePierFails = (): OnePier[] => (read('tests/fixtures/m18/viaduct-one-pier-fails.json') as unknown as { designs: OnePier[] }).designs;
export const designOn = (level: LevelSpec, json: unknown): Design => designIn(level, json);
