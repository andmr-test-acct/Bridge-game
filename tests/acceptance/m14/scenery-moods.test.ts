// M14c acceptance, moods as data (AC-M14-17) and the contrast rules worked out from the palette (AC-M14-18).
// Logic only; docs/acceptance/M14-visual-polish.md, "M14c: moods and scenery".
//
// Contract (tests/support/hook-m14c.ts has the full list):
//   src/render/moods.ts   MOODS: Record<MoodId, Mood> (shape in the criteria's Conventions), moodOf(level): { id, source },
//                         bridgeBand(mood): an object of '#rrggbb' strings under skyTop, skyMid, skyBottom, washedFar, washedNear,
//                         farWall, earth, horizonTrees; soilCap(mood); FA_WASH = 0.65.
//   src/render/looks.ts   mix(a, b, t) (linear in sRGB, '#rrggbb'), next to contrastRatio, deltaE2000, INK, STRESS_COLOURS (stress-colours.ts).
//   src/render/scenery.ts sceneryOf(level, camera, opts).props (AC-M14-18's prop rules).
//   LevelSpec gains an optional `mood`; validateLevel says "mood: unknown value 'jungle'" and "mood: must be a string".
// The palette in MOODS is compared with the brief's §2 table, held below as a copy (that copy is the point of AC-M14-17); the derived
// colours (washed layers, gorge wall) are compared with the table's "→ washed" and "Gorge wall" columns within 1 per channel.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadLevel, migrateLevel, validateLevel } from '../../../src/core/level-schema';
import type { LevelSpec } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { analysisColour, SLACK_COLOUR } from '../../../src/render/analysis-colours';
import { Camera } from '../../../src/render/camera';
import { contrastRatio, deltaE2000, INK, mix } from '../../../src/render/looks';
import { bridgeBand, FA_WASH, MOODS, moodOf, soilCap } from '../../../src/render/moods';
import { sceneryOf } from '../../../src/render/scenery';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import type { MoodId } from '../../support/hook-m14c';
import { byId } from '../../support/level-ids';
import { REPO_ROOT } from '../../support/repo';

type WithMood = LevelSpec & { mood?: string };
const rawLevel = (file: string): Record<string, unknown> => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels', file), 'utf8'));
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const near = (a: string, b: string, tol = 1) => channels(a).every((v, i) => Math.abs(v - channels(b)[i]) <= tol);

