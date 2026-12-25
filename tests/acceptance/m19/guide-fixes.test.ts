// Guide fixes acceptance, logic part (AC-M19-17, 18 and 21, revised 2026-12-23; docs/ideas/guide-fixes-criteria.md): every new
// text, pieces started where they don't help, mark 2, the line about Clear, "the road folded", the credit for triangles, and
// that the game says when a run was a fold.
//
// Contract for the build (guide-step.test.ts has the rest):
//   src/learning/guide.ts  stays DOM-free, and guideStep's signature doesn't change.
//     LastResult gains `fell?: boolean`: in that run a vehicle fell, and no piece or anchor broke. Left out, it means false.
//     guideStep checks for itself that the road in `lastResult.design` was complete.
//   src/game.ts            sets `fell` when the run ends, from the run itself: `game.tour.last.fell`.
//
// Probed 2026-12-23 (npm run probe -- first-crossing --design …): no-triangles.json is stable and wins after 4.17 s, $1,869,
// worst 28%, with no triangle on any road piece. joined-half-metre with a loose piece on T1 is a mechanism, and M14 buckles.
// Revised 2026-12-25 (the user's play-test: AC-M23-22): mark 2 is 1 m above the road's middle; it was 1.5 m. So the triangles here are 1 m high too, as the guide's are.
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { Game } from '../../../src/game';
import { finishes, guideStep, type GuideNow, type GuideStep } from '../../../src/learning/guide';
import { LEVELS } from '../../../src/levels';
import { loadFixture } from '../../support/game';
import { byId } from '../../support/level-ids';
import { BUILD, clearNote, DONE, DONE_PLAIN, FOLDED_BUILD, FOLDED_WOOD, FORCES, nowOne, type Pointer, ROAD_GO_ON, stopNote, stuck, stuckTops, TOPS_BUILD, TOPS_NOW_ONE, TOPS_WOOD, tops, triangles, WOOD } from './support/guide-texts';

const level = byId(LEVELS, 'first-crossing');
const design = (name: string): Design => parseDesign(JSON.stringify(loadFixture(`m19/${name}.json`)), { anchorIds: level.anchors.map((a) => a.id) });

/** A bridge drawn by its points: each piece is [x1, y1, x2, y2]; a point on a support is that support. */
type Piece = [number, number, number, number];
function add(d: Design, [x1, y1, x2, y2]: Piece, material: 'road' | 'wood'): Design {
  const joints = [...d.joints];
  const at = (x: number, y: number) => {
    const known = level.anchors.find((a) => a.x === x && a.y === y) ?? joints.find((j) => j.x === x && j.y === y);
    if (known) return known.id;
    joints.push({ id: `P${joints.length + 1}`, x, y });
    return joints[joints.length - 1].id;
  };
  const member = { id: `N${d.members.length + 1}`, a: at(x1, y1), b: at(x2, y2), material };
  return { ...d, joints, members: [...d.members, member] } as Design;
}
const EMPTY = { schemaVersion: 1, joints: [], members: [] } as Design;
const drawn = (road: Piece[], wood: Piece[] = []): Design => wood.reduce((d, p) => add(d, p, 'wood'), road.reduce((d, p) => add(d, p, 'road'), EMPTY));
const flat = (xs: number[]): Piece[] => xs.slice(1).map((x, i) => [xs[i], 0, x, 0]);
const FOUR = flat([0, 2, 4, 6, 8]);
const EIGHT = flat([0, 1, 2, 3, 4, 5, 6, 7, 8]);
/** The two legs of a triangle 1 m high on each of these road pieces. */
const legs = (road: Piece[]) => road.flatMap(([a, , b]): Piece[] => [[a, 0, (a + b) / 2, 1], [(a + b) / 2, 1, b, 0]]);
const T = (k: number): Piece => [2 * k - 1, 1, 2 * k + 1, 1];

const ROAD_ONLY = design('road-only');
const ONE = design('one-triangle');
const LOOSE = design('loose-tops');
const HALF = design('joined-half-metre');
const HALF_LOOSE = add(HALF, [1, 0.5, 1, 2], 'wood');

