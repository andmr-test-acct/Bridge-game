// M19b2 acceptance: the guide's steps follow the bridge you have (AC-M19-17), and its numbered marks (AC-M19-18, logic part).
// Revised 2026-12-23 after the play-test (docs/ideas/m19b2-playtest-decisions.md): new words, numbered marks, steps beside a result.
// Guide fixes revision, 2026-12-23 (docs/ideas/guide-fixes-criteria.md): new words, `LastResult.fell`, and pieces started where they don't help.
//
// Contract for the build:
//   module src/learning/guide.ts, DOM-free:
//     export type GuideStepId = 'road' | 'test' | 'triangles' | 'tops' | 'forces' | 'retest' | 'fell' | 'close' | 'over-budget' | 'done';
//     export function guideStep(
//       design: Design,                              // src/core/design; the level is First crossing, the only guided one
//       lastResult: LastResult | null,               // the last test on this visit, else null
//       inspected: boolean,                          // a piece inspected in Force Analysis on this visit
//       pointer?: 'mouse' | 'touch',                 // the last pointer used; default 'mouse'
//       now?: GuideNow,                              // what's on screen; default {}
//     ): GuideStep;
//     export type LastResult = { passed: boolean; held?: boolean; fell?: boolean; design: Design };
//                              // `held`: every vehicle crossed, but it isn't a pass (over budget). `design`: the bridge tested.
//                              // Guide fixes revision: `fell`: a vehicle fell and no piece or anchor broke; left out, false
//     export interface GuideNow {
//       result?: boolean;                            // that test's result panel is up
//       fix?: boolean;                               // Help me fix it is open (M23 revision: was `explain`)
//       analysing?: boolean;                         // Force Analysis is open
//       wood?: boolean;                              // the Build tool is on, with Wood
//       offBuild?: boolean;                          // the Build tool isn't on (Select or Erase), whatever material is chosen
//       from?: Vec2 | null;                          // where the piece being laid starts (the builder's placing.from)
//     }
//     export interface GuideStep {
//       id: GuideStepId;
//       number: number | null;                       // the n of "Step n of 6"; null beside a result
//       text: string;                                // plain text: the criterion's bold is styling
//       note: string | null;                         // the second line, "To stop laying wood, …"
//       outline: string[];                           // data-testids of the controls to press next
//       marks: GuideMark[];                          // the numbered points on the canvas, in number order
//     }
//     export interface GuideMark { n: number; x: number; y: number; state: 'next' | 'later' | 'done' }
//   An outlined control that's disabled or already chosen may be in `outline`; the panel leaves it out (guide-panel.spec.ts).
//
// The designs are in tests/fixtures/m19/, probed (npm run probe -- first-crossing --design …): see road-cards.test.ts for the
// M19b1 ones. other-shape.json (probed 2026-12-22): $1,690, stable, wins, worst 32%; three road pieces have no triangle.
// Revised 2026-12-25 (the user's play-test: AC-M23-22): mark 2 is 1 m above the road's middle; it was 1.5 m. Your own joint still takes it.
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { Game } from '../../../src/game';
import { guideStep, type GuideNow, type GuideStep } from '../../../src/learning/guide';
import { LEVELS } from '../../../src/levels';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { loadFixture } from '../../support/game';
import { byId } from '../../support/level-ids';
import { BUILD, CLOSE, DONE, FELL, FORCES, FORCES_OTHER, GAVE_WAY, inspect, clearNote, FOLDED_BUILD, FOLDED_WOOD, OVER_LIMIT, RETEST, ROAD, ROAD_GO_ON, stopNote, stuck, TAKE_OUT, TEST, TOO_DEAR, tooFar, tops, TOPS_BUILD, TOPS_WOOD, triangles, WOOD } from './support/guide-texts';

const level = byId(LEVELS, 'first-crossing');
const design = (name: string): Design => parseDesign(JSON.stringify(loadFixture(`m19/${name}.json`)), { anchorIds: level.anchors.map((a) => a.id) });
const keep = (d: Design, ids: string[]): Design => {
  const members = d.members.filter((m) => ids.includes(m.id));
  const used = new Set(members.flatMap((m) => [m.a, m.b]));
  return { ...d, members, joints: d.joints.filter((j) => used.has(j.id)) };
};
const without = (d: Design, ids: string[]): Design => keep(d, d.members.map((m) => m.id).filter((id) => !ids.includes(id)));

