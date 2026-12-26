// The new toolbar (H+ Light): when the returning card offers Select a piece, the line that takes the card's place, and one thing at the bottom
// (AC-M23-85, 86). Logic only: how it looks is toolbar-card.spec.ts. Contract: support/toolbar-words.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { roadOnly, type DesignJson } from '../m17/support/engineer';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { FIX, triangles } from './support/fix';
import { openOn, pressAt, run, SEEN_KEY } from './support/game';
import { say, T, type ToolGame } from './support/toolbar-words';

const LEVELS = ALL_LEVELS as readonly LevelSpec[];
const STEEL = 'stronger-stuff';
const levelOf = (id: string) => LEVELS.find((l) => l.id === id)!;
const wood = triangles(levelOf(STEEL), 1, 'wood');
const steel = triangles(levelOf(STEEL), 1, 'steel');
const TOP = { x: 6, y: 1 };
const OTHER = { x: 8, y: 1 };

const at = (id: string) => {
  const g = openOn(id, { stored: { 'bridge-game.guide': 'done', [SEEN_KEY]: `demo,discovery,mirror,${id}` } });
  return { ...g, game: g.game as ToolGame };
};
/** Tested `n` times, then Back to build from Help me fix it. */
const back = (game: ToolGame, design: DesignJson, n = 2) => {
  for (let i = 0; i < n; i++) expect(run(game, design).passed, 'fixture check').toBe(false);
  game.showFix();
  game.fixBack();
};
/** Level 3 all in wood: a stronger material is the only idea. Select a piece is pressed. */
const picking = (touch = false) => {
  const g = at(STEEL);
  g.game.builder.pointerType = touch ? 'touch' : 'mouse';
  back(g.game, wood);
  g.game.editor.setMemberMaterial('M9', 'steel'); // something to undo; the card stays
  expect(g.game.canPickPiece, 'fixture check: Select a piece is offered').toBe(true);
  g.game.pickPiece();
  return g;
};
const low = (game: ToolGame) => (game.buildLine?.at === 'bottom' ? game.buildLine.text : null);

beforeEach(() => void vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => void vi.useRealTimers());

describe('AC-M23-85: when the card offers Select a piece', () => {
  it('AC-M23-85: only when a stronger material is the tip’s only idea; never beside another idea, or for another tip, on any level', () => {
    const seen = { yes: 0, among: 0, other: 0 };
    const bridges = LEVELS.flatMap((l) => [
      { id: l.id, design: wrongDesign(l, wrongAttempt(l.id)) as DesignJson },
      ...(l.materials.includes('wood') && l.road ? [0.5, 1].map((h) => ({ id: l.id, design: triangles(l, h, 'wood') })) : []),
      ...(l.road ? [{ id: l.id, design: roadOnly(triangles(l, 1, 'wood')) }] : []),
    ]);
    for (const { id, design } of bridges) {
      const { game } = at(id);
      if ([1, 2].map(() => run(game, design)).some((r) => r.passed || r.outcome === 'win')) continue;
      game.showFix();
      expect(game.canPickPiece ?? false, `${id}: not in the strip`).toBe(false);
      game.fixBack();
      const tip = game.fixNote!;
      const only = tip.text === `Try ${FIX.list.stronger}.`;
      expect(game.canPickPiece, `${id}: "${tip.text}"`).toBe(only);
      seen[only ? 'yes' : tip.text.includes(FIX.list.stronger) ? 'among' : 'other']++;
    }
    expect([seen.yes > 0, seen.among > 1, seen.other > 5], `fixture check: ${JSON.stringify(seen)}`).toEqual([true, true, true]);
  });

  /** Level 2 has only wood. This holds and costs too much, and there's nothing cheaper for it to be. */
  const allWood = triangles(levelOf('wider-gap'), 1.5, 'wood', [], true);
  const tested = (id: string, design: DesignJson) => {
    const { game } = at(id);
    expect(run(game, design), 'fixture check: it held and cost too much').toMatchObject({ outcome: 'win', passed: false });
    return game;
  };

  it('AC-M23-42: over budget, the tip names a different shape too, and cheaper materials only when there are some', () => {
    for (const [id, design, text] of [[STEEL, steel, T.dear.cheaper], ['wider-gap', allWood, T.dear.shape]] as const) {
      const game = tested(id, design);
      expect(game.fix!.steps.try, id).toMatchObject({ title: T.dear.title, text });
      game.showFix();
      game.fixBack();
      expect(game.fixNote, `${id}: and on the card`).toEqual({ title: T.dear.title, text });
    }
    expect([T.dear.cheaper, T.dear.shape].filter((t) => /arch|triangle|truss|taller|flatter|curve/i.test(t)), 'it never says which shape').toEqual([]);
  });

  it('AC-M23-46: over budget, Why is about the shape when nothing cheaper would help, and as today when something would', () => {
    for (const [id, design, why] of [[STEEL, steel, T.dear.whyCheaper], ['wider-gap', allWood, T.dear.whyShape]] as const) {
      const { title, text } = tested(id, design).fix!.steps.why;
      expect([title, text], id).toEqual(why);
    }
  });

  it('AC-M23-85: over budget with nothing cheaper, the card has only Got it', () => {
    const { game } = at('wider-gap');
    back(game, allWood, 1);
    expect([game.fixNote!.text, game.canPickPiece]).toEqual([T.dear.shape, false]);
    game.pickPiece();
    expect([!!game.fixNote, game.builder.tool], 'nothing to press').toEqual([true, 'build']);
  });

  it('AC-M23-85: and when the bridge cost too much and something cheaper would help, from the first test; not after a first fall, or once the card has gone', () => {
    const { game } = at(STEEL);
    expect(game.canPickPiece, 'nothing has happened').toBe(false);
    back(game, steel, 1);
    expect([game.fixNote, game.canPickPiece]).toEqual([{ title: T.dear.title, text: T.dear.cheaper }, true]);
    game.closeFixNote();
    expect(game.canPickPiece, 'after Got it').toBe(false);
    const fell = at(STEEL).game;
    back(fell, wood, 1);
    expect([fell.fixNote, fell.canPickPiece], 'a first fall').toEqual([null, false]);
  });
});