type Last = Parameters<typeof guideStep>[1];
const folded = (d: Design): Last => ({ passed: false, fell: true, design: d });
const POINTERS: Pointer[] = ['mouse', 'touch'];
const from = (x: number, y = 0): GuideNow => ({ wood: true, from: { x, y } });
const HAND: GuideNow = { wood: true };
const step = (d: Design, last: Last = null, now: GuideNow = {}, pointer: Pointer = 'mouse'): GuideStep => guideStep(d, last, false, pointer, now);
const nextMarks = (s: GuideStep) => s.marks.filter((m) => m.state === 'next');
const hasWood = (d: Design) => d.members.some((m) => m.material === 'wood');
const STUCK = /^(?:Press Esc|Tap Cancel), then start at (\d+)\./;

describe('AC-M19-17: the new words (section 4 of the criteria)', () => {
  it('AC-M19-17: "The road folded at its joints" after a fold, with Wood not chosen or Build not on; "0 of 4 triangles done" once in hand', () => {
    for (const pointer of POINTERS) {
      expect(step(ROAD_ONLY, folded(ROAD_ONLY), {}, pointer)).toMatchObject({ id: 'triangles', number: 3, text: FOLDED_WOOD, outline: ['material-wood'] });
      expect(step(ROAD_ONLY, folded(ROAD_ONLY), { offBuild: true }, pointer)).toMatchObject({ id: 'triangles', text: FOLDED_BUILD, outline: ['tool-build'] });
      expect(step(ROAD_ONLY, folded(ROAD_ONLY), HAND, pointer).text).toBe(triangles(1, 0, pointer));
      expect(step(ONE, null, from(2), pointer).text).toBe(triangles(2, 1, pointer));
      expect(step(drawn(FOUR, [[0, 0, 1, 1]]), null, from(1, 1), pointer).text).toBe(triangles(3, 0, pointer));
    }
  });

  it('AC-M19-17: laying from 2 with 1 next: "Now click 1." in triangles and in tops', () => {
    for (const pointer of POINTERS) {
      const s = step(ROAD_ONLY, folded(ROAD_ONLY), from(1, 1), pointer);
      expect(s.text).toBe(nowOne(0, pointer));
      expect(nextMarks(s).map((m) => m.n)).toEqual([1]);
      // Tops 2 and 3 are joined and 1 and 2 aren't, so from 2 the one to click is 1.
      const t = step(drawn(FOUR, [...legs(FOUR), T(2)]), null, from(3, 1), pointer);
      expect(t.text).toBe(TOPS_NOW_ONE(pointer));
      expect(nextMarks(t).map((m) => m.n)).toEqual([1]);
    }
  });

  it('AC-M19-17: the tops steps say why the tops need joining', () => {
    for (const pointer of POINTERS) {
      expect(step(LOOSE, null, {}, pointer).text).toBe(TOPS_WOOD);
      expect(step(LOOSE, null, { offBuild: true }, pointer).text).toBe(TOPS_BUILD);
      expect(step(LOOSE, null, HAND, pointer).text).toBe(tops(1, pointer));
    }
  });

  it('AC-M19-17: with four or eight road pieces, no new text is longer than the "forces" text', () => {
    const roadEight = drawn(EIGHT);
    const topsEight = drawn(EIGHT, legs(EIGHT));
    for (const pointer of POINTERS) {
      const texts = [
        [step(roadEight, folded(roadEight), {}, pointer).text, FOLDED_WOOD],
        [step(roadEight, folded(roadEight), { offBuild: true }, pointer).text, FOLDED_BUILD],
        [step(roadEight, folded(roadEight), from(8), pointer).text, stuck(1, 0, pointer, 8)],
        [step(topsEight, null, HAND, pointer).text, tops(1, pointer, 8)],
        [step(topsEight, null, {}, pointer).text, TOPS_WOOD],
        [step(topsEight, null, from(2), pointer).text, stuckTops(1, pointer)],
        [step(design('no-triangles'), { passed: true, design: design('no-triangles') }, { result: true }, pointer).text, DONE_PLAIN],
      ];
      for (const [got, text] of texts) {
        expect(got).toBe(text);
        expect(text.length, text).toBeLessThanOrEqual(FORCES.length);
      }
    }
  });

  it('AC-M19-17: "done" credits triangles only when every road piece has one and the tops are joined', () => {
    for (const d of [HALF, design('joined-1m'), design('joined-1.5m')]) expect(step(d, { passed: true, design: d }, { result: true }).text).toBe(DONE);
    for (const d of [design('other-shape'), design('no-triangles')]) {
      for (const pointer of POINTERS) {
        expect(step(d, { passed: true, design: d }, { result: true }, pointer)).toMatchObject({ id: 'done', number: null, text: DONE_PLAIN, note: null, outline: ['result-next'], marks: [] });
      }
    }
  });
});