/** The brief's §2 table for each mood. *Revised 2026-12-16 (M16b, the user decided): river-morning's bed is #bfa579, not #e2b66b, which was only ΔE2000 10.2 to 14.6 from the highlight colours once shaded (AC-M16-10); the brief's row 5 is changed to match.* */
interface Row {
  level: string;
  time: string;
  sky: [string, string, string];
  sun: string | null;
  far: string;
  washedFar: string;
  near: string;
  washedNear: string;
  trees: string;
  earth: string;
  strata: string;
  cap: string;
  wall: string;
  floor: { kind: string; bed: string; depth: number; water: [string, string, string] | null; crossing: 'splash' | 'dust' };
  veg: string[];
}
const TABLE: Record<MoodId, Row> = {
  'meadow-morning': { level: 'first-crossing', time: 'morning', sky: ['#7cc8ef', '#b5e2f6', '#eaf7fd'], sun: '#fff1b0', far: '#a9bde8', washedFar: '#c0d1ef', near: '#9fd39a', washedNear: '#aedaae', trees: '#6fae7f', earth: '#b8743f', strata: '#9a5c30', cap: '#5ccf3f', wall: '#ceaf94', floor: { kind: 'stream', bed: '#cdb68a', depth: 0.5, water: ['#6fd0ee', '#2f93c9', '#d8f6ff'], crossing: 'splash' }, veg: ['#2e9e4f', '#7fd13b', '#7a4a2a'] },
  'meadow-midday': { level: 'wider-gap', time: 'midday', sky: ['#3fb3ee', '#8fd8f7', '#dcf6ff'], sun: '#fff1a8', far: '#9db4e6', washedFar: '#b3cbef', near: '#98d197', washedNear: '#a6d8ac', trees: '#5fa874', earth: '#b86f3f', strata: '#985a30', cap: '#5ccf3f', wall: '#c8ac95', floor: { kind: 'stream', bed: '#d6bd8c', depth: 0.5, water: ['#4cc6ec', '#1f84c0', '#d0f4ff'], crossing: 'splash' }, veg: ['#2e9e4f', '#7fd13b', '#7a4a2a'] },
  'quarry-midday': { level: 'stronger-stuff', time: 'midday', sky: ['#5bb8e8', '#a8dcf2', '#e8f6fb'], sun: '#fff1b0', far: '#b3bfd6', washedFar: '#c6d2e3', near: '#a9c3a2', washedNear: '#b6cdb4', trees: '#6f9c80', earth: '#8a8f99', strata: '#a7acb5', cap: '#6cbf4a', wall: '#b4bdc5', floor: { kind: 'scree', bed: '#b9bcc2', depth: 0.1, water: ['#7fcfe6', '#3f95bf', '#e0f6fc'], crossing: 'dust' }, veg: ['#2f7d4f', '#5aa04a', '#6a4a32'] },
  'farmland-afternoon': { level: 'soft-ground', time: 'afternoon', sky: ['#78bfe8', '#bfe2f2', '#fbeedd'], sun: '#ffe6b0', far: '#c3b9d8', washedFar: '#d7ccda', near: '#b9cf96', washedNear: '#c6d5a4', trees: '#7fa36a', earth: '#9a7350', strata: '#80603f', cap: '#79b84a', wall: '#c6aa8f', floor: { kind: 'ditch', bed: '#5f4a34', depth: 0.3, water: ['#9ab8ae', '#5f7f74', '#e3efe9'], crossing: 'splash' }, veg: ['#3f8f4a', '#8cc24a', '#6a4528'] },
  'river-morning': { level: 'river-crossing', time: 'morning', sky: ['#66b9ee', '#a6dbf5', '#f0f8ec'], sun: '#fff3b8', far: '#93acdf', washedFar: '#b4c7e4', near: '#9ccf97', washedNear: '#add7a8', trees: '#5f9e74', earth: '#b86f3f', strata: '#985a30', cap: '#5ccf3f', wall: '#d1ad8d', floor: { kind: 'river', bed: '#bfa579', depth: 1.6, water: ['#2fc0e8', '#1272b4', '#c8f4ff'], crossing: 'splash' }, veg: ['#2e9e4f', '#7fd13b', '#7a4a2a'] },
  'alpine-afternoon': { level: 'cable-stays', time: 'afternoon', sky: ['#4f9fe0', '#9fcff0', '#f3f0e6'], sun: '#fff0c0', far: '#b4c0dc', washedFar: '#cad1e0', near: '#9dbaa6', washedNear: '#aec5b3', trees: '#5f8a72', earth: '#8b7d76', strata: '#a3968e', cap: '#6cb85a', wall: '#bab1a8', floor: { kind: 'white-water', bed: '#a59a90', depth: 1.6, water: ['#8fdcf2', '#3a9fcf', '#ffffff'], crossing: 'splash' }, veg: ['#2a6e4a', '#4f9a5a', '#5a3e2a'] },
  'marsh-overcast': { level: 'marsh', time: 'overcast', sky: ['#97a5b8', '#c9ccd0', '#e6dfd2'], sun: null, far: '#a9abbd', washedFar: '#bebdc4', near: '#b3a585', washedNear: '#bdb194', trees: '#9a7a5a', earth: '#957a58', strata: '#7d6548', cap: '#a3a04a', wall: '#b9a78f', floor: { kind: 'marsh', bed: '#5f5040', depth: 0.5, water: ['#8f9f8a', '#55655a', '#d4dccb'], crossing: 'splash' }, veg: ['#9c5a3a', '#a8834a', '#5a3a26'] },
  'river-dusk': { level: 'heavy-river', time: 'dusk', sky: ['#6e6aae', '#c07494', '#ffb48a'], sun: '#ffc890', far: '#9a7ea6', washedFar: '#bd919c', near: '#8a8f8a', washedNear: '#a1968a', trees: '#5f6a66', earth: '#9a6a52', strata: '#835844', cap: '#5f9a52', wall: '#c78b6b', floor: { kind: 'river', bed: '#a07a60', depth: 1.6, water: ['#d08aa6', '#4a4a80', '#ffd2b8'], crossing: 'splash' }, veg: ['#2f6a4a', '#4f8a46', '#5a3a2a'] },
  'canyon-midday': { level: 'the-canyon', time: 'midday', sky: ['#4fc0f0', '#bfe9f8', '#fff3d6'], sun: '#fff4c4', far: '#ebbf98', washedFar: '#f2d1ae', near: '#e2a780', washedNear: '#e8b691', trees: '#b88a5a', earth: '#c97a4e', strata: '#b0623c', cap: '#efcf8a', wall: '#e1b08b', floor: { kind: 'canyon', bed: '#f0cf8f', depth: 0, water: null, crossing: 'dust' }, veg: ['#4f9a4a', '#6fb05a'] },
  'canyon-sunset': { level: 'last-crossing', time: 'sunset', sky: ['#6c60a6', '#cc7890', '#ffac90'], sun: '#ffd09a', far: '#b07e8e', washedFar: '#cc8e8f', near: '#b9866e', washedNear: '#c78e75', trees: '#7a5a5a', earth: '#b47a5c', strata: '#9a644a', cap: '#d9b07a', wall: '#d69073', floor: { kind: 'canyon', bed: '#d9a86a', depth: 0, water: null, crossing: 'dust' }, veg: ['#3f6a4a', '#5a8a52'] },
};
const MOOD_IDS = Object.keys(TABLE) as MoodId[];