describe('AC-M23-85: Select a piece', () => {
  it('AC-M23-85: "Changed to…" is only ever about the change: it goes when you pick another piece or a joint, or let go of the piece', () => {
    const joint = (game: ToolGame) => game.editor.design.joints[0];
    const next: [string, (game: ToolGame) => void][] = [
      ['another piece', (game) => pressAt(game, OTHER)],
      ['a joint', (game) => pressAt(game, joint(game))],
      ['nothing', (game) => game.builder.cancel()],
    ];
    for (const [what, go] of next) {
      const { game } = picking();
      pressAt(game, TOP);
      game.builder.setMaterial('steel');
      expect(low(game), 'fixture check').toBe(say(T.card.changed, { material: 'steel' }));
      const was = game.builder.selection;
      go(game);
      expect(game.builder.selection, `fixture check: ${what}`).not.toEqual(was);
      expect(low(game), what).toBeNull();
    }
  });

  it('AC-M23-85: it closes the card and turns on Select, with nothing picked; pick one, change it, and it says so, for 3 seconds', () => {
    for (const touch of [false, true]) {
      const { game } = picking(touch);
      expect([game.fixNote, game.builder.tool, game.builder.selection, game.analysis.pick, game.fixMarks]).toEqual([null, 'select', null, null, null]);
      expect(low(game)).toBe(say(T.card.ask, { touch }));
      vi.advanceTimersByTime(20_000);
      expect(low(game), 'it waits for you').toBe(say(T.card.ask, { touch }));
      pressAt(game, TOP);
      expect(low(game)).toBe(say(T.line.piece));
      pressAt(game, OTHER);
      expect(low(game), 'another one').toBe(say(T.line.piece));
      game.builder.setMaterial('steel');
      expect(low(game)).toBe(say(T.card.changed, { material: 'steel' }));
      vi.advanceTimersByTime(2_900);
      expect(low(game), 'still there').toBe(say(T.card.changed, { material: 'steel' }));
      vi.advanceTimersByTime(200);
      expect(low(game), 'then gone').toBeNull();
      pressAt(game, TOP);
      expect(low(game), 'for good').toBeNull();
      game.builder.setMaterial('steel');
      expect(low(game)).toBeNull();
    }
  });

  it('AC-M23-85: it goes, for good, with another tool, Undo, Force Analysis or Test, before a change and after it', () => {
    const ways: [string, (g: ToolGame) => void][] = [
      ['Build', (g) => g.builder.setTool('build')],
      ['Erase', (g) => g.builder.setTool('erase')],
      ['Undo', (g) => g.builder.undo()],
      ['Force Analysis', (g) => g.analysis.toggle()],
      ['Test', (g) => g.startTest()],
    ];
    for (const [way, go] of ways)
      for (const step of ['asked', 'picked', 'changed'] as const) {
        const { game } = picking();
        if (step !== 'asked') pressAt(game, TOP);
        if (step === 'changed') game.builder.setMaterial('steel');
        expect(low(game), 'fixture check').not.toBeNull();
        expect(game.editor.canUndo, 'fixture check').toBe(true);
        go(game);
        expect(low(game), `${way}, ${step}`).toBeNull();
        if (way === 'Test') game.resetTest();
        if (way === 'Force Analysis') game.analysis.toggle();
        game.builder.setTool('build');
        game.builder.setTool('select');
        expect(low(game), `${way}, ${step}: for good`).toBeNull();
      }
  });

  it('AC-M23-85: on no level does it pick, mark or name a piece; it uses no hint, changes no star, and adds nothing to undo', () => {
    let pressed = 0;
    for (const l of LEVELS) {
      const g = at(l.id);
      const { game } = g;
      const dear = l.road && l.materials.includes('steel') ? [0.5, 1].map((h) => triangles(l, h, 'steel')) : [];
      for (const design of [wrongDesign(l, wrongAttempt(l.id)) as DesignJson, ...dear]) {
        if ([1, 2].map(() => run(game, design)).some((r) => r.passed)) continue;
        game.showFix();
        game.fixBack();
        if (!game.canPickPiece) continue;
        const now = () => JSON.stringify([game.editor.design, game.editor.canUndo, game.editor.canRedo, game.editor.cost(), game.hintsRevealed(), game.visitAssisted, [...g.data].sort()]);
        const before = now();
        game.pickPiece();
        pressed++;
        expect([game.builder.selection, game.analysis.pick, game.fixMarks, game.focus], l.id).toEqual([null, null, null, null]);
        expect(now(), l.id).toBe(before);
        expect(low(game), l.id).toBe(say(T.card.ask));
      }
    }
    expect(pressed, 'fixture check').toBeGreaterThan(1);
  });
});