const EMPTY: Design = { schemaVersion: 1, joints: [], members: [] };
const ROAD_ONLY = design('road-only');
const ONE = design('one-triangle');
const LOOSE = design('loose-tops');
const HALF = design('joined-half-metre');
const ONE_M = design('joined-1m');
const REF = design('joined-1.5m');
const OTHER = design('other-shape');
/** Tops (0.5, 1), (1.5, 1.5), (2.5, 1), (3.5, 1.5), (5, 1), (7, 0.5), the first five joined: 5 to 6 is 2.06 m. */
const FAR = design('far-tops');
const NEAR: Design = { ...FAR, joints: FAR.joints.map((j) => (j.id === 'T6' ? { ...j, y: 1 } : j)) };
/** The reference with its tops below the road: the same triangles, upside down. */
const BELOW: Design = { ...REF, joints: REF.joints.map((j) => (j.id.startsWith('T') ? { ...j, y: -1.5 } : j)) };

/** A bridge drawn by its points: each piece is [x1, y1, x2, y2]. (0, 0) and (8, 0) are the supports A1 and A2. */
type Piece = [number, number, number, number];
function drawn(road: Piece[], wood: Piece[] = []): Design {
  const joints: Design['joints'] = [];
  const at = (x: number, y: number) => {
    if (y === 0 && (x === 0 || x === 8)) return x ? 'A2' : 'A1';
    const known = joints.find((j) => j.x === x && j.y === y);
    if (known) return known.id;
    joints.push({ id: `P${joints.length + 1}`, x, y });
    return joints[joints.length - 1].id;
  };
  const members = [...road.map((p) => [p, 'road'] as const), ...wood.map((p) => [p, 'wood'] as const)].map(([p, material], i) => ({ id: `M${i + 1}`, a: at(p[0], p[1]), b: at(p[2], p[3]), material }));
  return { schemaVersion: 1, joints, members } as Design;
}
const flat = (xs: number[]): Piece[] => xs.slice(1).map((x, i) => [xs[i], 0, x, 0]);
const FOUR = flat([0, 2, 4, 6, 8]);
const EIGHT = flat([0, 1, 2, 3, 4, 5, 6, 7, 8]);

const failed = (d: Design) => ({ passed: false, design: d });
const folded = (d: Design) => ({ passed: false, fell: true, design: d }); // Guide fixes revision
const dear = (d: Design) => ({ passed: false, held: true, design: d });
const PASSED = { passed: true, design: REF };
const LAYING: GuideNow = { wood: true };
const from = (x: number, y: number): GuideNow => ({ wood: true, from: { x, y } });

type Last = Parameters<typeof guideStep>[1];
const step = (d: Design, last: Last = null, inspected = false, now: GuideNow = {}, pointer?: 'mouse' | 'touch') => guideStep(d, last, inspected, pointer, now);
const expectStep = (got: GuideStep, id: string, number: number | null, text: string) => expect(got).toMatchObject({ id, number, text });
/** The marks as "n@x,y state". */
const marks = (s: GuideStep) => s.marks.map((m) => `${m.n}@${m.x},${m.y} ${m.state}`);

const worst = (d: Design) => {
  const a = analyseDesign(level, d, { loadCase: 'envelope' });
  return { stable: a.stable, percent: a.stable ? Math.max(...Object.values(a.members).map((m) => m.utilisation)) * 100 : null };
};

describe('AC-M19-17: fixture checks', () => {
  it('AC-M19-17: fixture check: which designs are stable, and only the 0.5 m one has a piece over 100%', () => {
    for (const d of [ROAD_ONLY, ONE, LOOSE, drawn(EIGHT)]) expect(worst(d).stable).toBe(false);
    for (const d of [ONE_M, REF, BELOW, OTHER]) {
      const w = worst(d);
      expect(w.stable).toBe(true);
      expect(w.percent).toBeLessThan(100);
    }
    expect(worst(HALF).stable).toBe(true);
    expect(worst(HALF).percent).toBeGreaterThan(100);
  });
});

