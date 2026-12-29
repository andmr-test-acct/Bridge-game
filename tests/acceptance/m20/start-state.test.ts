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
import { ALL_STARS, MAIN_IDS, ONE_PIECE, PROFILES, profile, SOME_STARS, starsFor, WORLD_IDS, type SavedProfile } from '../../support/hook-m20';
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
const stars = (earned: number, withHelp: number, total = ALL_STARS) => ({ earned, withHelp, total });

type Row = [string, keyof typeof PROFILES, 'new' | 'continue' | 'complete', string | null, ReturnType<typeof stars>, boolean];
const ROWS: Row[] = [
  ['nothing saved', 'fresh', 'new', 'first-crossing', stars(0, 0), false],
  ['only the sandbox has a bridge', 'sandboxOnly', 'new', 'first-crossing', stars(0, 0), false],
  ['one road piece on level 1, no star', 'onePiece', 'continue', 'first-crossing', stars(0, 0), false],
  ["level 1's bridge cleared again", 'cleared', 'new', 'first-crossing', stars(0, 0), false],
  ['main 1 to 4 passed', 'main4', 'continue', 'river-crossing', stars(4, 0), false],
  ['main 1 to 8 passed: main level 9, though world level 1 is open', 'main8', 'continue', 'the-canyon', stars(8, 0), false],
  ['all ten main, no world level', 'main10', 'continue', 'stone-arch', stars(10, 0), false],
  // M18c revision: the totals follow the shipped levels (39 stars with three world levels, 48 with six).
  ['every level passed, 8 stars short, 2 with help', 'all31Helped2', 'complete', null, stars(SOME_STARS, 2), false],
  ['every star, 2 with help', 'all39Helped2', 'complete', null, stars(ALL_STARS, 2), false],
  ['every star, all your own', 'all39', 'complete', null, stars(ALL_STARS, 0), true],
];

describe('AC-M20-01: the state for each saved profile, with the shipped levels', () => {
  it('AC-M20-01: fixture check: the shipped packs are the ten main levels and the world levels', () => { // M18c revision
    expect(WORLD_IDS).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch', 'railway-truss', 'steel-arch', 'cable-stayed', 'cantilever', 'suspension']); // M18d2 revision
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
    expect(startState(progressOf(extra))).toEqual({ kind: 'complete', next: null, stars: stars(ALL_STARS, 0), master: true }); // M18c revision
  });

  it('AC-M20-01: reading the state never writes to the save', () => {
    writes.length = 0;
    for (const p of Object.values(PROFILES)) {
      const progress = progressOf(p);
      const s = startState(progress);
      expect(s.stars.total, 'fixture check: the state was read').toBe(ALL_STARS); // M18c revision
    }
    expect(writes).toEqual([]);
  });
});

/** The shipped packs with `n` world levels: the shipped ones, plus copies, the first of which is put at `at`. */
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
  // M18c revision: one level more than are shipped, and six more (it was 4 and 9, when three were).
  const SHIPPED = WORLD_IDS.length;
  const starsWith = (n: number) => 3 * (MAIN_IDS.length + n);
  it.each([
    [SHIPPED + 1, 0],
    [SHIPPED + 1, 1],
    [SHIPPED + 1, SHIPPED],
    [SHIPPED + 6, 0],
    [SHIPPED + 6, 2],
    [SHIPPED + 6, SHIPPED],
  ])('AC-M20-01: %i world levels, the first new one at place %i: every shipped star your own becomes "continue" there', (n, at) => {
    const total = starsWith(n);
    const packs = longer(n, at);
    expect(packs[1].levels.length, 'fixture check').toBe(n);
    expect(packs[1].levels[at].id, 'fixture check').toBe('extra-1');
    expect(startState(progressOf(PROFILES.all39), packs)).toEqual({ kind: 'continue', next: next(packs, 'extra-1'), stars: stars(ALL_STARS, 0, total), master: false });
  });

  it('AC-M20-01: with six more world levels, every one at 3 stars of your own, Master builder again', () => { // M18c revision
    const packs = longer(SHIPPED + 6, 1);
    const total = starsWith(SHIPPED + 6);
    const ids = packs.flatMap((p) => p.levels.map((l) => l.id));
    expect(startState(progressOf(profile(starsFor(ids, [3, 3]))), packs)).toEqual({ kind: 'complete', next: null, stars: stars(total, 0, total), master: true });
  });

  it('AC-M20-01: no total is typed into the code: src/ui has neither a literal 39 nor today’s total', () => { // M18c revision
    const dir = path.join(REPO_ROOT, 'src/ui');
    const files = fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'));
    expect(files, 'fixture check: the new module is among the files read').toContain('start-state.ts');
    for (const f of files) {
      const code = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
      expect(/(?<![\w.#])39(?![\w.%])/.test(code), `src/ui/${f} has a literal 39`).toBe(false);
      if (f === 'start-state.ts') expect(new RegExp(`(?<![\\w.#])${ALL_STARS}(?![\\w.%])`).test(code), `src/ui/${f} has a literal ${ALL_STARS}`).toBe(false); // M18c revision
    }
  });
});