describe('AC-M19-17: "the road folded" only after a fold of a whole road', () => {
  /** The control: the same bridge, after a fold, does say it. */
  const control = () => expect(step(ONE, folded(ROAD_ONLY)).text, 'control').toBe(FOLDED_WOOD);
  const old = (last: Last) => {
    expect(step(ONE, last).text).toBe(WOOD);
    expect(step(ONE, last, { offBuild: true }).text).toBe(BUILD);
  };

  it('AC-M19-17: not without a test on this visit (so also after a reload, or leaving the level)', () => {
    control();
    old(null);
  });

  it('AC-M19-17: not when the road that was tested was incomplete', () => {
    control();
    old(folded(drawn(FOUR.slice(0, 2))));
  });

  it('AC-M19-17: not when a piece broke, even in an unstable bridge; `fell` left out means false', () => {
    control();
    for (const d of [HALF, HALF_LOOSE]) {
      old({ passed: false, fell: false, design: d });
      old({ passed: false, design: d });
    }
  });

  it('AC-M19-17: not when the bridge held but cost too much', () => {
    control();
    old({ passed: false, held: true, design: design('joined-1.5m') });
  });

  it('AC-M19-17: it says so again after you erase a triangle, if the last test was a fold', () => {
    expect(step(ONE, folded(LOOSE)).text).toBe(FOLDED_WOOD);
  });
});

/** Stuck: no mark is next, the main text says how to stop and names the mark that is next once you do. */
function expectStuck(d: Design, at: [number, number], n: number, done: number | null) {
  for (const pointer of POINTERS) {
    const why = `${JSON.stringify(at)} ${pointer}`;
    const s = step(d, folded(ROAD_ONLY), from(...at), pointer);
    expect(s.text, why).toBe(done === null ? stuckTops(n, pointer) : stuck(n, done, pointer));
    expect(s.note, why).toBe(hasWood(d) ? clearNote(pointer) : null);
    expect(nextMarks(s), why).toEqual([]);
    expect(s.outline.includes('cancel-placement'), why).toBe(pointer === 'touch');
    expect(s.outline, `${why}: Clear is an offer, not the next step`).not.toContain('clear-design');
    const stopped = step(d, folded(ROAD_ONLY), HAND, pointer);
    expect(nextMarks(stopped).map((m) => m.n), `${why}: next once you stop`).toEqual([n]);
    expect([nextMarks(stopped)[0].x, nextMarks(stopped)[0].y], `${why}: not the joint you're laying from`).not.toEqual(at);
  }
}