describe('AC-M19-17: the step follows the bridge', () => {
  it('AC-M19-17: "road": Lay road on an empty bridge; "Keep going" once some road is laid by hand', () => {
    expectStep(step(EMPTY), 'road', 1, ROAD);
    expect(step(EMPTY).outline).toEqual(['lay-road']);
    // Wood on its own doesn't stop Lay road, so the text still names it.
    expectStep(step(drawn([], [[0, 0, 1, 1.5]])), 'road', 1, ROAD);
    for (const d of [keep(ROAD_ONLY, ['M1']), without(ROAD_ONLY, ['M2']), without(ROAD_ONLY, ['M4']), without(REF, ['M3'])]) {
      for (const s of [step(d), step(d, failed(ROAD_ONLY), true)]) {
        expectStep(s, 'road', 1, ROAD_GO_ON);
        expect(s.outline, 'Lay road is greyed out, so it isn’t pointed at').not.toContain('lay-road');
      }
    }
  });

  it('AC-M19-17: "test" for a complete road with no wood and no test on this visit (so also after a reload)', () => {
    expectStep(step(ROAD_ONLY), 'test', 2, TEST);
    expect(step(ROAD_ONLY).outline).toEqual(['test-start']);
  });

  it('AC-M19-17: "triangles" after a failed test of the bare road, or once some wood is placed: first Wood, then the marks and the count', () => {
    // Guide fixes revision: after a fold of the whole road, the card says what happened.
    for (const [d, last, n, wood] of [[ROAD_ONLY, folded(ROAD_ONLY), 0, FOLDED_WOOD], [ONE, null, 1, WOOD], [ONE, folded(ROAD_ONLY), 1, FOLDED_WOOD]] as const) {
      expectStep(step(d, last), 'triangles', 3, wood);
      expect(step(d, last).outline).toEqual(['material-wood']);
      expectStep(step(d, last, false, LAYING), 'triangles', 3, triangles(1, n));
    }
    expectStep(step(without(LOOSE, ['M11', 'M12']), null, false, LAYING), 'triangles', 3, triangles(1, 3));
    expectStep(step(without(LOOSE, ['M5', 'M6']), null, false, LAYING), 'triangles', 3, triangles(1, 3));
    // Joining tops before every road piece has its triangle doesn't skip the step.
    expectStep(step(without(REF, ['M11', 'M12', 'M15']), null, false, LAYING), 'triangles', 3, triangles(1, 3));
  });

  it('AC-M19-17: "tops" while every road piece has a triangle and the tops aren’t all joined', () => {
    for (const d of [LOOSE, without(REF, ['M15'])]) {
      expectStep(step(d), 'tops', 4, TOPS_WOOD);
      expect(step(d).outline).toEqual(['material-wood']);
    }
    expectStep(step(LOOSE, failed(LOOSE), false, LAYING), 'tops', 4, tops(1));
  });

  // Revised 2026-12-23 (Select left on with Wood chosen; the user agreed).
  it('AC-M19-17: with Build not on, "triangles" and "tops" say "Press Build", outline Build and show no marks', () => {
    const OFF: GuideNow = { offBuild: true };
    for (const [d, last, id, n, text] of [
      [ROAD_ONLY, folded(ROAD_ONLY), 'triangles', 3, FOLDED_BUILD], // Guide fixes revision
      [ONE, null, 'triangles', 3, BUILD],
      [LOOSE, null, 'tops', 4, TOPS_BUILD],
      [LOOSE, failed(LOOSE), 'tops', 4, TOPS_BUILD],
    ] as const) {
      for (const pointer of ['mouse', 'touch'] as const) {
        const s = step(d, last, false, OFF, pointer);
        expectStep(s, id, n, text);
        expect(s.outline).toEqual(['tool-build']);
        expect(s.marks).toEqual([]);
        expect(s.note).toBeNull();
      }
    }
    // Only those two steps: the others read as before.
    expectStep(step(ROAD_ONLY, null, false, OFF), 'test', 2, TEST);
    expectStep(step(REF, null, false, OFF), 'forces', 5, FORCES);
    expectStep(step(EMPTY, null, false, OFF), 'road', 1, ROAD);
  });

  // Revised 2026-12-23 (Wood pressed with a piece selected turned it into wood; the user agreed). Through the game, which is
  // where the tool and the material are.
  it('AC-M19-17: with Road chosen, Select and Erase still say "Press Build"; "Press Wood" only with Build on', () => {
    for (const [d, id, n, press, wood] of [[ONE, 'triangles', 3, BUILD, WOOD], [LOOSE, 'tops', 4, TOPS_BUILD, TOPS_WOOD]] as const) {
      const game = new Game();
      game.openLevel(0);
      game.editor.loadDesign(JSON.stringify(d));
      for (const tool of ['select', 'erase'] as const) {
        game.builder.setTool(tool);
        expect([game.builder.tool, game.builder.material], 'fixture check').toEqual([tool, 'road']);
        expectStep(game.tourStep(), id, n, press);
        expect(game.tourStep().outline, tool).toEqual(['tool-build']);
        expect(game.tourStep().marks, tool).toEqual([]);
      }
      game.builder.setTool('build');
      expectStep(game.tourStep(), id, n, wood);
      expect(game.tourStep().outline).toEqual(['material-wood']);
    }
  });

  // Revised 2026-12-23 (second play-test; the user agreed).
  it('AC-M19-17: "tops" too far apart to join says which and to drag them closer, whatever the tool, even while laying', () => {
    const states = ['done', 'done', 'done', 'done', 'later', 'next'];
    for (const now of [{}, { offBuild: true }, LAYING, from(5, 1), from(7, 0.5), from(2.5, 1)] as GuideNow[]) {
      for (const last of [null, failed(FAR)]) {
        for (const pointer of ['mouse', 'touch'] as const) {
          const s = step(FAR, last, false, now, pointer);
          const why = JSON.stringify({ now, pointer });
          expect(s, why).toMatchObject({ id: 'tops', number: 4, text: tooFar(5) });
          expect(s.outline, why).toEqual(pointer === 'touch' && now.from ? ['tool-select', 'cancel-placement'] : ['tool-select']);
          expect(s.note, why).toBe(now.from ? stopNote(pointer) : null);
          // Even laying from 5, it keeps its number: the card names it.
          expect(s.marks.map((m) => m.state), why).toEqual(states);
        }
      }
    }
    expect(marks(step(FAR))).toEqual(['1@0.5,1 done', '2@1.5,1.5 done', '3@2.5,1 done', '4@3.5,1.5 done', '5@5,1 later', '6@7,0.5 next']);
  });

  it('AC-M19-17: it names the first pair from the left that is too far, even with a nearer pair still to join', () => {
    const open = without(FAR, ['M19', 'M20', 'M21', 'M22']);
    expectStep(step(open), 'tops', 4, tooFar(5));
    expect(step(open).marks.map((m) => m.state)).toEqual(['later', 'later', 'later', 'later', 'later', 'next']);
    // Every pair too far: 1 and 2.
    const zigzag = drawn(FOUR, FOUR.flatMap(([a, , b], i): Piece[] => [[a, 0, a + 1, i % 2 ? 0.5 : 1.5], [a + 1, i % 2 ? 0.5 : 1.5, b, 0]]));
    expectStep(step(zigzag), 'tops', 4, tooFar(1));
    // Not before every road piece has its triangle.
    expectStep(step(without(FAR, ['M7'])), 'triangles', 3, WOOD);
  });

  it('AC-M19-17: once they are within wood’s 2 m it is back to joining the tops', () => {
    expect(worst(NEAR).stable, 'fixture check: not joined yet').toBe(false);
    expectStep(step(NEAR), 'tops', 4, TOPS_WOOD);
    expectStep(step(NEAR, null, false, { offBuild: true }), 'tops', 4, TOPS_BUILD);
    expectStep(step(NEAR, null, false, LAYING), 'tops', 4, tops(5, 'mouse', 6));
    expect(step(NEAR, null, false, LAYING).outline).toEqual(['material-wood']);
  });

  it('AC-M19-17: "forces" for a stable bridge that isn’t inspected yet: what it shows, then what to do once it’s open', () => {
    for (const d of [HALF, ONE_M, REF, BELOW]) {
      expectStep(step(d), 'forces', 5, FORCES);
      expect(step(d).outline).toEqual(['analysis-toggle', 'test-start']);
      expectStep(step(d, null, false, { analysing: true }), 'forces', 5, inspect());
      expectStep(step(d, null, false, { analysing: true }, 'touch'), 'forces', 5, inspect('touch'));
    }
  });

  it('AC-M19-17: once inspected: "Now press Test.", or the working-too-hard text for the 0.5 m one', () => {
    for (const analysing of [false, true]) {
      for (const d of [ONE_M, REF, BELOW]) expectStep(step(d, null, true, { analysing }), 'retest', 6, RETEST);
      expectStep(step(HALF, null, true, { analysing }), 'retest', 6, OVER_LIMIT);
    }
  });

  it('AC-M19-17: a stable bridge of another shape goes straight to "forces", with no word about triangles, or "retest" once inspected', () => {
    expectStep(step(OTHER), 'forces', 5, FORCES_OTHER);
    expectStep(step(OTHER, null, true), 'retest', 6, RETEST);
  });

  it('AC-M19-17: it isn’t a script: taking pieces away moves it back', () => {
    expect(step(REF, null, true).id).toBe('retest');
    expect(step(without(REF, ['M14']), null, true).id).toBe('tops');
    expect(step(without(REF, ['M12', 'M15']), null, true).id).toBe('triangles');
    expect(step(without(REF, ['M2']), null, true).id).toBe('road');
    expectStep(step(EMPTY, failed(ROAD_ONLY), true), 'road', 1, ROAD);
  });
});

