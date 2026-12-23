// M20c2 acceptance: Morning, then Golden Hour, the logic (AC-M20-08).
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"):
//   src/ui/start-state.ts (no DOM, no browser globals):
//     selectorLight(progress: Progress, packs = PACKS): 'morning' | 'golden'   golden when every level of the pack 'main' has a star.
//   src/ui holds no literal "10/10": the heading's count comes from the main pack.
//   The level-picture tests' copied levels (support/selector-levels.ts) are checked here with validateLevel.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { ALL_LEVELS, PACKS, type PackDef } from '../../../src/levels/packs';
import { Progress } from '../../../src/storage/progress';
import { selectorLight } from '../../../src/ui/start-state';
import { MAIN_IDS, profile, PROFILES, starsFor, WORLD_IDS, type SavedProfile } from '../../support/hook-m20';
import { savedProgress } from '../../support/m18-packs';
import { REPO_ROOT } from '../../support/repo';
import { pictureLevels } from './support/selector-levels';

function progressOf(saved: unknown) {
  let text = JSON.stringify(saved);
  const writes: string[] = [];
  const storage = {
    getItem: () => text,
    setItem: (_k: string, v: string) => {
      writes.push(v);
      text = v;
    },
    removeItem: () => {},
  };
  const progress = new Progress(storage, ALL_LEVELS.map((l) => l.id));
  expect(progress.available, 'fixture check: the save loads').toBe(true);
  return { progress, writes, atStart: writes.length };
}
const light = (p: SavedProfile | object, packs?: readonly PackDef[]) => selectorLight(progressOf(p).progress, packs);

describe('AC-M20-08: selectorLight', () => {
  it('AC-M20-08: morning until every main level has a star: none, 7, 8 and 9 passed', () => {
    expect(light(PROFILES.fresh)).toBe('morning');
    expect(light(PROFILES.main7)).toBe('morning');
    expect(light(PROFILES.main8)).toBe('morning');
    expect(light(PROFILES.main9)).toBe('morning');
    expect(light(profile(starsFor(MAIN_IDS.slice(1), [1, 1]))), 'nine passed, the first one missing').toBe('morning');
  });

  it('AC-M20-08: golden at all ten, with help too, and for a save from before M18', () => {
    expect(light(PROFILES.main10)).toBe('golden');
    expect(light(PROFILES.main10Helped), 'two of the ten only ever passed with help').toBe('golden');
    expect(light(savedProgress('m18-before-m18-all-ten'))).toBe('golden');
  });

  it("AC-M20-08: it doesn't look at world levels", () => {
    expect(light(profile(starsFor([...MAIN_IDS.slice(0, 9), ...WORLD_IDS], [3, 3])))).toBe('morning');
    expect(light(PROFILES.main10), 'no world level passed').toBe('golden');
    expect(light(PROFILES.all39)).toBe('golden');
  });

  it('AC-M20-08: it follows the main pack it is given, and only reads the save', () => {
    const [main, ...rest] = PACKS;
    const short = [{ ...main, levels: main.levels.slice(0, 3), raw: main.raw.slice(0, 3) }, ...rest];
    expect(light(profile(starsFor(MAIN_IDS.slice(0, 3), [1, 1])), short)).toBe('golden');
    expect(light(profile(starsFor(MAIN_IDS.slice(0, 2), [1, 1])), short)).toBe('morning');
    const { progress, writes, atStart } = progressOf(PROFILES.main10);
    selectorLight(progress);
    expect(writes.length).toBe(atStart);
  });

  it('AC-M20-08: "10/10" is counted, not typed: src/ui has no such literal', () => {
    const dir = path.join(REPO_ROOT, 'src/ui');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts'));
    expect(files, 'fixture check').toContain('start-state.ts');
    for (const f of files) expect(fs.readFileSync(path.join(dir, f), 'utf8').includes('10/10'), f).toBe(false);
  });

  it("AC-M20-13: fixture check: the pictures' copied levels are valid, two share a mood with gaps of 8 and 12 m", () => {
    const levels = pictureLevels() as unknown as { id: string; mood: string; road: { start: { x: number }; end: { x: number } } }[];
    for (const l of levels) expect(validateLevel(migrateLevel(l)), l.id).toEqual([]);
    expect(levels.map((l) => [l.mood, l.road.end.x - l.road.start.x])).toEqual([
      ['meadow-morning', 8],
      ['meadow-morning', 12],
      ['canyon-sunset', 8],
    ]);
  });
});
