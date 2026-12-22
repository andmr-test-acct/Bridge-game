// M19b2 acceptance: the guide's steps follow the bridge you have (AC-M19-17).
//
// Contract for the build:
//   module src/learning/guide.ts, DOM-free:
//     export type GuideStepId = 'road' | 'test' | 'triangles' | 'tops' | 'forces' | 'retest' | 'done';
//     export function guideStep(
//       design: Design,                              // src/core/design; the level is First crossing, the only guided one
//       lastResult: LastResult | null,               // the last test on this visit, else null
//       inspected: boolean,                          // a piece inspected in Force Analysis on this visit
//       pointer?: 'mouse' | 'touch',                 // the last pointer used; default 'mouse' (AC-M19-18's Click/Tap)
//     ): { id: GuideStepId; number: number | null; text: string };
//     export type LastResult = { passed: boolean; design: Design };   // `design` is the bridge that was tested
//   `text` is plain text: the criterion's bold is styling. `number` is the n of "Step n of 6": road 1, test 2, triangles 3,
//   tops 4, forces 5, retest 6 (also for "Close!", which is id 'retest'). `done` has no number (null).
// Assumptions: the "past its limit" text replaces "Now press Test again." rather than following it. "Close!" means the bridge in
// front of you is stable and is the one that just failed (inspected or not): a failed bare road mustn't turn the finished bridge's
// step into "Close!", and changing the bridge moves on. So lastResult carries the tested design.
//
// The designs are in tests/fixtures/m19/, probed (npm run probe -- first-crossing --design …): see road-cards.test.ts for the
// M19b1 ones. other-shape.json (probed 2026-12-22): $1,690, stable, wins, worst 32%; three road pieces have no triangle.
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { guideStep } from '../../../src/learning/guide';
import { LEVELS } from '../../../src/levels';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { loadFixture } from '../../support/game';
import { byId } from '../../support/level-ids';
import { CLOSE, DONE, forces, OVER_LIMIT, RETEST, ROAD, TEST, TOPS, triangles } from './support/guide-texts';

const level = byId(LEVELS, 'first-crossing');
const design = (name: string): Design => parseDesign(JSON.stringify(loadFixture(`m19/${name}.json`)), { anchorIds: level.anchors.map((a) => a.id) });
const keep = (d: Design, ids: string[]): Design => {
  const members = d.members.filter((m) => ids.includes(m.id));
  const used = new Set(members.flatMap((m) => [m.a, m.b]));
  return { ...d, members, joints: d.joints.filter((j) => used.has(j.id)) };
};
const without = (d: Design, ids: string[]): Design => keep(d, d.members.map((m) => m.id).filter((id) => !ids.includes(id)));
/** The reference with its tops below the road: the same triangles, upside down. */
const below = (): Design => {
  const d = design('joined-1.5m');
  return { ...d, joints: d.joints.map((j) => (j.id.startsWith('T') ? { ...j, y: -1.5 } : j)) };
};

const EMPTY: Design = { schemaVersion: 1, joints: [], members: [] };
const ROAD_ONLY = design('road-only');
const ONE = design('one-triangle');
const LOOSE = design('loose-tops');
const HALF = design('joined-half-metre');
const ONE_M = design('joined-1m');
const REF = design('joined-1.5m');
const failed = (d: Design) => ({ passed: false, design: d });
const PASSED = { passed: true, design: REF };

const step = (d: Design, last: { passed: boolean; design: Design } | null = null, inspected = false, pointer?: 'mouse' | 'touch') => guideStep(d, last, inspected, pointer);
const expectStep = (got: ReturnType<typeof guideStep>, id: string, number: number, text: string) => expect(got).toMatchObject({ id, number, text });

const worst = (d: Design) => {
  const a = analyseDesign(level, d, { loadCase: 'envelope' });
  return { stable: a.stable, percent: a.stable ? Math.max(...Object.values(a.members).map((m) => m.utilisation)) * 100 : null };
};

describe('AC-M19-17: fixture checks', () => {
  it('AC-M19-17: fixture check: which designs are stable, and only the 0.5 m one has a piece over 100%', () => {
    for (const d of [ROAD_ONLY, ONE, LOOSE]) expect(worst(d).stable).toBe(false);
    for (const d of [ONE_M, REF, below(), design('other-shape')]) {
      const w = worst(d);
      expect(w.stable).toBe(true);
      expect(w.percent).toBeLessThan(100);
    }
    expect(worst(HALF).stable).toBe(true);
    expect(worst(HALF).percent).toBeGreaterThan(100);
  });
});