describe('AC-M19-18: a piece started where it doesn’t help (section 3’s table)', () => {
  it('AC-M19-18: bare road, start at a road joint further on or in mid-air', () => {
    for (const at of [[4, 0], [8, 0], [5, 3]] as [number, number][]) expectStuck(drawn(FOUR), at, 1, 0);
  });

  it('AC-M19-18: start at 2, then click 1 as the marks say', () => {
    expect(step(drawn(FOUR), folded(ROAD_ONLY), from(1, 1)).text).toBe(nowOne(0));
    expectStuck(drawn(FOUR, [[1, 1, 0, 0]]), [0, 0], 2, 0);
  });

  it('AC-M19-18: 1 to 2 is laid, you stop, then start at 1 again', () => {
    expectStuck(drawn(FOUR, [[0, 0, 1, 1]]), [0, 0], 2, 0);
  });

  it('AC-M19-18: the second triangle first, then the first one from 1 to 3: after correct clicks too', () => {
    expectStuck(drawn(FOUR, [...legs(FOUR.slice(1, 2)), ...legs(FOUR.slice(0, 1))]), [2, 0], 1, 2);
  });

  it('AC-M19-18: tops: start at a road joint', () => {
    expectStuck(LOOSE, [2, 0], 1, null);
  });

  it('AC-M19-18: tops 1 and 2 are joined, start at 1 again', () => {
    expectStuck(drawn(FOUR, [...legs(FOUR), T(1)]), [1, 1], 2, null);
  });

  it('AC-M19-18: your own joint takes mark 2 only if wood can reach it from both ends of the road piece', () => {
    // 2.12 m from (2, 0): mark 2 stays above the middle. 1.80 m: it moves to the joint.
    const far = drawn(FOUR, [[0, 0, 0.5, 1.5]]);
    expect(step(far, null, HAND).marks.map((m) => `${m.x},${m.y}`)).toEqual(['0,0', '1,1', '2,0']);
    expect(step(far, null, from(0)).text).toBe(triangles(2, 0));
    expectStuck(far, [0.5, 1.5], 1, 0);
    const near = step(drawn(FOUR, [[0, 0, 0.5, 1]]), null, HAND);
    expect(near.marks.map((m) => `${m.x},${m.y}`)).toEqual(['0,0', '0.5,1', '2,0']);
  });

  it('AC-M19-18: the line about Clear shows only when stuck with wood on the bridge; otherwise the line about stopping', () => {
    for (const pointer of POINTERS) {
      expect(step(ONE, null, from(6), pointer).note).toBe(clearNote(pointer));
      expect(step(drawn(FOUR), folded(ROAD_ONLY), from(6), pointer).note, 'a bare road').toBeNull();
      // With a mark next, with or without wood, the second line is the old one.
      for (const [d, now] of [[drawn(FOUR), from(0)], [ONE, from(2)], [LOOSE, from(1, 1.5)]] as const) {
        const s = step(d, folded(ROAD_ONLY), now, pointer);
        expect(nextMarks(s)).toHaveLength(1);
        expect(s.note).toBe(stopNote(pointer));
      }
      // Nothing being laid: no second line.
      expect(step(ONE, null, HAND, pointer).note).toBeNull();
    }
  });

  it('AC-M19-18: the other steps keep "To stop laying wood" while wood is laid from anywhere', () => {
    for (const d of [ROAD_ONLY, design('joined-1.5m')]) expect(step(d, null, from(5, 3)).note).toBe(stopNote());
    expect(step(drawn(FOUR.slice(0, 2)), null, from(5, 3)).text, 'fixture check: the road step').toBe(ROAD_GO_ON);
    // Tops too far apart still comes first.
    expect(step(design('far-tops'), null, from(2)).text).toMatch(/too far apart/);
  });
});

