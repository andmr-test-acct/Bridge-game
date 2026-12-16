// Revised 2026-12-16 for M16 (AC-M16-02 revises AC-M14-20's rows for the rivers): River crossing and Heavy river have a riverbed, so the line is 4.4 m and the bed 8.4 m below the road (the lowest bed point), and the depth is the line less the bed; the lowered-floor example uses the frozen River crossing.
// M14c acceptance, terrain and the floor (AC-M14-19, AC-M14-20 apart from the crossings, which are in scenery-crossings.test.ts).
// Logic only; docs/acceptance/M14-visual-polish.md, "M14c: moods and scenery".
//
// Contract (tests/support/hook-m14c.ts has the full list):
//   src/render/scenery.ts  groundOf(level): { ground, soilAnchors }[] (one per bank, file order);
//                          floorOf(level, mood): { y, lineY, depth, kind, crossing, lowered } in metres;
//                          sceneryOf(level, camera, opts): Scenery with banks, farWall, floor, haze.
//   src/render/moods.ts    MOODS, moodOf(level), bridgeBand(mood), soilCap(mood).
//   tools/validate-levels.ts and src/validation/validate.ts: a check { name: 'scenery', status: 'info', code: null, message }
//                          straight after 'schema'; a warning check with code 'floor-lowered' for a lowered floor.
// Fixture: tests/fixtures/levels/m14c-shallow.json (First crossing with a build area reaching 8 m down; the banks end at 6 m).
// Revised 2026-12-08 for AC-M14-20's new floor rule (M14c play-test; the user agreed): the line sits 0.4 m below B (the lowest
// place you can build), never higher than 4.4 m below the road; canyons keep the banks' bottom unless that is less than 0.4 m
// below B; the bed is the line less the mood's depth; lowered means the bed is below the banks' bottom. This also replaces
// the old 'just' case, whose numbers had a sign error (docs/m14c-for-planning.md).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateLevel } from '../../../../src/core/level-schema';
import type { LevelSpec } from '../../../../src/core/level';
import { LEVELS } from '../../../../src/levels';
import { Camera } from '../../../../src/render/camera';
import { bridgeBand, MOODS, moodOf, soilCap } from '../../../../src/render/moods';
import { floorOf, groundOf, sceneryOf } from '../../../../src/render/scenery';
import { validateLevelFully } from '../../../../src/validation/validate';
import { byId } from '../../../support/level-ids';
import { REPO_ROOT } from '../../../support/repo';
import { npmScript } from '../../../support/validation';
import { frozenLevel } from '../../../support/m16-frozen';

const moodFor = (level: LevelSpec) => MOODS[moodOf(level).id];
const scenic = (level: LevelSpec) =>
  sceneryOf(level, new Camera({ center: { x: (level.buildArea.minX + level.buildArea.maxX) / 2, y: 0 }, zoom: 30, viewport: { width: 1000, height: 600 } }), {
    look: 'build',
    clock: 0,
    reducedMotion: false,
    gridSize: 1,
    coarsePointer: false,
  });
const rawLevel = (file: string): Record<string, unknown> => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels', file), 'utf8'));
type Ground = 'rock' | 'soil' | 'high-rock';

// ---- AC-M14-19 ----

