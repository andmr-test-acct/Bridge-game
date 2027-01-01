// M18b3 acceptance: four pier slots on the Stone viaduct; one pier still fails (AC-M18-52). Logic only (plus `lessons` run as a command).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-52, revising AC-M18-19; the M18b1 tests it changes are the copies in
// tests/m18-updates/acceptance/m18/stone-viaduct-level.test.ts and stone-viaduct-touch.spec.ts):
//   src/levels/world/stone-viaduct.json: pierSlots P1 (8, -1.5), P2 (16, -1.5), P3 (6, -1.5), P4 (18, -1.5), $1,700 each (0.6 m of water);
//   budget $13,200, stars $11,420 / $9,630 (calibrate(9177, 4): unchanged); hint 1 "Buy two piers, and build three short arches. Which
//   two is up to you."; reference ($10,650) and wrong attempt ($9,179, deck-overload) unchanged; stored restricted results for
//   `pier-without` and `one-pier` find no design (bestCost null, design null, seed 1, steps 300).
//   tests/fixtures/known-designs/stone-viaduct.json (the build moves tests/fixtures/m18/known-designs-stone-viaduct-b3.json there,
//   replacing M18b1's one-design file) has $9,177 (P1 P2), $9,802 (P1 P4: 8 m and 18 m), $9,802 (P3 P4: 6 m and 18 m) and $9,728 (P2 P3: 16 m
//   and 6 m); each wins and passes the margin on the level.
// Fixture checks run the same designs on the checked draft (tests/fixtures/m18/stone-viaduct-draft-b3.json), so the numbers are tested
// before the level ships. The optimiser's runs (about 10 minutes) are not run here: they belong to calibrate-check.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { MATERIALS } from '../../../src/core/materials';
import { diagnose } from '../../../src/learning/diagnosis';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { calibrate } from '../../../src/validation/calibrate';
import { knownDesignCost, lessonsFor } from '../../../src/validation/lessons';
import { playOut } from '../../support/diagnosis';
import { REPO_ROOT } from '../../support/repo';
import { worldPackScript } from '../../support/shared-tool';
import { costOf, worldPack } from './support/m18-stone';
import { shippedViaductRaw, stoneViaduct, viaductWrong, viaductReference } from './support/m18-viaduct';
import { designOn, draftB3, EXPECTED_KNOWN, KNOWN_FINAL, knownB3, onePierFails, type KnownB3 } from './support/m18b3-viaduct';

type Cal = { bestCost: number; restricted?: Record<string, { bestCost: number | null; design: unknown; seed: number; steps: number }> };
const SLOTS = [['P1', 8], ['P2', 16], ['P3', 6], ['P4', 18]] as const;
const slotRows = (l: LevelSpec) => (l.pierSlots ?? []).map((p) => [p.id, p.x, p.y, p.cost, p.water]);
const WANT_SLOTS = SLOTS.map(([id, x]) => [id, x, -1.5, 1700, 0.6]);
const win = (l: LevelSpec, d: ReturnType<typeof designOn>) => createSimulation(l, d).runUntilDone(70).outcome === 'win';
/** Members longer than their material allows (the editor's rule: 'Max length 2.0 m for Stone/Road'). */
function overLength(l: LevelSpec, d: ReturnType<typeof designOn>): string[] {
  const pos = new Map<string, { x: number; y: number }>([...l.anchors, ...(l.pierSlots ?? [])].map((a) => [a.id, a] as [string, { x: number; y: number }]));
  for (const j of d.joints) pos.set(j.id, j);
  return d.members.filter((m) => Math.hypot(pos.get(m.a)!.x - pos.get(m.b)!.x, pos.get(m.a)!.y - pos.get(m.b)!.y) > MATERIALS[m.material].maxLength + 1e-9).map((m) => m.id);
}
const NEW_HINT = 'Buy two piers, and build three short arches. Which two is up to you.';
// Revised 2026-12-23 (the user: plain-English hints, AC-M18-55). The shipped level names the two piers; the M18b3 draft keeps the old words. // M18b2 revision
const PLAIN_HINT = 'Buy two piers, one on each side of the middle, and build three short arches.'; // M18b2 revision

/** One stored design for a pier set that wins and passes the margin, at no more than the cheapest legal cost found. */
function checkKnown(l: LevelSpec, known: KnownB3[]) {
  expect(known.length, 'one design for each of the four pier sets').toBeGreaterThanOrEqual(4);
  for (const e of EXPECTED_KNOWN) {
    const mine = known.filter((k) => [...(designOn(l, k.design).piers ?? [])].sort().join() === e.piers.join());
    expect(mine.length, `a known design buying ${e.piers.join(' and ')} (${e.label})`).toBeGreaterThanOrEqual(1);
    for (const k of mine) {
      expect(Object.keys(k).sort(), e.label).toEqual(['by', 'cost', 'design', 'found', 'name']);
      const d = designOn(l, k.design);
      expect(overLength(l, d), `${e.label}: members over their maximum length`).toEqual([]);
      expect(costOf(l, d), `${e.label}: the stored cost is the real cost`).toBe(k.cost);
      expect(win(l, d), `${e.label} wins`).toBe(true);
      expect(knownDesignCost(l, 'level', d), `${e.label} passes the margin`).toBe(k.cost);
    }
    const best = Math.min(...mine.map((k) => k.cost));
    expect(best, `${e.label}: at most the legal $${e.ceiling}`).toBeLessThanOrEqual(e.ceiling);
  }
}

