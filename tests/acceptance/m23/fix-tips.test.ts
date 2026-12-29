// "Help me fix it": a tip is always possible here, and never the answer (AC-M23-42, 43). Every main and world level's wrong attempt, and the bridges in
// "What we measured", each played in the game to its result, twice. Contract: fix-words.test.ts and fix-game.test.ts.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import type { DesignJson } from '../m17/support/engineer';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { answersIn, FIX, listOf, STEPS, triangles } from './support/fix';
import { openOn, run } from './support/game';
import type { FixGame } from './support/fix-game';

const LEVELS = ALL_LEVELS as readonly LevelSpec[];
const levelOf = (id: string) => LEVELS.find((l) => l.id === id)!;
const wrong = (id: string) => wrongDesign(levelOf(id), wrongAttempt(id)) as DesignJson;

const kept = new Map<string, ReturnType<typeof play>>();
/** Tested twice in the game: each fall's words, and the result. Kept, as the same bridges are read by several tests. */
function twice(id: string, design: DesignJson) {
  const key = id + JSON.stringify(design);
  if (!kept.has(key)) kept.set(key, play(id, design));
  return kept.get(key)!;
}
function play(id: string, design: DesignJson) {
  const game = openOn(id).game as FixGame;
  const one = run(game, design);
  const question = game.fix;
  run(game, design);
  return { result: one, question, tip: game.fix };
}
/** What's possible, worked out here from the criterion. */
function possible(level: LevelSpec, design: DesignJson, broke: string | null | undefined): string {
  const road = level.road!.start.y;
  const joined = (id: string) => design.members.some((m) => m.a === id || m.b === id);
  const high = level.materials.includes('cable');
  const spare = level.anchors.some((a) => !joined(a.id) && (a.y < road || (a.y > road && high))) || (level.pierSlots ?? []).some((p) => !design.piers?.includes(p.id));
  const room = level.buildArea.maxY - Math.max(...design.joints.map((j) => j.y), road);
  return listOf(...(broke === 'wood' && level.materials.includes('steel') ? (['stronger'] as const) : []), ...(room >= 0.5 ? (['taller'] as const) : []), ...(spare ? (['support'] as const) : [])) || FIX.list.none;
}

/** Plain triangle bridges 0.5, 1 and 1.5 m high in each material the level has, with and without a pier: main levels 1 to 8, and Railway truss. */
const MEASURED = LEVELS.filter((l) => !['the-canyon', 'last-crossing', 'stone-arch', 'stone-viaduct'].includes(l.id)).flatMap((l) =>
  ['wood', 'steel']
    .filter((m) => (l.materials as readonly string[]).includes(m))
    .flatMap((m) => [0.5, 1, 1.5].filter((h) => h <= l.buildArea.maxY).flatMap((h) => [[], ...(l.pierSlots?.length ? [[l.pierSlots[0].id]] : [])].map((piers) => ({ name: `${l.id}: ${m}, ${h} m${piers.length ? ', a pier' : ''}`, id: l.id, design: triangles(l, h, m, piers) })))),
);
const ALL = [...LEVELS.map((l) => ({ name: `${l.id}: the wrong attempt`, id: l.id, design: wrong(l.id) })), ...MEASURED];

