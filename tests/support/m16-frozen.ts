// Today's two river levels, frozen (M16, docs/acceptance/M16-pier-placement.md, "Frozen copies"). M16 redesigns River crossing and
// Heavy river in place, so an earlier test that only needs "a level with one pier slot at a known place, bought by the reference"
// loads these files (tests/fixtures/m16/before/<id>.json, today's level files verbatim) instead of the bundled levels. They still load
// after M16: one slot each, with its own cost and bottomY, no riverbed. Used by the M16a-revised copies of earlier tests (swapped in from tests/m16-updates/, now removed).
import fs from 'node:fs';
import path from 'node:path';
import type { LoadedLevel } from '../../src/core/level';
import { loadLevel } from '../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../src/levels';
import { REPO_ROOT } from './repo';
import { wrongAttempt, type WrongAttempt } from './wrong-attempts';

export type FrozenRiverId = 'river-crossing' | 'heavy-river';
export const FROZEN_RIVER_IDS: readonly FrozenRiverId[] = ['river-crossing', 'heavy-river'];

export const frozenRaw = (id: FrozenRiverId): Record<string, unknown> => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m16/before', `${id}.json`), 'utf8')) as Record<string, unknown>;
export const frozenLevel = (id: FrozenRiverId): LoadedLevel => loadLevel(frozenRaw(id));

/** The bundled levels in play order, with the two rivers replaced by their frozen copies (everything else is the live level). */
export const LEVELS_FROZEN: readonly LoadedLevel[] = LEVELS.map((l) => ((FROZEN_RIVER_IDS as readonly string[]).includes(l.id) ? frozenLevel(l.id as FrozenRiverId) : l));

/** The same, as raw JSON (BUNDLED_LEVEL_JSON with the two rivers' files replaced by today's). */
export const BUNDLED_JSON_FROZEN: readonly unknown[] = BUNDLED_LEVEL_JSON.map((raw) => {
  const id = (raw as { id?: string }).id;
  return (FROZEN_RIVER_IDS as readonly (string | undefined)[]).includes(id) ? frozenRaw(id as FrozenRiverId) : raw;
});

/**
 * The typical wrong first attempt (AC-M11-13) as it was before M16, for the earlier tests that play a river's wrong attempt on the
 * frozen level (tests/fixtures/m16/before-wrong/<id>.json: today's recipes, which need the old reference to lose). Other levels:
 * their fixture in tests/fixtures/levels-wrong/ as ever.
 */
export const wrongAttemptBefore = (id: string): WrongAttempt =>
  (FROZEN_RIVER_IDS as readonly string[]).includes(id) ? (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m16/before-wrong', `${id}.json`), 'utf8')) as WrongAttempt) : wrongAttempt(id);
