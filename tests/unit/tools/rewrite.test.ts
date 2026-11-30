import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { rewriteLevelFile } from '../../../tools/lib/rewrite';
import { UsageError, idOf, loadEntries } from '../../../tools/lib/levels';
import { tempDir, topLevelBlocks, writeLevels, rawFixture } from '../../support/validation';

const text = () => `${JSON.stringify(rawFixture('fx-medium'), null, 2)}\n`;
const set = { budget: 2750, stars: { two: 2330, three: 1910 }, calibration: { bestCost: 1821, design: { schemaVersion: 1, joints: [], members: [] }, seed: 1, steps: 30, optimiser: 1 } };

describe('rewriteLevelFile', () => {
  it('sets the budget and stars, adds the calibration after the stars, and leaves every other block as it was', () => {
    const before = text();
    const after = rewriteLevelFile(before, set);
    const parsed = JSON.parse(after) as Record<string, unknown>;
    expect([parsed.budget, parsed.stars, parsed.calibration]).toEqual([set.budget, set.stars, set.calibration]);
    const keys = topLevelBlocks(after).map((b) => b.key);
    expect(keys.indexOf('calibration')).toBe(keys.indexOf('stars') + 1);
    const other = (t: string) => topLevelBlocks(t).filter((b) => !['budget', 'stars', 'calibration'].includes(b.key));
    expect(other(after)).toEqual(other(before));
    expect(after.endsWith('\n')).toBe(true);
  });

  it('writing twice replaces the calibration in place', () => {
    const once = rewriteLevelFile(text(), set);
    const twice = rewriteLevelFile(once, { ...set, budget: 3000, calibration: { ...set.calibration, bestCost: 2000 } });
    expect(topLevelBlocks(twice).filter((b) => b.key === 'calibration')).toHaveLength(1);
    expect((JSON.parse(twice) as { calibration: { bestCost: number }; budget: number }).calibration.bestCost).toBe(2000);
    expect(topLevelBlocks(twice).map((b) => b.key)).toEqual(topLevelBlocks(once).map((b) => b.key));
  });

  it('a calibration or stars block that is last still gets its commas right', () => {
    const raw = rawFixture('fx-medium') as Record<string, unknown>;
    const stars = raw.stars;
    delete raw.stars;
    raw.stars = stars; // now the last key
    const out = rewriteLevelFile(`${JSON.stringify(raw, null, 2)}\n`, set);
    expect((JSON.parse(out) as { stars: unknown }).stars).toEqual(set.stars);
  });

  it('refuses a file that is not in the 2-space layout, or has no budget or stars to set', () => {
    expect(() => rewriteLevelFile('{"a":1}\n', set)).toThrow('2-space layout');
    expect(() => rewriteLevelFile('not json\n', set)).toThrow();
    const noBudget = JSON.stringify({ stars: { two: 1, three: 1 } }, null, 2);
    expect(() => rewriteLevelFile(noBudget, set)).toThrow('no budget');
    const noStars = JSON.stringify({ budget: 1 }, null, 2);
    expect(() => rewriteLevelFile(noStars, set)).toThrow('no stars');
  });
});

describe('loadEntries', () => {
  it('the bundled levels, in play order, with the files they came from', () => {
    const entries = loadEntries({});
    expect(entries.map((e) => idOf(e.raw))).toEqual(['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'marsh', 'heavy-river', 'the-canyon', 'last-crossing']);
    expect(entries.every((e) => e.file?.endsWith('.json') && e.text)).toBe(true);
    expect(entries.map((e) => e.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('a folder: its *.json files by name; a file that is not JSON is carried with its problem', () => {
    const dir = writeLevels(tempDir(), { 'b.json': rawFixture('fx-medium'), 'a.json': '{ nope', 'c.txt': 'ignored' });
    const entries = loadEntries({ dir });
    expect(entries.map((e) => path.basename(e.file!))).toEqual(['a.json', 'b.json']);
    expect(entries[0].problem).toMatch(/^not valid JSON/);
    expect(entries[1].problem).toBeNull();
  });

  it('--level picks one by id; nothing found, or an unreadable folder, is a usage error', () => {
    expect(loadEntries({ level: 'soft-ground' }).map((e) => e.index)).toEqual([4]);
    expect(() => loadEntries({ level: 'nope' })).toThrow(UsageError);
    expect(() => loadEntries({ dir: tempDir() })).toThrow('no levels found');
    expect(() => loadEntries({ dir: '/no/such/folder' })).toThrow(UsageError);
    expect(() => loadEntries({ dir: tempDir(), level: 'x' })).toThrow('no level with the id "x"');
  });

  it('idOf reads an id from anything', () => {
    expect(idOf({ id: 'a' })).toBe('a');
    expect([idOf(null), idOf([]), idOf({ id: 3 })]).toEqual([null, null, null]);
    expect(fs.existsSync(loadEntries({})[0].file!)).toBe(true);
  });
});