describe('AC-M19-17: beside a result, and back in Build', () => {
  const RESULT: GuideNow = { result: true };

  it('AC-M19-17: a fall says "It didn’t hold" and points at Back to build, whatever the building step', () => {
    for (const d of [ROAD_ONLY, ONE, LOOSE, EMPTY, keep(ROAD_ONLY, ['M1'])]) {
      for (const now of [RESULT, { result: true, fix: true }, { result: true, wood: true }]) {
        const s = step(d, failed(d), false, now);
        expectStep(s, 'fell', null, FELL);
        expect(s.outline).toEqual(['result-back']);
        expect(s.marks, 'no marks over a wreck').toEqual([]);
      }
    }
  });

  it('AC-M19-17: a stable bridge that fails says "Close!", pointing at Help me fix it, then at its Back to build', () => {
    for (const inspected of [false, true]) {
      expectStep(step(HALF, failed(HALF), inspected, RESULT), 'close', null, CLOSE);
      expect(step(HALF, failed(HALF), inspected, RESULT).outline).toEqual(['result-fix']); // M23 revision
      expect(step(HALF, failed(HALF), inspected, { result: true, fix: true }).outline).toEqual(['fix-back']); // M23 revision
    }
  });

  it('AC-M19-17: back in Build, "One piece gave way" only while the bridge that failed is the one in front of you', () => {
    for (const inspected of [false, true]) {
      const s = step(HALF, failed(HALF), inspected);
      expectStep(s, 'retest', 6, GAVE_WAY);
      expect(s.outline, 'Help me fix it isn’t there in Build').toEqual(['test-start']);
    }
    for (const tested of [ROAD_ONLY, LOOSE, HALF]) {
      expectStep(step(REF, failed(tested)), 'forces', 5, FORCES);
      expectStep(step(REF, failed(tested), true), 'retest', 6, RETEST);
    }
  });

  it('AC-M19-17: a bridge that holds but is over budget says so; back in Build it says to take pieces out, until you change it', () => {
    const s = step(REF, dear(REF), false, RESULT);
    expectStep(s, 'over-budget', null, TOO_DEAR);
    expect(s.outline).toEqual(['result-back']);
    for (const inspected of [false, true]) expectStep(step(REF, dear(REF), inspected), 'retest', 6, TAKE_OUT);
    expectStep(step(ONE_M, dear(REF)), 'forces', 5, FORCES);
  });

  // Guide fixes revision: the triangles get the credit only here (guide-fixes.test.ts has the other bridges).
  it('AC-M19-17: "done" once First crossing is passed, inspected or not, pointing at Next level', () => {
    for (const inspected of [false, true]) {
      const s = step(REF, PASSED, inspected, RESULT);
      expectStep(s, 'done', null, DONE);
      expect(s.outline).toEqual(['result-next']);
    }
  });
});