/** A seeded generator, so a failure repeats. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('AC-M19-18: never stuck', () => {
  it('AC-M19-18: in triangles and tops with Wood in hand, on any bridge and from any start: one mark is next, or the text names one for after you stop', () => {
    const random = seeded(20261223);
    const pick = <V>(list: V[]) => list[Math.floor(random() * list.length)];
    const half = (min: number, max: number) => min + Math.floor(random() * ((max - min) * 2 + 1)) / 2;
    const roads = [FOUR, FOUR, EIGHT, flat([0, 1, 3, 5, 6, 8]), flat([0, 0.5, 2, 4, 6, 8]), flat([0, 1.5, 3.5, 5, 6.5, 8])];
    const bad: string[] = [];
    const seen = { next: 0, stuckTriangles: 0, stuckTops: 0 };
    for (let i = 0; i < 600; i++) {
      const road = pick(roads);
      // Some of the default triangles and tops, so that the tops step comes up, then some stray pieces.
      const keep = pick([0.4, 0.8, 1, 1]);
      const ys = road.map(() => pick([1.5, 1.5, 1, -1]));
      const wood: Piece[] = road.flatMap(([a, , b], k): Piece[] => (random() < keep ? [[a, 0, (a + b) / 2, ys[k]], [(a + b) / 2, ys[k], b, 0]] : []));
      for (let k = 1; k < road.length; k++) if (random() < 0.3) wood.push([(road[k - 1][0] + road[k - 1][2]) / 2, ys[k - 1], (road[k][0] + road[k][2]) / 2, ys[k]]);
      for (let k = Math.floor(random() * 4); k > 0; k--) {
        const [x, y] = [half(0, 8), pick([0, half(-2, 2)])];
        const [u, v] = [x + half(-1, 1), y + half(-1.5, 1.5)];
        if (u !== x || v !== y) wood.push([x, y, u, v]);
      }
      const d = drawn(road, wood);
      const ends = d.members.flatMap((m) => [m.a, m.b]).map((id) => level.anchors.find((a) => a.id === id) ?? d.joints.find((j) => j.id === id)!);
      const starts = [...Array.from({ length: 6 }, () => pick(ends)), { x: half(0, 8), y: half(-2, 2) }, ...step(d, folded(ROAD_ONLY), HAND).marks];
      for (const p of starts) {
        const pointer = pick(POINTERS);
        const s = step(d, folded(ROAD_ONLY), from(p.x, p.y), pointer);
        if ((s.id !== 'triangles' && s.id !== 'tops') || /too far apart/.test(s.text)) continue;
        const why = `design ${i} from ${p.x},${p.y}: "${s.text}"`;
        const next = nextMarks(s);
        const named = STUCK.exec(s.text);
        if (!named) {
          // The mark that's next is one that wood can reach from where you are.
          if (next.length !== 1) bad.push(`${why}: ${next.length} marks next`);
          else if (Math.hypot(next[0].x - p.x, next[0].y - p.y) > 2 + 1e-9) bad.push(`${why}: the next mark is out of reach`);
          else seen.next++;
          continue;
        }
        const after = nextMarks(step(d, folded(ROAD_ONLY), HAND, pointer));
        if (next.length) bad.push(`${why}: stuck, but a mark is next`);
        else if (after.length !== 1 || after[0].n !== Number(named[1])) bad.push(`${why}: mark ${named[1]} isn't next once stopped`);
        else if (after[0].x === p.x && after[0].y === p.y) bad.push(`${why}: names the joint you're laying from`);
        else if (s.note !== (hasWood(d) ? clearNote(pointer) : null)) bad.push(`${why}: second line "${s.note}"`);
        else seen[s.id === 'tops' ? 'stuckTops' : 'stuckTriangles']++;
      }
    }
    expect(bad.slice(0, 10), `${bad.length} failures`).toEqual([]);
    expect(seen.next, 'fixture check: starts with a mark next').toBeGreaterThan(200);
    expect(seen.stuckTriangles, 'fixture check: stuck in triangles').toBeGreaterThan(200);
    expect(seen.stuckTops, 'fixture check: stuck in tops').toBeGreaterThan(50);
  });

  /** Do only what the card says, from a piece already started, until it leaves "triangles" and "tops". */
  function follow(d: Design, at: { x: number; y: number } | null): GuideStep['id'] {
    for (let i = 0; i < 60; i++) {
      const s = step(d, folded(ROAD_ONLY), { wood: true, from: at });
      if (s.id !== 'triangles' && s.id !== 'tops') return s.id;
      const named = STUCK.exec(s.text);
      if (named) {
        at = null; // stop, as the card says
        expect(nextMarks(step(d, folded(ROAD_ONLY), HAND)).map((m) => m.n), s.text).toEqual([Number(named[1])]);
        continue;
      }
      expect(s.text, 'none of these starts leads to tops too far apart').not.toMatch(/too far apart/);
      const [mark] = nextMarks(s);
      expect(mark, `something to click at "${s.text}"`).toBeDefined();
      const to = { x: mark.x, y: mark.y };
      if (!at) {
        at = to;
        continue;
      }
      expect(Math.hypot(to.x - at.x, to.y - at.y), 'wood reaches it').toBeLessThanOrEqual(2);
      const after = add(d, [at.x, at.y, to.x, to.y], 'wood');
      at = finishes(d, after) ? null : to; // the wood ends by itself, or the chain goes on
      d = after;
    }
    throw new Error('the card goes round in circles');
  }

  const AWKWARD: [string, Piece[], [number, number]][] = [
    ['a road joint further on', [], [4, 0]],
    ['the far bank', [], [8, 0]],
    ['mid-air', [], [5, 3]],
    ['point 2', [], [1, 1]],
    ['1 again with 1 to 2 laid', [[0, 0, 1, 1]], [0, 0]],
    ['3 again with 3 to 2 laid', [[2, 0, 1, 1]], [2, 0]],
    ['after the second triangle, then the first', [...legs(FOUR.slice(1, 2)), ...legs(FOUR.slice(0, 1))], [2, 0]],
    ['a triangle in the middle first', legs(FOUR.slice(2, 3)), [6, 0]],
    ['a joint too far to be mark 2', [[0, 0, 0.5, 1.5]], [0.5, 1.5]],
    ['your own joint as mark 2', [[0, 0, 1.5, 1]], [0, 0]],
    ['tops, a road joint', legs(FOUR), [2, 0]],
    ['tops, 1 again once 1 and 2 are joined', [...legs(FOUR), T(1)], [1, 1]],
    ['tops, mid-air', legs(FOUR), [6, 3]],
    ['tops, the far bank', legs(FOUR), [8, 0]],
  ];

  it.each(AWKWARD)('AC-M19-18: following only the card gets past the tops from %s', (_, wood, [x, y]) => {
    const d = drawn(FOUR, wood);
    expect(step(d, folded(ROAD_ONLY), from(x, y)).text, 'fixture check: it starts stuck, or one step from it').toMatch(/start at \d|Now click 1\./);
    expect(['test', 'forces', 'retest']).toContain(follow(d, { x, y }));
  });
});