describe('AC-M23-86: one thing at the bottom', () => {
  it('AC-M23-86: the result, Help me fix it, the replay, Force Analysis, the card and its line: at most one at every step', () => {
    const { game } = at(STEEL);
    const there = () =>
      Object.entries({
        result: !!game.result && !game.replay && !game.fixStep,
        fix: !!game.fixStep,
        replay: !!game.replay,
        forces: game.analysis.open && !game.result && !game.test,
        card: !!game.fixNote,
        line: low(game) !== null,
      }).flatMap(([k, on]) => (on ? [k] : []));
    const steps: [string, () => void, string[]][] = [
      ['building', () => undefined, []],
      ['a fall', () => void run(game, wood), ['result']],
      ['the replay', () => game.openReplay(), ['replay']],
      ['Help me fix it, from the replay', () => game.showFix(), ['fix']],
      ['Close', () => game.closeFix(), ['result']],
      ['a second fall', () => void run(game, wood), ['result']],
      ['Help me fix it', () => game.showFix(), ['fix']],
      ['Back to build', () => game.fixBack(), ['card']],
      ['Force Analysis', () => game.analysis.toggle(), ['forces']],
      ['closed', () => game.analysis.toggle(), ['card']],
      ['Select a piece', () => game.pickPiece(), ['line']],
      ['a piece', () => pressAt(game, TOP), ['line']],
      ['changed', () => game.builder.setMaterial('steel'), ['line']],
      ['Force Analysis again', () => game.analysis.toggle(), ['forces']],
      ['closed again', () => game.analysis.toggle(), []],
    ];
    expect(game.pickPiece, 'the game has Select a piece').toBeDefined();
    for (const [step, go, want] of steps) {
      go();
      expect(there(), step).toEqual(want);
    }
  });
});