describe('AC-M19-18: the numbered marks', () => {
  const FAILED = failed(ROAD_ONLY);

  it('AC-M19-18: three marks for the leftmost missing triangle, and the text moves on click by click', () => {
    const bare = step(ROAD_ONLY, FAILED, false, LAYING);
    expect(marks(bare)).toEqual(['1@0,0 next', '2@1,1 later', '3@2,0 later']);
    expect(bare.note, 'nothing is being laid yet').toBeNull();

    const one = step(ROAD_ONLY, FAILED, false, from(0, 0));
    expect(marks(one)).toEqual(['1@0,0 done', '2@1,1 next', '3@2,0 later']);
    expect(one.text).toBe(triangles(2, 0));

    const two = step(drawn(FOUR, [[0, 0, 1, 1.5]]), FAILED, false, from(1, 1.5));
    expect(marks(two)).toEqual(['1@0,0 done', '2@1,1.5 done', '3@2,0 next']);
    expect(two.text).toBe(triangles(3, 0));
  });

  it('AC-M19-18: the second triangle starts where the first ended, so its 1 is ticked and 2 is next', () => {
    const s = step(ONE, FAILED, false, from(2, 0));
    expect(marks(s)).toEqual(['1@2,0 done', '2@3,1 next', '3@4,0 later']);
    expect(s.text).toBe(triangles(2, 1));
    // Stopped there, it starts afresh at 1.
    expect(marks(step(ONE, FAILED, false, LAYING))).toEqual(['1@2,0 next', '2@3,1 later', '3@4,0 later']);
  });

  it('AC-M19-18: stopped halfway, it picks up from the leg you have, on either side', () => {
    const left = step(drawn(FOUR, [[0, 0, 1, 1.5]]), FAILED, false, LAYING);
    expect(marks(left)).toEqual(['1@0,0 done', '2@1,1.5 next', '3@2,0 later']);
    expect(left.text).toBe(triangles(2, 0));
    const right = step(drawn(FOUR, [[2, 0, 1, 1.5]]), FAILED, false, LAYING);
    expect(marks(right)).toEqual(['1@0,0 next', '2@1,1.5 later', '3@2,0 done']);
  });

  it('AC-M19-18: your own top counts: 2 moves to it, above or below the road', () => {
    for (const y of [1, 0.5, -1]) { // Guide fixes revision: was 2, which wood can't reach from (2, 0)
      const s = step(drawn(FOUR, [[0, 0, 1, y]]), FAILED, false, from(1, y));
      expect(marks(s)).toEqual([`1@0,0 done`, `2@1,${y} done`, `3@2,0 next`]);
    }
  });

  // Guide fixes revision: the main text says how to stop, and the second line offers Clear once there's wood.
  it('AC-M19-18: a piece started somewhere that doesn’t help: no mark is next, and the card says how to stop and where to start', () => {
    for (const p of [[6, 0], [5, 3], [8, 0]] as const) {
      const s = step(ONE, FAILED, false, from(p[0], p[1]));
      expect(s.marks.map((m) => m.state), `from ${p}`).not.toContain('next');
      expect(s.marks).toHaveLength(3);
      expect(s.text).toBe(stuck(1, 1));
      expect(s.note).toBe(clearNote());
      const bare = step(ROAD_ONLY, FAILED, false, from(p[0], p[1]));
      expect(bare.text).toBe(stuck(1, 0));
      expect(bare.note, 'no wood, so nothing to clear').toBeNull();
    }
  });

  it('AC-M19-18: the tops are numbered from left to right, joined ones ticked', () => {
    const at = (states: string[]) => states.map((s, i) => `${i + 1}@${2 * i + 1},1.5 ${s}`);
    const T = (k: number): Piece => [2 * k - 1, 1.5, 2 * k + 1, 1.5];
    const legs = FOUR.flatMap(([a, , b]): Piece[] => [[a, 0, a + 1, 1.5], [a + 1, 1.5, b, 0]]);
    const cases: [Design, GuideNow, string[], number][] = [
      [LOOSE, LAYING, ['next', 'later', 'later', 'later'], 1],
      [LOOSE, from(1, 1.5), ['done', 'next', 'later', 'later'], 2],
      [drawn(FOUR, [...legs, T(1)]), from(3, 1.5), ['done', 'done', 'next', 'later'], 3],
      [drawn(FOUR, [...legs, T(1), T(2)]), from(5, 1.5), ['done', 'done', 'done', 'next'], 4],
      // Stopped after the first join: it starts again at the top that still has a gap after it.
      [drawn(FOUR, [...legs, T(1)]), LAYING, ['done', 'next', 'later', 'later'], 2],
    ];
    for (const [d, now, states, next] of cases) {
      const s = step(d, FAILED, false, now);
      expect(marks(s)).toEqual(at(states));
      expect(s.text).toBe(tops(next));
    }
  });

  it('AC-M19-18: the tops’ marks are on your own tops, whatever their height', () => {
    const low = { ...LOOSE, joints: LOOSE.joints.map((j) => (j.y > 0 ? { ...j, y: 1 } : j)) };
    expect(marks(step(low, FAILED, false, LAYING))).toEqual(['1@1,1 next', '2@3,1 later', '3@5,1 later', '4@7,1 later']);
  });

  it('AC-M19-18: marks only while Wood is in hand, and only in triangles and tops', () => {
    for (const d of [ROAD_ONLY, ONE, LOOSE]) expect(step(d, FAILED).marks).toEqual([]);
    for (const [d, last] of [[EMPTY, null], [ROAD_ONLY, null], [REF, null], [HALF, null]] as const) expect(step(d, last, false, LAYING).marks).toEqual([]);
  });

  it('AC-M19-18: "To stop laying wood, press Esc." (touch: "tap Cancel.", with Cancel outlined) all the while wood is being laid', () => {
    for (const [d, now] of [[ROAD_ONLY, from(0, 0)], [ONE, from(2, 0)], [LOOSE, from(1, 1.5)], [REF, from(0, 0)]] as const) {
      const mouse = step(d, FAILED, false, now);
      expect(mouse.note).toBe(stopNote());
      expect(mouse.outline).not.toContain('cancel-placement');
      const touch = step(d, FAILED, false, now, 'touch');
      expect(touch.note).toBe(stopNote('touch'));
      expect(touch.outline).toContain('cancel-placement');
    }
    // Not for road laid by hand, nor beside a result.
    expect(step(keep(ROAD_ONLY, ['M1']), null, false, { from: { x: 2, y: 0 } }).note).toBeNull();
    expect(step(ROAD_ONLY, FAILED, false, { ...from(0, 0), result: true }).note).toBeNull();
  });

  it('AC-M19-17: "tap" for touch', () => {
    expect(step(ONE, FAILED, false, LAYING, 'touch').text).toBe(triangles(1, 1, 'touch'));
    expect(step(ONE, FAILED, false, from(2, 0), 'touch').text).toBe(triangles(2, 1, 'touch'));
    expect(step(LOOSE, FAILED, false, LAYING, 'touch').text).toBe(tops(1, 'touch'));
  });
});