// ---- AC-M14-17 ----

describe('AC-M14-17: ten moods, one per level, as data', () => {
  it('AC-M14-17: MOODS holds exactly the ten moods; each one has the brief’s time of day, floor kind, water depth and crossing', () => {
    expect(Object.keys(MOODS).sort()).toEqual([...MOOD_IDS].sort());
    for (const id of MOOD_IDS) {
      const m = MOODS[id];
      const row = TABLE[id];
      expect(m.id, id).toBe(id);
      expect(m.timeOfDay, `${id} time of day`).toBe(row.time);
      expect([m.floor.kind, m.floor.depth, m.floor.crossing], `${id} floor kind, depth and crossing`).toEqual([row.floor.kind, row.floor.depth, row.floor.crossing]);
    }
  });

  it('AC-M14-17: every colour is the brief’s §2 table, value for value; the derived colours match the table’s washed and gorge-wall columns', () => {
    for (const id of MOOD_IDS) {
      const m = MOODS[id];
      const r = TABLE[id];
      const lower = (cs: string[]) => cs.map((c) => c.toLowerCase());
      expect(lower([...m.sky]), `${id} sky`).toEqual(r.sky);
      expect(m.sun?.colour.toLowerCase() ?? null, `${id} sun`).toBe(r.sun);
      expect([m.far, m.near, m.horizonTrees, m.earth, m.strata, m.cap].map((c) => c.toLowerCase()), `${id} far, near, trees, earth, strata, cap`).toEqual([r.far, r.near, r.trees, r.earth, r.strata, r.cap]);
      expect(m.floor.bed.toLowerCase(), `${id} bed`).toBe(r.floor.bed);
      expect(m.floor.water ? lower([m.floor.water.surface, m.floor.water.deep, m.floor.water.foam]) : null, `${id} water`).toEqual(r.floor.water);
      expect(lower(m.vegetation.slice(0, r.veg.length)), `${id} leaf, second leaf and trunk`).toEqual(r.veg);
      const band = bridgeBand(m);
      expect(band.skyTop.toLowerCase(), `${id} band sky top`).toBe(r.sky[0]);
      expect(band.skyBottom.toLowerCase(), `${id} band sky bottom`).toBe(r.sky[2]);
      expect(near(band.washedFar, r.washedFar), `${id} washed far ${band.washedFar} vs ${r.washedFar}`).toBe(true);
      expect(near(band.washedNear, r.washedNear), `${id} washed near ${band.washedNear} vs ${r.washedNear}`).toBe(true);
      expect(near(band.farWall, r.wall), `${id} gorge wall ${band.farWall} vs ${r.wall}`).toBe(true);
      expect(near(band.horizonTrees, mix(r.trees, r.sky[2], 0.3)), `${id} horizon trees tinted 30% towards the sky's bottom`).toBe(true);
    }
  });

  it('AC-M14-17: Marsh has no sun and the grey outcrop #8a8580 (and reeds); every other mood has an outcrop of null; the canyons have no water and depth 0; alpine has snowcaps', () => {
    expect(MOODS['marsh-overcast'].sun).toBeNull();
    for (const id of MOOD_IDS) {
      if (id !== 'marsh-overcast') expect(MOODS[id].sun, `${id} has a sun`).not.toBeNull();
      expect(MOODS[id].outcrop?.toLowerCase() ?? null, `${id} outcrop`).toBe(id === 'marsh-overcast' ? '#8a8580' : null);
    }
    expect(MOODS['marsh-overcast'].vegetation.map((c) => c.toLowerCase()), 'reeds are among its extras').toContain('#8a8a3a');
    for (const id of ['canyon-midday', 'canyon-sunset'] as const) expect([MOODS[id].floor.water, MOODS[id].floor.depth], id).toEqual([null, 0]);
    expect(MOODS['alpine-afternoon'].snowcaps?.toLowerCase()).toBe('#f7f4ee');
    for (const id of MOOD_IDS) if (id !== 'alpine-afternoon') expect(MOODS[id].snowcaps, `${id} snowcaps`).toBeNull();
    for (const id of MOOD_IDS) expect(MOODS[id].props.length, `${id} has a list of props`).toBeGreaterThan(0);
  });

  it('AC-M14-17: the soil cap is the cap mixed 35% towards the earth', () => {
    for (const id of MOOD_IDS) expect(near(soilCap(MOODS[id]), mix(MOODS[id].cap, MOODS[id].earth, 0.35)), `${id} soil cap`).toBe(true);
    expect(mix('#000000', '#ffffff', 0.5).toLowerCase(), 'fixture check: mix is a plain linear blend').toMatch(/^#(7f|80){3}$/);
    expect(mix('#102030', '#102030', 0.7).toLowerCase()).toBe('#102030');
  });

  it('AC-M14-17: every bundled level names the mood in the table', () => {
    for (const id of MOOD_IDS) {
      const level = byId(LEVELS, TABLE[id].level) as WithMood;
      expect(level.mood, `${TABLE[id].level}'s mood`).toBe(id);
      expect(moodOf(level), `${TABLE[id].level}`).toEqual({ id, source: 'level' });
    }
    expect(LEVELS.length, 'fixture check: ten levels, ten moods').toBe(MOOD_IDS.length);
  });

  it('AC-M14-17: validation says "mood: unknown value \'jungle\'" and "mood: must be a string"; a level without mood and every real mood are valid', () => {
    const base = rawLevel('l01.json');
    delete base.mood;
    expect(validateLevel(base), 'fixture check: First crossing is valid without a mood').toEqual([]);
    expect(validateLevel({ ...base, mood: 'jungle' })).toContain("mood: unknown value 'jungle'");
    for (const bad of [5, true, null, ['meadow-morning'], { id: 'meadow-morning' }]) {
      expect(validateLevel({ ...base, mood: bad }), `mood ${JSON.stringify(bad)}`).toContain('mood: must be a string');
    }
    for (const id of MOOD_IDS) expect(validateLevel({ ...base, mood: id }), id).toEqual([]);
  });

  it('AC-M14-17: without mood, each bundled level gets its default from its ground (probed); first crossing, wider gap and stronger stuff meadow-morning, soft ground and marsh farmland, rivers river-morning, cable stays alpine, canyons canyon-midday', () => {
    const want: Record<string, MoodId> = {
      'first-crossing': 'meadow-morning',
      'wider-gap': 'meadow-morning',
      'stronger-stuff': 'meadow-morning',
      'soft-ground': 'farmland-afternoon',
      marsh: 'farmland-afternoon',
      'river-crossing': 'river-morning',
      'heavy-river': 'river-morning',
      'cable-stays': 'alpine-afternoon',
      'the-canyon': 'canyon-midday',
      'last-crossing': 'canyon-midday',
    };
    for (const level of LEVELS) {
      const bare = { ...level, mood: undefined } as WithMood;
      expect(want[level.id], `fixture check: ${level.id} is in the table`).toBeDefined();
      expect(moodOf(bare), level.id).toEqual({ id: want[level.id], source: 'default' });
    }
  });

  it('AC-M14-17: the default order is floor 10 m down, soil anchor, pier slot, high rock, else meadow (a made-up level for each rung)', () => {
    const first = byId(LEVELS, 'first-crossing');
    const bare = (l: LevelSpec): WithMood => ({ ...l, mood: undefined }) as WithMood;
    const deep = bare({ ...first, terrain: { banks: first.terrain.banks.map((b) => ({ ...b, polygon: b.polygon.map((v) => (v.y < -5 ? { ...v, y: -10 } : v)) })) } });
    expect(moodOf(deep).id, 'a floor exactly 10 m below the road').toBe('canyon-midday');
    expect(moodOf(bare(first)).id).toBe('meadow-morning');
    expect(moodOf(bare(byId(LEVELS, 'soft-ground'))).id).toBe('farmland-afternoon');
    expect(moodOf(bare(byId(LEVELS, 'river-crossing'))).id).toBe('river-morning');
    expect(moodOf(bare(byId(LEVELS, 'cable-stays'))).id).toBe('alpine-afternoon');
    // A pier slot and high rock together: the pier slot comes first (rung 3 before rung 4).
    const both = bare({ ...byId(LEVELS, 'cable-stays'), pierSlots: byId(LEVELS, 'river-crossing').pierSlots });
    expect(moodOf(both).id).toBe('river-morning');
    // A soil anchor and a pier slot together: the soil anchor comes first.
    const soilAndPier = bare({ ...byId(LEVELS, 'soft-ground'), pierSlots: byId(LEVELS, 'river-crossing').pierSlots });
    expect(moodOf(soilAndPier).id).toBe('farmland-afternoon');
  });

  it('AC-M14-17: a v1 file and a v2 file without mood load and validate with the default mood; migrateLevel writes no mood; a file naming canyon-sunset shows it', () => {
    const v1 = rawLevel('l01.json');
    for (const k of ['road', 'goal', 'stars', 'pack', 'tags', 'calibration', 'difficulty', 'hints', 'why', 'reference', 'mood']) delete v1[k];
    v1.schemaVersion = 1;
    const migrated = migrateLevel(v1) as Record<string, unknown>;
    expect(migrated.schemaVersion, 'fixture check: migrated to v2').toBe(2);
    expect('mood' in migrated, 'migrateLevel adds no mood').toBe(false);
    expect(validateLevel(migrated)).toEqual([]);
    expect(moodOf(loadLevel(v1) as WithMood), 'the v1 file').toEqual({ id: 'meadow-morning', source: 'default' });
    const v2 = rawLevel('l01.json');
    delete v2.mood;
    expect(moodOf(loadLevel(v2) as WithMood), 'the v2 file without mood').toEqual({ id: 'meadow-morning', source: 'default' });
    expect(moodOf(loadLevel({ ...v2, mood: 'canyon-sunset' }) as WithMood), 'a file naming a mood').toEqual({ id: 'canyon-sunset', source: 'level' });
  });
});

// ---- AC-M14-18 ----

const bandColours = (id: MoodId) => Object.values(bridgeBand(MOODS[id])) as string[];

describe('AC-M14-18: every mood passes the contrast rules, worked out from the palette', () => {
  it('AC-M14-18: rule C1: ink against every bridge-band colour of every mood is at least 3.0:1 (the band has sky stops, washed layers, far wall, earth and horizon trees)', () => {
    for (const id of Object.keys(MOODS) as MoodId[]) {
      const band = bridgeBand(MOODS[id]);
      expect(Object.keys(band).sort(), `${id}: the band's colours`).toEqual(['earth', 'farWall', 'horizonTrees', 'skyBottom', 'skyMid', 'skyTop', 'washedFar', 'washedNear']);
      for (const c of Object.values(band) as string[]) expect(contrastRatio(INK, c), `${id}: ink against ${c}`).toBeGreaterThanOrEqual(3.0);
    }
  });

  it('AC-M14-18: rule C3: every stress colour is at least ΔE2000 15 from every bridge-band colour of every mood', () => {
    const stress = Object.values(STRESS_COLOURS);
    expect(stress.length, 'fixture check: three stress colours').toBe(3);
    for (const id of Object.keys(MOODS) as MoodId[]) {
      for (const c of bandColours(id)) for (const s of stress) expect(deltaE2000(s, c), `${id}: ${s} against ${c}`).toBeGreaterThanOrEqual(15);
    }
  });

  it('AC-M14-18: rule C6: at FA_WASH, every Force Analysis colour reads against the ink or against the washed band (at least 3.0:1); FA_WASH is 0.65 and at most 0.70', () => {
    expect(FA_WASH).toBe(0.65);
    expect(FA_WASH).toBeLessThanOrEqual(0.7);
    const colours: string[] = [SLACK_COLOUR];
    for (const state of ['tension', 'compression'] as const) for (let i = 0; i <= 150; i++) colours.push(analysisColour(state, i / 100, 1));
    expect(colours.length, 'fixture check: 303 colours (probed)').toBe(303);
    for (const id of Object.keys(MOODS) as MoodId[]) {
      const washed = bandColours(id).map((c) => mix(c, '#ffffff', FA_WASH));
      for (const c of colours) {
        const best = Math.max(contrastRatio(c, INK), Math.min(...washed.map((w) => contrastRatio(c, w))));
        expect(best, `${id}: ${c}`).toBeGreaterThanOrEqual(3.0);
      }
    }
  });

  it('AC-M14-18: props on every bundled level stand on a bank (reeds on the floor), stay clear of the build area, and a prop with a colour near a reserved colour stands at least 1 m from it', () => {
    const reserved = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR, SLACK_COLOUR, '#ffd54f', '#ffb300', '#111827', '#10b981', '#3b82f6', '#d32f2f', '#2e7d32', '#6a1b9a', '#37474f'];
    for (const state of ['tension', 'compression'] as const) for (let i = 0; i <= 100; i++) reserved.push(analysisColour(state, i / 100, 1));
    let total = 0;
    for (const level of LEVELS) {
      const cam = new Camera({ center: { x: (level.buildArea.minX + level.buildArea.maxX) / 2, y: 0 }, zoom: 30, viewport: { width: 1000, height: 600 } });
      const s = sceneryOf(level, cam, { look: 'build', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false });
      expect(s.props.length, `${level.id} has props`).toBeGreaterThan(0);
      total += s.props.length;
      const a = level.buildArea;
      const banks = level.terrain.banks.map((b) => ({ minX: Math.min(...b.polygon.map((v) => v.x)), maxX: Math.max(...b.polygon.map((v) => v.x)), top: Math.max(...b.polygon.map((v) => v.y)) }));
      for (const p of s.props) {
        const where = `${level.id}: ${p.kind} at x ${p.box.minX.toFixed(2)}`;
        const cx = (p.box.minX + p.box.maxX) / 2;
        if (p.kind === 'reeds') {
          expect(Math.abs(p.box.minY - s.floor.y), `${where} stands on the floor`).toBeLessThanOrEqual(0.05 + s.floor.depth);
        } else {
          expect(banks.some((b) => cx >= b.minX - 1e-9 && cx <= b.maxX + 1e-9 && Math.abs(p.box.minY - b.top) <= 0.05), `${where} stands on a bank's top (bottom ${p.box.minY})`).toBe(true);
        }
        const dx = Math.max(a.minX - p.box.maxX, p.box.minX - a.maxX, 0);
        const dy = Math.max(a.minY - p.box.maxY, p.box.minY - a.maxY, 0);
        expect(Math.hypot(dx, dy), `${where} doesn't overlap the build area`).toBeGreaterThan(0);
        if (p.colours.some((c) => reserved.some((r) => deltaE2000(c, r) < 15))) expect(Math.hypot(dx, dy), `${where} has a colour near a reserved one, so at least 1 m clear`).toBeGreaterThanOrEqual(1 - 1e-6);
      }
    }
    expect(total, 'fixture check: props were checked').toBeGreaterThan(10);
  });
});