describe('AC-M19-17: the step follows the bridge', () => {
  it('AC-M19-17: "road" while the road isn’t complete, whatever else is true', () => {
    for (const d of [EMPTY, keep(ROAD_ONLY, ['M1']), without(ROAD_ONLY, ['M2']), without(ROAD_ONLY, ['M4']), without(REF, ['M3'])]) {
      expectStep(step(d), 'road', 1, ROAD);
      expectStep(step(d, failed(ROAD_ONLY), true), 'road', 1, ROAD);
    }
  });

  it('AC-M19-17: "test" for a complete road with no wood and no test on this visit (so also after a reload)', () => {
    expectStep(step(ROAD_ONLY), 'test', 2, TEST);
  });

  it('AC-M19-17: "triangles" after a failed test of the bare road, or once some wood is placed, counting the triangles', () => {
    expectStep(step(ROAD_ONLY, failed(ROAD_ONLY)), 'triangles', 3, triangles(0));
    expectStep(step(ONE), 'triangles', 3, triangles(1));
    expectStep(step(ONE, failed(ROAD_ONLY)), 'triangles', 3, triangles(1));
    // One leg is wood placed, but no triangle yet.
    expectStep(step(keep(ONE, ['M1', 'M2', 'M3', 'M4', 'M5'])), 'triangles', 3, triangles(0));
    expectStep(step(without(LOOSE, ['M11', 'M12'])), 'triangles', 3, triangles(3));
    expectStep(step(without(LOOSE, ['M5', 'M6'])), 'triangles', 3, triangles(3));
    // Joining tops before every road piece has its triangle doesn't skip the step.
    expectStep(step(without(REF, ['M11', 'M12', 'M15'])), 'triangles', 3, triangles(3));
  });

  it('AC-M19-17: "Click" for a mouse and "Tap" for touch', () => {
    expect(step(ONE, null, false, 'mouse').text).toBe(triangles(1, 'mouse'));
    expect(step(ONE, null, false, 'touch').text).toBe(triangles(1, 'touch'));
    expect(step(REF, null, false, 'mouse').text).toBe(forces('mouse'));
    expect(step(REF, null, false, 'touch').text).toBe(forces('touch'));
  });

  it('AC-M19-17: "tops" while every road piece has a triangle and the tops aren’t all joined', () => {
    expectStep(step(LOOSE), 'tops', 4, TOPS);
    expectStep(step(LOOSE, failed(LOOSE)), 'tops', 4, TOPS);
    expectStep(step(without(REF, ['M15'])), 'tops', 4, TOPS);
    expectStep(step(without(REF, ['M14']), null, true), 'tops', 4, TOPS);
  });

  it('AC-M19-17: a stable bridge that isn’t inspected yet: "forces" (0.5 m, 1 m, 1.5 m, below the road)', () => {
    for (const d of [HALF, ONE_M, REF, below()]) expectStep(step(d), 'forces', 5, forces());
  });

  it('AC-M19-17: once inspected: "Now press Test again.", or the past-its-limit text for the 0.5 m one', () => {
    for (const d of [ONE_M, REF, below()]) expectStep(step(d, null, true), 'retest', 6, RETEST);
    expectStep(step(HALF, null, true), 'retest', 6, OVER_LIMIT);
  });

  it('AC-M19-17: a stable bridge of another shape goes straight to "forces", or "retest" once inspected', () => {
    const d = design('other-shape');
    expectStep(step(d), 'forces', 5, forces());
    expectStep(step(d, null, true), 'retest', 6, RETEST);
  });

  it('AC-M19-17: a stable bridge that failed its test says "Close!"', () => {
    for (const inspected of [false, true]) expect(step(HALF, failed(HALF), inspected).text).toBe(CLOSE);
  });

  it('AC-M19-17: "Close!" is only for the stable bridge that failed: an earlier failure doesn’t give it to another one', () => {
    for (const tested of [ROAD_ONLY, LOOSE, HALF]) {
      expectStep(step(REF, failed(tested)), 'forces', 5, forces());
      expectStep(step(REF, failed(tested), true), 'retest', 6, RETEST);
    }
  });

  it('AC-M19-17: "done" once First crossing is passed, inspected or not (Force Analysis never blocks)', () => {
    for (const inspected of [false, true]) {
      expect(step(REF, PASSED, inspected)).toMatchObject({ id: 'done', text: DONE });
    }
  });

  it('AC-M19-17: it isn’t a script: taking pieces away moves it back', () => {
    expect(step(REF, null, true).id).toBe('retest');
    expect(step(without(REF, ['M14']), null, true).id).toBe('tops');
    expect(step(without(REF, ['M12', 'M15']), null, true).id).toBe('triangles');
    expect(step(without(REF, ['M2']), null, true).id).toBe('road');
    expect(step(EMPTY, failed(ROAD_ONLY), true).id).toBe('road');
  });
});