describe('AC-M18-52: the checked draft (a fixture check for the numbers)', () => {
  it('AC-M18-52: fixture check: the draft has four slots P1 (8), P2 (16), P3 (6), P4 (18) at y −1.5, $1,700 each in 0.6 m of water, and the old calibration', () => {
    const l = draftB3();
    expect(slotRows(l)).toEqual(WANT_SLOTS);
    expect([l.budget, l.stars!.two, l.stars!.three]).toEqual([13200, 11420, 9630]);
    expect(calibrate(9177, 4)).toEqual({ budget: 13200, stars: { two: 11420, three: 9630 } });
    expect(l.hints!.text[0]).toContain(NEW_HINT);
  });

  it('AC-M18-52: fixture check: the reference is still $10,650 on both old slots, and the wrong attempt is still $9,179 and deck-overload', () => {
    const l = draftB3();
    expect(costOf(l, designOn(l, l.reference))).toBe(10650);
    expect(designOn(l, l.reference).piers).toEqual(['P1', 'P2']);
    const w = designOn(l, (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels-wrong/stone-viaduct.json'), 'utf8')) as { design: unknown }).design);
    expect(costOf(l, w)).toBe(9179);
    const { result, vehicles } = playOut(l, w);
    expect(result.outcome).toBe('lose');
    expect(diagnose({ level: l, design: w, result, vehicles }).rule).toBe('deck-overload');
  });

  it('AC-M18-52: fixture check: known designs for 8+16 ($9,177), 8+18 (at most $9,802), 6+18 (at most $9,802) and 6+16 (at most $9,728), all legal win and pass the margin on the draft', () => {
    checkKnown(draftB3(), knownB3());
  });

  it('AC-M18-52: fixture check: the one-pier near misses (a pier at 16 m, and each of the other slots) lose on the draft', () => {
    const l = draftB3();
    const list = onePierFails();
    expect(new Set(list.flatMap((q) => q.piers)).size, 'a design for each of the four slots').toBe(4);
    for (const q of list) {
      const d = designOn(l, q.design);
      expect([...(d.piers ?? [])], q.name).toEqual(q.piers);
      expect(q.piers.length, q.name).toBe(1);
      expect(createSimulation(l, d).runUntilDone(70).outcome, `${q.name} loses`).toBe('lose');
    }
  });
});

describe('AC-M18-52: the shipped Stone viaduct', () => {
  it('AC-M18-52: pierSlots are P1 (8, −1.5) and P2 (16, −1.5) (unchanged ids and places), plus P3 (6, −1.5) and P4 (18, −1.5), $1,700 each', () => {
    const l = stoneViaduct();
    expect(slotRows(l)).toEqual(WANT_SLOTS);
    const raw = shippedViaductRaw() as { pierSlots: { id: string; x: number }[] };
    expect(raw.pierSlots.map((p) => [p.id, p.x]).slice(0, 2), 'the old two keep their ids and places').toEqual([['P1', 8], ['P2', 16]]);
  });

  it('AC-M18-52: calibration is unchanged: budget $13,200, ★★ $11,420, ★★★ $9,630, and the stored best is $9,177', () => {
    const l = stoneViaduct();
    expect([l.budget, l.stars!.two, l.stars!.three]).toEqual([13200, 11420, 9630]);
    expect((shippedViaductRaw() as { calibration: Cal }).calibration.bestCost).toBe(9177);
  });

  it('AC-M18-52: the reference still costs $10,650 and the wrong attempt $9,179 (unchanged)', () => {
    const l = stoneViaduct();
    expect(costOf(l, viaductReference(l))).toBe(10650);
    expect(costOf(l, viaductWrong(l))).toBe(9179);
  });

  it('AC-M18-52: hint 1 is "Buy two piers, one on each side of the middle, and build three short arches."', () => { // M18b2 revision
    expect(stoneViaduct().hints!.text[0]).toContain(PLAIN_HINT); // M18b2 revision
  });

  it('AC-M18-52: the known designs are at tests/fixtures/known-designs/stone-viaduct.json: one for each of the four pier sets (8+16, 8+18, 6+18, 6+16), at no more than $9,177, $9,802, $9,802 and $9,728; each wins and passes the margin on the shipped level', () => {
    expect(fs.existsSync(path.join(REPO_ROOT, KNOWN_FINAL)), 'the file is at its final path').toBe(true);
    checkKnown(stoneViaduct(), knownB3(KNOWN_FINAL));
  });

  it('AC-M18-52: no single pier wins: the near misses at P1, P2, P3 and P4 lose on the shipped level, and the stored `one-pier` and `pier-without` runs found no design (300 steps, seed 1)', () => {
    const l = stoneViaduct();
    for (const q of onePierFails()) expect(createSimulation(l, designOn(l, q.design)).runUntilDone(70).outcome, q.name).toBe('lose');
    const cal = (shippedViaductRaw() as { calibration: Cal }).calibration;
    for (const run of ['pier-without', 'one-pier']) {
      const r = cal.restricted?.[run];
      expect(r, `${run} is stored`).toBeDefined();
      expect([r!.bestCost, r!.design, r!.seed, r!.steps], run).toEqual([null, null, 1, 300]);
    }
  });

  it('AC-M18-52: the lesson rows are as AC-M18-19, and `lessons --pack world` prints both as "passes"', { timeout: 120_000 }, () => {
    expect(worldPack().levels.map((q) => q.id)).toContain('stone-viaduct');
    expect(lessonsFor('stone-viaduct').map((r) => r.lesson)).toEqual(['Short arches need piers', 'One pier is not enough']);
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('lessons', 100_000);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toMatch(/Short arches need piers.*passes\s*$/m);
    expect(r.stdout).toMatch(/One pier is not enough.*passes\s*$/m);
  });
});