// The user, 2026-12-23: "I'm worried this may get confusing if someone tries something strange."
describe('AC-M19-17: strange bridges', () => {
  it('AC-M19-17: a road of eight short pieces counts "of 8", never "8 of 4", with a mark over each piece', () => {
    const s = step(drawn(EIGHT), failed(drawn(EIGHT)), false, LAYING);
    expect(s.text).toBe(triangles(1, 0, 'mouse', 8));
    expect(marks(s)).toEqual(['1@0,0 next', '2@0.5,1 later', '3@1,0 later']);
    const all = drawn(EIGHT, EIGHT.flatMap(([a, , b]): Piece[] => [[a, 0, a + 0.5, 1.5], [a + 0.5, 1.5, b, 0]]));
    expect(step(all, null, false, LAYING).text).toBe(tops(1, 'mouse', 8));
  });

  // Revised 2026-12-23 (second play-test; the user agreed): the bridge before couldn't be built (legs of 2.5 m, tops 3 m apart).
  it('AC-M19-18: one top shared by two road pieces has one mark', () => {
    const d = drawn(flat([0, 1, 2, 4, 6, 8]), [[0, 0, 1, 1.5], [1, 1.5, 1, 0], [1, 1.5, 2, 0], [2, 0, 3, 1.5], [3, 1.5, 4, 0], [4, 0, 5, 1.5], [5, 1.5, 6, 0], [6, 0, 7, 1.5], [7, 1.5, 8, 0]]);
    const s = step(d, null, false, LAYING);
    expect(marks(s)).toEqual(['1@1,1.5 next', '2@3,1.5 later', '3@5,1.5 later', '4@7,1.5 later']);
    expect(s.text).toBe(tops(1, 'mouse', 4));
  });

  it('AC-M19-17: whatever you build, the count never passes its total, there is always something to read, and at most one mark is next', () => {
    const woods: Piece[][] = [
      [], // nothing
      [[0, 0, 1, 1.5]], // one leg
      [[4, 0, 5, 1.5], [5, 1.5, 6, 0]], // a triangle in the middle first
      [[0, 0, 1, 1.5], [1, 1.5, 2, 0], [0, 0, 1, 1], [1, 1, 2, 0]], // two triangles on one road piece
      [[2, 0, 3, 1.5], [3, 1.5, 4, 0], [0, 0, 1, -1.5], [1, -1.5, 2, 0]], // one above and one below
      [[1, 3, 3, 3]], // a piece in mid-air
      [[0, -2, 0, 0], [0, -2, 2, 0]], // from the lower support
      [[0, 0, 2, 1.5], [2, 1.5, 2, 0], [2, 1.5, 4, 0]], // one top shared by two road pieces
      [[0, 0, 2, 1.5], [2, 1.5, 2, 0], [2, 1.5, 4, 0], [4, 0, 5, 1.5], [5, 1.5, 6, 0], [6, 0, 7, 1.5], [7, 1.5, 8, 0]], // the same, with the rest done
    ];
    const roads: Piece[][] = [[], flat([0, 2]), flat([4, 6]), FOUR, EIGHT, flat([0, 1, 3, 5, 6, 8]), flat([0, 0.5, 2, 4, 6, 8])];
    const starts: (GuideNow['from'])[] = [null, { x: 0, y: 0 }, { x: 1, y: 1.5 }, { x: 2, y: 0 }, { x: 3, y: 3 }];
    for (const road of roads) {
      for (const wood of woods) {
        const d = drawn(road, wood);
        for (const last of [null, failed(d), failed(ROAD_ONLY)]) {
          for (const result of last ? [false, true] : [false]) {
            for (const at of starts) {
              const s = step(d, last, false, { wood: true, from: at, result });
              const why = JSON.stringify({ road, wood, at, result });
              expect(s.text.length, why).toBeGreaterThan(0);
              expect(s.outline.length + s.marks.length > 0 || s.id === 'road', `${why}: something to press or click`).toBe(true);
              expect(s.marks.filter((m) => m.state === 'next').length, why).toBeLessThanOrEqual(1);
              expect(s.marks.map((m) => m.n), why).toEqual(s.marks.map((_, i) => i + 1));
              expect(new Set(s.marks.map((m) => `${m.x},${m.y}`)).size, `${why}: one mark at a point`).toBe(s.marks.length);
              // Guide fixes revision: the count's words changed. Every triangles text with Wood in hand has a count, so a
              // pattern that stops matching fails here instead of checking nothing.
              const count = /(\d+) of (\d+) triangles done\./.exec(s.text);
              if (s.id === 'triangles') {
                expect(count, `${why}: a count in "${s.text}"`).not.toBeNull();
                expect(Number(count![1]), why).toBeLessThan(Number(count![2]));
              }
              // The next mark is never where the piece already starts: a click there would cancel it (AC-M12-06).
              const next = s.marks.find((m) => m.state === 'next');
              if (next && at) expect([next.x, next.y], why).not.toEqual([at.x, at.y]);
            }
          }
        }
      }
    }
  });
});