describe('AC-M14-19: the banks follow the level', () => {
  const GROUNDS: Record<string, { ground: Ground; soilAnchors: string[] }[]> = {
    // Revised 2026-12-16 (M15): Soft ground has a lower soil anchor on each bank too.
    'soft-ground': [{ ground: 'soil', soilAnchors: ['A1', 'A3'] }, { ground: 'soil', soilAnchors: ['A2', 'A4'] }],
    marsh: [{ ground: 'soil', soilAnchors: ['A1'] }, { ground: 'soil', soilAnchors: ['A2'] }, { ground: 'high-rock', soilAnchors: [] }, { ground: 'high-rock', soilAnchors: [] }],
    'last-crossing': [{ ground: 'soil', soilAnchors: ['A1'] }, { ground: 'soil', soilAnchors: ['A2'] }, { ground: 'high-rock', soilAnchors: [] }, { ground: 'high-rock', soilAnchors: [] }],
    'cable-stays': [{ ground: 'rock', soilAnchors: [] }, { ground: 'rock', soilAnchors: [] }, { ground: 'high-rock', soilAnchors: [] }, { ground: 'high-rock', soilAnchors: [] }],
    'the-canyon': [{ ground: 'rock', soilAnchors: [] }, { ground: 'rock', soilAnchors: [] }, { ground: 'high-rock', soilAnchors: [] }, { ground: 'high-rock', soilAnchors: [] }],
  };

  it('AC-M14-19: groundOf gives each bank rock, soil (with its soil anchors) or high rock, as probed on every bundled level', () => {
    for (const level of LEVELS) {
      const want = GROUNDS[level.id] ?? [{ ground: 'rock', soilAnchors: [] }, { ground: 'rock', soilAnchors: [] }];
      expect(groundOf(level), level.id).toEqual(want);
      expect(groundOf(level).length, `${level.id}: one entry per bank`).toBe(level.terrain.banks.length);
    }
  });

  it('AC-M14-19: high rock is decided before soil: Last crossing’s A1 and A2 touch the rock columns, which stay high rock; a bank with its top level with the road is not high rock', () => {
    const last = byId(LEVELS, 'last-crossing');
    const onColumn = last.anchors.filter((a) => a.type === 'soil').map((a) => ({ id: a.id, on: last.terrain.banks.map((b, i) => ({ i, touches: b.polygon.some((v) => Math.hypot(v.x - a.x, v.y - a.y) < 0.01) })).filter((b) => b.touches).map((b) => b.i + 1) }));
    expect(onColumn, 'fixture check: A1 and A2 each touch a rock bank and a column').toEqual([{ id: 'A1', on: [1, 3] }, { id: 'A2', on: [2, 4] }]);
    expect(groundOf(last).map((g) => g.ground)).toEqual(['soil', 'soil', 'high-rock', 'high-rock']);
    // A bank whose top is exactly at the road's level is not "above" it.
    expect(groundOf(byId(LEVELS, 'first-crossing')).map((g) => g.ground)).toEqual(['rock', 'rock']);
  });

  it('AC-M14-19: the anchors and banks agree: every soil anchor lies on a soil or high-rock bank, and every soil bank has a soil anchor', () => {
    let soilAnchors = 0;
    for (const level of LEVELS) {
      const g = groundOf(level);
      for (const a of level.anchors.filter((q) => q.type === 'soil')) {
        soilAnchors++;
        const banks = level.terrain.banks.map((b, i) => ({ i, on: b.polygon.some((v, k) => {
          const w = b.polygon[(k + 1) % b.polygon.length];
          const dx = w.x - v.x;
          const dy = w.y - v.y;
          const t = Math.max(0, Math.min(1, ((a.x - v.x) * dx + (a.y - v.y) * dy) / (dx * dx + dy * dy)));
          return Math.hypot(a.x - (v.x + t * dx), a.y - (v.y + t * dy)) <= 0.01;
        }) })).filter((b) => b.on);
        expect(banks.length, `${level.id} ${a.id} lies on a bank`).toBeGreaterThan(0);
        expect(banks.some((b) => g[b.i].ground === 'soil' || g[b.i].ground === 'high-rock'), `${level.id} ${a.id}`).toBe(true);
      }
      g.forEach((b, i) => {
        if (b.ground === 'soil') expect(b.soilAnchors.length, `${level.id} bank ${i + 1}`).toBeGreaterThan(0);
      });
    }
    expect(soilAnchors, 'fixture check: soil anchors were checked (Soft ground, Marsh, Last crossing; 8 since M15, 2026-12-16)').toBe(8);
  });

  it('AC-M14-19: the scenery draws each ground: rock with the mood’s earth and cap, soil with the muddy cap, high rock with the outcrop where there is one; every bank outlined in #1e1b2e at 2.5 px', () => {
    for (const level of LEVELS) {
      const mood = moodFor(level);
      const s = scenic(level);
      const g = groundOf(level);
      expect(s.banks.length, `${level.id}: one entry per bank, in file order`).toBe(level.terrain.banks.length);
      expect(new Set(s.banks.map((b) => b.index)).size, `${level.id}: each bank has its own index`).toBe(level.terrain.banks.length);
      s.banks.forEach((b, i) => {
        const w = `${level.id} bank ${i + 1}`;
        expect([b.ground, b.soilAnchors], w).toEqual([g[i].ground, g[i].soilAnchors]);
        expect(b.outline.colour.toLowerCase(), `${w} outline`).toBe('#1e1b2e');
        expect(b.outline.width, `${w} outline width`).toBe(2.5);
        if (b.ground === 'rock') expect([b.fill.toLowerCase(), b.cap.toLowerCase()], w).toEqual([mood.earth.toLowerCase(), mood.cap.toLowerCase()]);
        if (b.ground === 'soil') expect([b.fill.toLowerCase(), b.cap.toLowerCase()], w).toEqual([mood.earth.toLowerCase(), soilCap(mood).toLowerCase()]);
        if (b.ground === 'high-rock') {
          expect(b.fill.toLowerCase(), `${w} fill`).toBe((mood.outcrop ?? mood.earth).toLowerCase());
          expect(b.cap, `${w} has a cap of its own`).toMatch(/^#[0-9a-f]{6}$/i);
        }
      });
    }
    // Marsh is the one mood with an outcrop: its high rock is grey, its soil is not.
    const marsh = scenic(byId(LEVELS, 'marsh')).banks;
    expect(marsh.map((b) => b.fill.toLowerCase())).toEqual(['#957a58', '#957a58', '#8a8580', '#8a8580']);
  });

  it('AC-M14-19: the gorge’s far wall runs from the road’s start to its end, from road level down to the floor, in the washed wall colour', () => {
    for (const level of LEVELS) {
      const s = scenic(level);
      const road = level.road!;
      expect(s.farWall, level.id).not.toBeNull();
      const box = s.farWall!.box;
      expect([box.minX, box.maxX], `${level.id} x`).toEqual([road.start.x, road.end.x]);
      expect(box.maxY, `${level.id} top is road level`).toBeCloseTo(Math.max(road.start.y, road.end.y), 6);
      expect(box.minY, `${level.id} bottom is the floor`).toBeCloseTo(s.floor.y, 6);
      expect(s.farWall!.colour.toLowerCase(), `${level.id} colour`).toBe(bridgeBand(moodFor(level)).farWall.toLowerCase());
    }
  });
});

describe('AC-M14-19: validate-levels prints each bank’s ground', () => {
  it('AC-M14-19: the CLI prints the Soft ground note straight after "✓ schema", word for word', () => {
    const r = npmScript('validate-levels', ['--level', 'soft-ground']);
    const lines = r.stdout.split('\n');
    const i = lines.indexOf('  ✓ schema');
    expect(i, `a "✓ schema" line in:\n${r.stdout}`).toBeGreaterThanOrEqual(0);
    expect(lines[i + 1]).toBe('  · scenery: mood farmland-afternoon; floor 4.7 m below the road (ditch, 0.3 m of water); bank 1: soil (anchors A1, A3); bank 2: soil (anchors A2, A4)'); // revised 2026-12-16 (M15)
    expect(lines.filter((l) => l.startsWith('  · calibrated')).length, 'the calibration note is still last').toBe(1);
  }, 60_000);

  const strip = (raw: Record<string, unknown>) => {
    const r = { ...raw };
    for (const k of ['reference', 'calibration', 'hints', 'why']) delete r[k];
    return r;
  };
  const note = (raw: Record<string, unknown>) => {
    const r = validateLevelFully(raw);
    expect(r.checks[0], 'fixture check: the schema check passes first').toMatchObject({ name: 'schema', status: 'pass' });
    expect(r.checks[1].name, 'the scenery note comes straight after the schema').toBe('scenery');
    return r.checks[1];
  };

  it('AC-M14-19: the note is an info check with code null: Last crossing (soil banks and high rock), several soil anchors on one bank, and a level without mood', () => {
    expect(note(strip({ ...rawLevel('last-crossing.json'), mood: 'canyon-sunset' }))).toEqual({
      name: 'scenery',
      status: 'info',
      code: null,
      message: 'scenery: mood canyon-sunset; floor 14 m below the road (canyon, no water); bank 1: soil (anchor A1); bank 2: soil (anchor A2); bank 3: high rock; bank 4: high rock',
    });
    const soft = rawLevel('l02.json') as { anchors: Record<string, unknown>[] };
    // Revised 2026-12-16 (M15): Soft ground itself now has two soil anchors on each bank, so it is the crowded case.
    const crowded = strip({ ...soft, mood: 'farmland-afternoon' });
    expect(validateLevel(crowded), 'fixture check: Soft ground with two soil anchors on each bank is valid').toEqual([]);
    expect(note(crowded).message).toContain('bank 1: soil (anchors A1, A3); bank 2: soil (anchors A2, A4)');
    const bare = strip(rawLevel('l01.json'));
    delete bare.mood;
    expect(note(bare).message).toContain('mood meadow-morning (default)');
  }, 60_000);
});

// ---- AC-M14-20 (the floor) ----

describe('AC-M14-20: a floor to every gap', () => {
  const LINES: Record<string, [number, number]> = {
    'first-crossing': [-4.9, -4.4],
    'wider-gap': [-4.9, -4.4],
    'stronger-stuff': [-4.5, -4.4],
    'soft-ground': [-4.7, -4.4],
    'river-crossing': [-8.4, -4.4],
    'cable-stays': [-6, -4.4],
    'heavy-river': [-8.4, -4.4],
    marsh: [-4.9, -4.4],
    'the-canyon': [-14, -14],
    'last-crossing': [-14, -14],
  };

  it('AC-M14-20: floorOf puts the line 4.4 m below the road on levels 1 to 8 (0.4 m below where you can build, never higher) and the canyons’ at the banks’ bottom; the bed is the line less the depth; none is lowered', () => {
    for (const level of LEVELS) {
      const mood = moodFor(level);
      const f = floorOf(level, mood);
      const [y, lineY] = LINES[level.id];
      expect(f.y, `${level.id} floor`).toBeCloseTo(y, 9);
      expect(f.lineY, `${level.id} line`).toBeCloseTo(lineY, 9);
      const hasBed = !!(level as { riverbed?: unknown }).riverbed;
      expect([f.depth, f.kind, f.crossing, f.lowered], level.id).toEqual([hasBed ? lineY - y : mood.floor.depth, mood.floor.kind, mood.floor.crossing, false]);
      // The line is at least 0.4 m below everything you can build on.
      const lowest = Math.min(level.buildArea.minY, ...level.anchors.map((a) => a.y), ...(level.pierSlots ?? []).map((p) => p.y));
      expect(f.lineY, `${level.id}: below where you can build`).toBeLessThanOrEqual(lowest - 0.4 + 1e-9);
    }
  });

  it('AC-M14-20: a build area reaching low lowers the floor so the line is 0.4 m below it; a bed exactly at the banks’ bottom is not lowered; a level with no banks gets the same rule', () => {
    const level = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m14c-shallow.json'), 'utf8')) as LevelSpec & { mood: string };
    expect(validateLevel(level), 'fixture check: the shallow level is valid').toEqual([]);
    expect(Math.min(...level.terrain.banks.flatMap((b) => b.polygon.map((v) => v.y))), 'fixture check: the banks end at 6 m').toBe(-6);
    expect(level.buildArea.minY, 'fixture check: the build area reaches 8 m down').toBe(-8);
    const mood = MOODS['meadow-morning'];
    const f = floorOf(level, mood);
    expect(f.lowered).toBe(true);
    expect(f.y).toBeCloseTo(-8 - 0.4 - 0.5, 9);
    expect(f.lineY).toBeCloseTo(-8.4, 9);

    const first = byId(LEVELS, 'first-crossing');
    const edge = floorOf({ ...first, buildArea: { ...first.buildArea, minY: -5.1 } }, mood);
    expect(edge.lowered, 'build area 5.1 m down: the bed exactly at the banks’ bottom').toBe(false);
    expect(edge.y).toBeCloseTo(-6, 9);
    expect(edge.lineY).toBeCloseTo(-5.5, 9);
    const just = floorOf({ ...first, buildArea: { ...first.buildArea, minY: -5.2 } }, mood);
    expect(just.lowered, 'build area 5.2 m down: the bed 0.1 m below the banks’ bottom').toBe(true);
    expect(just.y).toBeCloseTo(-5.2 - 0.4 - 0.5, 9);

    const none = floorOf({ ...first, terrain: { banks: [] } }, mood);
    expect([none.lowered, none.lineY], 'no banks: the same rule (4.4 m below the road), never lowered').toEqual([false, expect.closeTo(-4.4, 9)]);
    expect(none.y).toBeCloseTo(-4.4 - 0.5, 9);

    const pier = frozenLevel('river-crossing');
    const deepSlot = floorOf({ ...pier, pierSlots: pier.pierSlots!.map((p) => ({ ...p, y: -5.5 })) }, MOODS['river-morning']);
    expect(deepSlot.lowered, 'a pier slot whose top is 5.5 m down puts B at -5.5').toBe(true);
    expect(deepSlot.y).toBeCloseTo(-5.5 - 0.4 - 1.6, 9);

    const canyon = byId(LEVELS, 'the-canyon');
    const deepCanyon = floorOf({ ...canyon, buildArea: { ...canyon.buildArea, minY: -13.8 } }, MOODS['canyon-midday']);
    expect(deepCanyon.lowered, 'a canyon whose build area reaches 13.8 m down: lowered 0.4 m below it').toBe(true);
    expect(deepCanyon.lineY).toBeCloseTo(-14.2, 9);
  });

  it('AC-M14-20: validate-levels warns floor-lowered, word for word, for the shallow level, and not for a bundled level', () => {
    const shallow = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m14c-shallow.json'), 'utf8')) as Record<string, unknown>;
    const r = validateLevelFully(shallow);
    const warn = r.checks.find((c) => c.code === 'floor-lowered');
    expect(warn, `a floor-lowered warning in ${JSON.stringify(r.checks.map((c) => c.name))}`).toBeDefined();
    expect(warn!.status).toBe('warn');
    expect(warn!.message).toBe("floor-lowered: the floor is drawn 8.9 m below the road, not at the banks' bottom (6 m), so the water stays below where you can build");
    const fine = validateLevelFully({ ...rawLevel('l01.json'), mood: 'meadow-morning' });
    expect(fine.checks.map((c) => c.code), 'First crossing has no such warning').not.toContain('floor-lowered');
    expect(fine.checks.some((c) => c.name === 'scenery'), 'fixture check: the note is there').toBe(true);
  }, 60_000);

  it('AC-M14-20: the scenery reports the floor and its clip, and a depth haze only on the canyons', () => {
    for (const level of LEVELS) {
      const s = scenic(level);
      const f = floorOf(level, moodFor(level));
      const mood = moodFor(level);
      expect([s.floor.y, s.floor.lineY, s.floor.depth, s.floor.kind, s.floor.crossing, s.floor.lowered], level.id).toEqual([f.y, f.lineY, f.depth, f.kind, f.crossing, f.lowered]);
      expect(s.floor.bed.toLowerCase(), `${level.id} bed`).toBe(mood.floor.bed.toLowerCase());
      expect(s.floor.water, `${level.id} water`).toEqual(mood.floor.water);
      // clipY is the line's screen y.
      const cam = new Camera({ center: { x: (level.buildArea.minX + level.buildArea.maxX) / 2, y: 0 }, zoom: 30, viewport: { width: 1000, height: 600 } });
      expect(s.floor.clipY, `${level.id} clipY`).toBeCloseTo(cam.worldToScreen({ x: 0, y: f.lineY }).y, 6);
      const canyon = mood.floor.kind === 'canyon';
      expect(s.haze === null, `${level.id}: haze only on the canyons`).toBe(!canyon);
      if (canyon) {
        expect([s.haze!.top, s.haze!.bottom, s.haze!.alpha], `${level.id} haze: clear 1 m below the build area, 80% at the floor`).toEqual([level.buildArea.minY - 1, f.y, 0.8]);
        expect(s.haze!.colour.toLowerCase()).toBe(mood.sky[2].toLowerCase());
      }
    }
  });
});