describe('AC-M23-43: a tip is always possible here', () => {
  it('AC-M23-43: (fixture check) 19 wrong attempts and over 40 plain bridges, on every level; most fall, some pass, some only cost too much', () => { // M18d2 revision
    expect(LEVELS).toHaveLength(19); // M18d2 revision
    expect(MEASURED.length).toBeGreaterThan(40);
    const ends = MEASURED.map(({ id, design }) => twice(id, design).result).map((r) => (r.passed ? 'pass' : r.outcome));
    for (const end of ['pass', 'lose', 'win']) expect(ends, end).toContain(end);
    expect(ends.filter((e) => e === 'lose').length).toBeGreaterThan(30);
  });

  it('AC-M23-43: the three written out: all-wood level 3 at full height, level 2 at 0.5 m, level 5’s wrong attempt', () => {
    const tip = (id: string, design: DesignJson) => twice(id, design).tip!.steps.try;
    expect(tip('stronger-stuff', triangles(levelOf('stronger-stuff'), 1, 'wood'))).toMatchObject({ title: FIX.rows.piece[2], text: 'Try a stronger material.' });
    expect(tip('wider-gap', triangles(levelOf('wider-gap'), 0.5, 'wood')).text).toBe('Try a taller bridge or more support.');
    expect(tip('river-crossing', wrong('river-crossing')).text).toBe('Try a stronger material, a taller bridge or more support.');
  });

  it('AC-M23-43: every wrong attempt and measured bridge: the list names all that’s open here, and nothing that isn’t', () => {
    const lists = new Set<string>();
    for (const { name, id, design } of ALL) {
      const { result, tip } = twice(id, design);
      const text = tip?.steps.try.text;
      if (!tip || !text || ![FIX.rows.piece[2], FIX.rows.road[2]].includes(tip.steps.try.title)) continue;
      const list = possible(levelOf(id), design, result.failure?.material);
      lists.add(list);
      expect(text, name).toBe(`Try ${list}.`);
    }
    expect(lists.size, 'fixture check: several different lists').toBeGreaterThanOrEqual(5);
  });

  it('AC-M23-43: never steel on a level without it, a taller bridge with under 0.5 m of room, or support that’s all in use', () => {
    let read = 0;
    for (const { name, id, design } of ALL) {
      const level = levelOf(id);
      const text = twice(id, design).tip?.steps.try.text ?? '';
      if (text) read++;
      if (!(level.materials as readonly string[]).includes('steel')) expect(text, name).not.toContain(FIX.list.stronger);
      if (level.buildArea.maxY - Math.max(0, ...design.joints.map((j) => j.y)) < 0.5) expect(text, name).not.toContain(FIX.list.taller);
      if (id === 'stronger-stuff' || id === 'railway-truss') expect(text, `${name}: only its two ends to build from`).not.toContain(FIX.list.support);
    }
    expect(read, 'fixture check: tips read').toBeGreaterThan(40);
  });

  it('AC-M23-43: when none of the three is possible: "Try a different shape."', () => {
    const l = levelOf('stronger-stuff');
    const low = { ...l, materials: ['road', 'wood'] } as unknown as LevelSpec;
    const game = openOn('stronger-stuff').game as FixGame;
    game.openCustom(low);
    const design = triangles(l, 1, 'wood');
    run(game, design);
    expect(run(game, design).failure?.material, 'fixture check').toBe('wood');
    expect(game.fix!.steps.try.text).toBe(`Try ${FIX.list.none}.`);
  });

  it('AC-M23-43: over budget: cheaper materials only where there are some', () => {
    const steel = triangles(levelOf('stronger-stuff'), 1, 'steel');
    expect(twice('stronger-stuff', steel).question!.steps.try, 'wood is cheaper').toEqual({ title: FIX.budget.title, text: FIX.budget.cheaper, more: null });
    // Level 2 has only wood: triangles above and below hold, and cost too much.
    const both = twice('wider-gap', triangles(levelOf('wider-gap'), 1.5, 'wood', [], true));
    expect([both.result.outcome, both.result.passed, both.result.cost], 'fixture check: as measured').toEqual(['win', false, 4363]);
    expect(both.question!.steps.try.text).toBe(FIX.budget.fewer);
    expect(both.question!.steps.why, 'M23 revision (AC-M23-46)').toMatchObject({ title: FIX.whyShape[0], text: FIX.whyShape[1] });
    // Steel is the only material but road.
    const game = openOn('stronger-stuff').game as FixGame;
    game.openCustom({ ...levelOf('stronger-stuff'), materials: ['road', 'steel'] } as unknown as LevelSpec);
    run(game, steel);
    expect(game.fix!.steps.try.text).toBe(FIX.budget.fewer);
  });
});

describe('AC-M23-42: never the answer', () => {
  it('AC-M23-42: every wrong attempt and measured bridge that gave way: no text on any step, on either fall, gives an exact answer', () => {
    let gaveWay = 0;
    for (const { name, id, design } of ALL) {
      const { result, question, tip } = twice(id, design);
      if (!result.failure || !question || !tip) continue;
      gaveWay++;
      for (const fix of [question, tip]) {
        // Why's text and The physics are today's, word for word (fix-words.test.ts), so they aren't read here.
        const texts = STEPS.flatMap((s) => [fix.steps[s]!.title, s === 'why' ? '' : fix.steps[s]!.text, fix.steps[s]!.more ?? '']);
        expect([...texts, fix.note?.title ?? '', fix.note?.text ?? ''].flatMap(answersIn), name).toEqual([]);
      }
      // The physics names one piece: the one that broke.
      const named = new Set(`${tip.physics!.what} ${tip.physics!.text} ${tip.steps.why.text}`.match(/\b[MJ]\d+\b/g) ?? []);
      expect([...named].filter((x) => x !== result.failure!.memberId), `${name}: other pieces named`).toEqual([]);
    }
    expect(gaveWay, 'fixture check').toBeGreaterThan(40);
  });

  it('AC-M23-45: every wrong attempt and measured bridge: one piece or one support marked, the one that gave way', () => {
    let read = 0;
    for (const { name, id, design } of ALL) {
      const { result, tip } = twice(id, design);
      if (!tip) continue;
      read++;
      const f = result.failure;
      if (tip.rule === 'mechanism') expect(tip.marks!.kind, name).toBe('joints');
      else if (f) expect(tip.marks, name).toEqual({ kind: f.memberId ? 'member' : 'anchor', ids: [f.memberId ?? f.anchorId] });
      else expect(tip.marks, `${name}: it held`).toBeNull();
    }
    expect(read, 'fixture check').toBeGreaterThan(40);
  });
});
