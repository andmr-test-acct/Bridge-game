// M20c1 acceptance: the opening's state is worked out from saved progress (AC-M20-01). Node only.
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"):
//   src/ui/start-state.ts (no DOM, no browser globals) exports startState(progress: Progress, packs: readonly PackDef[] = PACKS)
//   returning { kind: 'new' | 'continue' | 'complete', next: { index, id, number, name, pack } | null,
//               stars: { earned, withHelp, total }, master: boolean }.
//   `index` counts across `packs` in order, from 0 (what game.openLevel takes); `number` counts within the pack, from 1.
//   What is open is judged from the `packs` passed in, not only the shipped PACKS.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel } from '../../../src/core/level-schema';
import { PACKS, type PackDef } from '../../../src/levels/packs';
import { Progress, type StorageLike } from '../../../src/storage/progress';
import { startState } from '../../../src/ui/start-state';
import { MAIN_IDS, ONE_PIECE, PROFILES, profile, starsFor, WORLD_IDS, type SavedProfile } from '../../support/hook-m20';
import type { Json } from '../../support/m18-packs';
import { REPO_ROOT } from '../../support/repo';

const writes: string[] = [];
function progressOf(p: SavedProfile): Progress {
  const text = JSON.stringify(p);
  const storage: StorageLike = {
    getItem: (k) => (k === 'bridge-game.progress' ? text : null),
    setItem: (k) => void writes.push(`set ${k}`),
    removeItem: (k) => void writes.push(`remove ${k}`),
  };
  return new Progress(storage, MAIN_IDS);
}
const next = (packs: readonly PackDef[], id: string) => {
  const flat = packs.flatMap((pack) => pack.levels.map((level, n) => ({ level, pack: pack.id, number: n + 1 })));
  const index = flat.findIndex((f) => f.level.id === id);
  const f = flat[index];
  return { index, id, number: f.number, name: f.level.name, pack: f.pack };
};
const stars = (earned: number, withHelp: number, total = 39) => ({ earned, withHelp, total });

type Row = [string, keyof typeof PROFILES, 'new' | 'continue' | 'complete', string | null, ReturnType<typeof stars>, boolean];
const ROWS: Row[] = [
  ['nothing saved', 'fresh', 'new', 'first-crossing', stars(0, 0), false],
  ['only the sandbox has a bridge', 'sandboxOnly', 'new', 'first-crossing', stars(0, 0), false],
  ['one road piece on level 1, no star', 'onePiece', 'continue', 'first-crossing', stars(0, 0), false],
  ["level 1's bridge cleared again", 'cleared', 'new', 'first-crossing', stars(0, 0), false],
  ['main 1 to 4 passed', 'main4', 'continue', 'river-crossing', stars(4, 0), false],
  ['main 1 to 8 passed: main level 9, though world level 1 is open', 'main8', 'continue', 'the-canyon', stars(8, 0), false],
  ['all ten main, no world level', 'main10', 'continue', 'stone-arch', stars(10, 0), false],
  ['all 13 passed, 31 stars, 2 with help', 'all31Helped2', 'complete', null, stars(31, 2), false],
  ['all 39 stars, 2 with help', 'all39Helped2', 'complete', null, stars(39, 2), false],
  ['all 39 stars, all your own', 'all39', 'complete', null, stars(39, 0), true],
];

describe('AC-M20-01: the state for each saved profile, with the shipped levels', () => {
  it('AC-M20-01: fixture check: the shipped packs are the ten main levels and the three world levels', () => {
    expect(PACKS.map((p) => p.levels.map((l) => l.id))).toEqual([[...MAIN_IDS], [...WORLD_IDS]]);
  });

  it.each(ROWS)('AC-M20-01: %s', (_name, key, kind, nextId, want, master) => {
    const s = startState(progressOf(PROFILES[key]));
    expect(s).toEqual({ kind, next: nextId === null ? null : next(PACKS, nextId), stars: want, master });
  });

  it('AC-M20-01: a level in the save but not in the game counts for nothing', () => {
    const ghost = profile({ 'no-such-level': [3, 3] }, { 'no-such-level': ONE_PIECE });
    expect(startState(progressOf(ghost))).toEqual({ kind: 'new', next: next(PACKS, 'first-crossing'), stars: stars(0, 0), master: false });
    const extra = { version: 1, levels: { ...PROFILES.all39.levels, ...profile({ 'no-such-level': [1, 3] }).levels } };
    expect(startState(progressOf(extra))).toEqual({ kind: 'complete', next: null, stars: stars(39, 0), master: true });
  });

  it('AC-M20-01: reading the state never writes to the save', () => {
    writes.length = 0;
    for (const p of Object.values(PROFILES)) {
      const progress = progressOf(p);
      const s = startState(progress);
      expect(s.stars.total, 'fixture check: the state was read').toBe(39);
    }
    expect(writes).toEqual([]);
  });
});

/** The shipped packs with `n` world levels: the three shipped, plus copies, the first of which is put at `at`. */
function longer(n: number, at: number): PackDef[] {
  const world = PACKS[1];
  const raw = [...world.raw] as Json[];
  for (let i = 0; raw.length < n; i++) {
    const copy = { ...structuredClone(world.raw[0] as Json), id: `extra-${i + 1}`, name: `Extra bridge ${i + 1}` };
    if (i === 0) raw.splice(at, 0, copy);
    else raw.push(copy);
  }
  return [PACKS[0], { ...world, raw, levels: raw.map((r) => loadLevel(r)) }];
}

describe('AC-M20-01: it follows the levels', () => {
  it.each([
    [4, 0, 42],
    [4, 1, 42],
    [4, 3, 42],
    [9, 0, 57],
    [9, 2, 57],
    [9, 3, 57],
  ])('AC-M20-01: %i world levels, the first new one at place %i: %i stars in all; all 39 of your own becomes "continue" there', (n, at, total) => {
    const packs = longer(n, at);
    expect(packs[1].levels.length, 'fixture check').toBe(n);
    expect(packs[1].levels[at].id, 'fixture check').toBe('extra-1');
    expect(startState(progressOf(PROFILES.all39), packs)).toEqual({ kind: 'continue', next: next(packs, 'extra-1'), stars: stars(39, 0, total), master: false });
  });

  it('AC-M20-01: with every one of the nine world levels at 3 stars of your own, Master builder again, out of 57', () => {
    const packs = longer(9, 1);
    const ids = packs.flatMap((p) => p.levels.map((l) => l.id));
    expect(startState(progressOf(profile(starsFor(ids, [3, 3]))), packs)).toEqual({ kind: 'complete', next: null, stars: stars(57, 0, 57), master: true });
  });

  it('AC-M20-01: no total is typed into the code: src/ui has no literal 39', () => {
    const dir = path.join(REPO_ROOT, 'src/ui');
    const files = fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'));
    expect(files, 'fixture check: the new module is among the files read').toContain('start-state.ts');
    for (const f of files) {
      const code = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
      expect(/(?<![\w.#])39(?![\w.%])/.test(code), `src/ui/${f} has a literal 39`).toBe(false);
    }
  });
});