describe('AC-M19-17: the game says when a run was a fold', () => {
  const run = (d: Design) => {
    const game = new Game();
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(d));
    game.startTest();
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    const failure = game.test!.sim.result().failure;
    game.finishTest();
    return { game, result: game.result!, failure, last: game.tour.last! };
  };

  it('AC-M19-17: a fall with nothing broken sets `fell`, and back in Build the card says the road folded', () => {
    for (const d of [ROAD_ONLY, ONE, LOOSE, drawn(FOUR.slice(0, 2))]) {
      const r = run(d);
      expect([r.result.reason, r.failure], 'fixture check: a fall, nothing broke').toEqual(['vehicle_fell', null]);
      expect(r.last.fell).toBe(true);
    }
    const { game } = run(ROAD_ONLY);
    game.leaveResult('back');
    expect(game.tourStep().text).toBe(FOLDED_WOOD);
    // Leaving the level forgets the test.
    game.navigate('levels');
    game.openLevel(1);
    game.navigate('levels');
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(ONE));
    expect(game.tourStep().text).toBe(WOOD);
  });

  it('AC-M19-17: not when a piece broke, stable or not, nor when the bridge held over budget', () => {
    expect(run(ROAD_ONLY).last.fell, 'control: a fold does set it').toBe(true);
    for (const d of [HALF, HALF_LOOSE]) {
      const r = run(d);
      expect(r.failure, 'fixture check: something broke').not.toBeNull();
      expect(r.result.outcome).toBe('lose');
      expect(r.last.fell ?? false).toBe(false);
    }
    const dear = structuredClone(level.reference) as Design;
    for (const [i, [a, b]] of [['A3', 'J1'], ['A3', 'T1'], ['A4', 'J3'], ['A4', 'T4'], ['A1', 'T2'], ['A2', 'T3'], ['T1', 'T3'], ['T2', 'T4']].entries()) {
      dear.members.push({ id: `X${i}`, a, b, material: 'wood' });
    }
    const r = run(dear);
    expect([r.result.outcome, r.result.passed], 'fixture check: held, over budget').toEqual(['win', false]);
    expect(r.last.fell ?? false).toBe(false);
  });
});
