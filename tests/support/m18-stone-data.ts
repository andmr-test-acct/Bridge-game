// M18a2: file-based data for the Stone arch tests (Node only; imports nothing from src/, so Playwright specs can use it too).
// The criteria's designs live in tests/fixtures/ (see docs/acceptance/M18-real-bridges.md, AC-M18-12 and 13); the level itself
// is src/levels/world/stone-arch.json, which the build writes (tests/fixtures/m18/stone-arch-draft.json is the checked draft).
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './repo';

export type Json = Record<string, unknown>;
export const STONE_ARCH_ID = 'stone-arch';

const read = (rel: string): Json => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')) as Json;

/** The draft level (the build copies it to src/levels/world/stone-arch.json): the criterion's level, probed 2026-12-18. */
export const draftLevel = (): Json => read('tests/fixtures/m18/stone-arch-draft.json');
/** The symmetric reference of AC-M18-13: 13 joints, 28 members (8 road, 20 stone), $3,111 (revised 2026-12-19: ledges at −2 m). */
export const referenceFixture = (): Json => read('tests/fixtures/m18/stone-arch-reference.json');
/** The reference without its six diagonals (M23 to M28): the fold card's stone sentence (AC-M18-12), added 2026-12-19. */
export const foldFixture = (): Json => read('tests/fixtures/m18/stone-arch-fold.json');
/** The wrong attempt of AC-M18-12 (M11's format: level, description, rule, variant, design). */
export const wrongFixture = (): Json => read('tests/fixtures/levels-wrong/stone-arch.json');
export interface KnownDesign { name: string; by: string; found: string; cost: number; design: unknown }
/** The eight known designs of AC-M18-13, with their stored costs (2,759; 2,783; 3,013; 3,308; 3,447; 3,482; 4,345; 4,888), revised 2026-12-19. */
export const KNOWN_FIXTURE_HOME = 'tests/fixtures/m18/known-designs-stone-arch.json';
export const KNOWN_FIXTURE_FINAL = 'tests/fixtures/known-designs/stone-arch.json';
/**
 * Until the build moves the file to its final place (with the M15 test's revised copy, tests/m18-updates/README.md), it waits in
 * tests/fixtures/m18/, because the folder's own M15 test (AC-M15-01) fails on a file for a level that isn't in LEVELS.
 */
export const knownFixture = (): KnownDesign[] => {
  const file = fs.existsSync(path.join(REPO_ROOT, KNOWN_FIXTURE_FINAL)) ? KNOWN_FIXTURE_FINAL : KNOWN_FIXTURE_HOME;
  return (read(file) as unknown as { designs: KnownDesign[] }).designs;
};
/** The hand fixtures of AC-M18-10 (a stone bar hanging; a stone strut pushed): a static-solver model each. */
export const handFixture = (name: 'hanging' | 'pushed'): { description: string; model: Json } => read(`tests/fixtures/stone/${name}.json`) as unknown as { description: string; model: Json };
/** The shipped Stone arch's raw JSON, written by the build. */
export const shippedStoneArchRaw = (): Json => read('src/levels/world/stone-arch.json');

export const STONE_ARCH_FILE = path.join(REPO_ROOT, 'src/levels/world/stone-arch.json');
