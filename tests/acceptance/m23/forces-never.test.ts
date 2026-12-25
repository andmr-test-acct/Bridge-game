// It never gives the answer (AC-M23-73): over every level's wrong attempt, main and world, on an estimate and from the test, in the first two views. And
// using it costs nothing. Logic only. The words elsewhere that explained the old colours (AC-M23-71) are here too. Contract: support/forces.ts, slice B.
import { describe, expect, it } from 'vitest';
import { FIX_WORDS } from '../../../src/learning/fix-words';
import { guideStep } from '../../../src/learning/guide';
import { analyseDesign } from '../../../src/physics/static/analyse';
import type { DesignJson } from '../m17/support/engineer';
import { answersIn, FIX, triangles } from './support/fix';
import { at, leave, LEVELS, levelOf, opened, openFromTest, pick, said, STEEL, W, wood, wrong, type ForcesGame } from './support/forces';

const forces = (g: ForcesGame) => g.analysis.forces()!;
/** Anything that gives the answer: Help me fix it's rules, and these for a strip that shows the whole bridge. */
const gives = (texts: readonly string[]): string[] => {
  // "Near its limit" is in the key, and stone's own sentence names stone: neither says which piece, or what to use.
  const read = texts.map((t) => t.replace(W.pull.stone, '').replace(W.pull.none[1], ''));
  const more: Record<string, RegExp> = {
    'a material': /\b(steel|wood|cable|stone)\b/i,
    'a piece’s or a joint’s name': /\b[A-Z]{1,2}\d+\b/,
    'other pieces': /\b(pieces|others|members|hardest|weakest|next piece)\b/i,
    'what to do': /\b(try|make|add|swap|change|replace|use|stronger|taller|thicker|shorter)\b/i,
  };
  return read.flatMap((t) => [...answersIn(t), ...Object.entries(more).flatMap(([k, re]) => (re.test(t) ? [`${k}: "${t}"`] : []))]);
};

describe('AC-M23-73: never the answer', () => {
  it('AC-M23-73: (fixture check) the rules find a count, a name, a material and advice, and let the approved words through', () => {
    for (const bad of ['Four pieces are near their limit', '3 pieces near their limit', 'Two others are near their limit', 'The hardest piece: 132%', 'M24 is at 132%', 'Make it steel', 'Try a taller bridge', 'This wood piece is weak', 'Look at the next piece']) expect(gives([bad]), bad).not.toEqual([]);
    const all = [W.hard.none.mouse, W.hard.none.touch, W.hard.none.title, W.hard.piece, W.hard.estimate, W.hard.over, W.hard.test, ...W.hard.broke, ...W.hard.support, ...W.loose, ...W.pull.none, ...W.pull.compression, ...W.pull.tension, `${W.pull.tension[1]} ${W.pull.stone}`, ...Object.values(W.hard.key), ...Object.values(W.pull.key)];
    expect(gives(all)).toEqual([]);
  });

  for (const l of LEVELS)
    it(`AC-M23-73: ${l.id}: opened from the toolbar nothing is picked; no text, for any piece in either view, counts, names, or says what to change`, () => {
      const design = wrong(l.id);
      const estimate = analyseDesign(l, design as never, { loadCase: 'envelope' });
      const read: string[] = [];
      const look = (game: ForcesGame) => {
        for (const view of ['hard', 'pull'] as const) {
          game.analysis.setView(view);
          read.push(...said(game));
          for (const m of design.members) {
            pick(game, m.id);
            leave(game);
            expect(forces(game).moving || forces(game).picked?.id === m.id, m.id).toBe(true);
            read.push(...said(game));
          }
        }
      };
      const { game } = opened(l.id, design);
      expect(forces(game).picked).toBeNull();
      look(game);
      const bridge = JSON.stringify(game.editor.design);
      expect(bridge).toBe(JSON.stringify({ ...JSON.parse(bridge), members: design.members }));
      const again = at(l.id).game;
      const { failure } = openFromTest(again, design);
      // Only what gave way is ever picked for you.
      expect([null, failure?.memberId ?? failure?.anchorId ?? null]).toContain(forces(again).picked?.id ?? null);
      look(again);
      expect(read.length, 'fixture check').toBeGreaterThan(design.members.length * 8 - 1);
      expect([...new Set(read)].filter((t) => estimate.stable || ![W.moving.title, W.moving.one].includes(t)).filter((t) => !/ringed joint/.test(t)).flatMap((t) => gives([t]))).toEqual([]);
    });

  it('AC-M23-73: opening, picking and changing view change nothing: the bridge, Undo, the cost, the save, the hints, or the stars of the next pass', () => {
    const g = at(STEEL);
    const { game, data } = g;
    const good = structuredClone(levelOf(STEEL).reference) as unknown as DesignJson & { origin?: string };
    delete good.origin;
    game.editor.restore(good as never);
    const saved = () => JSON.stringify([...data].filter(([k]) => k !== 'bridge-game.forces').sort());
    const now = () => JSON.stringify([game.editor.design, game.editor.canUndo, game.editor.canRedo, game.editor.cost(), game.hintsRevealed(), game.visitAssisted, saved()]);
    const before = now();
    game.analysis.toggle();
    for (const view of ['pull', 'all', 'hard'] as const) {
      game.analysis.setView(view);
      for (const m of good.members.slice(0, 6)) pick(game, m.id);
      expect(now(), view).toBe(before);
    }
    game.analysis.toggle();
    expect(now(), 'closed').toBe(before);
    game.startTest();
    for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    expect(game.result, 'a pass of your own').toMatchObject({ passed: true, assisted: false, hintsUsed: 0 });
  });
});

describe('AC-M23-71: nothing explains the old colours', () => {
  it('AC-M23-71: Level 1’s guide, with Force Analysis open', () => {
    const design = triangles(levelOf('first-crossing'), 1, 'wood') as never;
    for (const pointer of ['mouse', 'touch'] as const) expect(guideStep(design, null, false, pointer, { analysing: true })).toMatchObject({ id: 'forces', text: W.elsewhere.guide[pointer] });
  });

  it('AC-M23-71: Where, when it cost too much; and level 3’s second hint’s Why?', () => {
    expect(FIX_WORDS.where.budget).toEqual(W.elsewhere.budget);
    const hint = JSON.stringify(levelOf(STEEL).hints);
    expect(hint).toContain(W.elsewhere.level3);
    expect(hint).not.toMatch(/darkest/i);
    // Its number is still true.
    const worst = Math.max(...Object.values(analyseDesign(levelOf(STEEL), wood as never, { loadCase: 'envelope' }).members).map((m) => m.utilisation));
    expect(Math.round(100 * worst)).toBe(132);
    expect(FIX.where.piece[1], 'Where’s own words stay').toContain('Force Analysis');
  });

  it('AC-M23-71: and no other text of a level, or of the guide or Help me fix it, explains them', () => {
    const texts = JSON.stringify([LEVELS.map((l) => [l.description, l.hints, l.why]), FIX_WORDS]);
    expect(texts.length, 'fixture check').toBeGreaterThan(5000);
    expect(texts.match(/[^".]*\b(darke(r|st)|pale(r|st)?)\b[^".]*/gi) ?? []).toEqual([]);
  });
});
