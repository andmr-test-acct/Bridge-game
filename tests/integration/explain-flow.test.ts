// Revised 2026-12-25 (M23, Help me fix it; the user agreed): Help me fix it takes the place of Explain, its side panel and See it. The game's own rules
// for it are tests/acceptance/m23/fix-game.test.ts's; this is the way through them, and into Force Analysis.
// Integration (M9): a failed test → diagnose → Help me fix it, into Force Analysis, the focus and how
// it clears, "Why this works" and the highlights on the guide, and the compare view following Force Analysis. Real Game,
// editor, builder, simulation and static solver; no DOM.
import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game';
import { LEVELS } from '../../src/levels';
import { Camera } from '../../src/render/camera';
import { overlayShapes } from '../../src/render/solution-overlay';
import { Progress } from '../../src/storage/progress';
import { diagnosisFixture, heavierEnd, failureS, playOut, type FixtureName } from '../support/diagnosis';

const camera = () => new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
const runToEnd = (g: Game) => {
  g.startTest();
  for (let i = 0; i < 8000 && !g.test!.ended; i++) g.test!.advance(0.25);
  g.finishTest();
  return g.result!;
};
/** A game with a fixture's level open as a custom level, its design loaded and tested to a loss. */
function failed(name: FixtureName) {
  const fx = diagnosisFixture(name);
  const game = new Game();
  game.analysis.setView('all'); // M23 revision: what was all of Force Analysis
  game.openCustom(fx.level);
  game.editor.loadDesign(JSON.stringify(fx.designJson));
  const r = runToEnd(game);
  expect(r.passed, `fixture check: ${name} fails`).toBe(false);
  return { fx, game };
}
const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const withFullGuide = () => {
  const game = new Game(undefined, new Progress(memory(), LEVELS.map((l) => l.id)));
  game.openLevel(0);
  for (let i = 0; i < 4; i++) {
    game.revealHint();
    if (game.confirm) game.answerConfirm(true);
  }
  expect(game.guide).toBe('full');
  return game;
};

describe('Help me fix it', () => {
  it('is offered after a loss, and not after a pass', () => {
    const { game } = failed('long-wood-strut');
    expect(game.canFix).toBe(true);
    const passing = new Game();
    passing.openCustom(LEVELS[0]);
    passing.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    expect(runToEnd(passing).passed).toBe(true);
    expect(passing.canFix).toBe(false);
    passing.showFix();
    expect(passing.fixStep).toBeNull();
  });

  it('opens on the last test’s diagnosis, the same for as long as its result is up; Close closes it', () => {
    const { game } = failed('long-wood-strut');
    game.showFix();
    const { fix } = game;
    expect(fix!.rule).toBe('buckling');
    game.showFix('why');
    expect(game.fix).toBe(fix);
    game.closeFix();
    expect(game.fixStep).toBeNull();
    expect(game.result).not.toBeNull();
  });

  it('closes on every way back to Build, a new test, and leaving the level', () => {
    const { game } = failed('long-wood-strut');
    game.showFix();
    game.leaveResult('back');
    expect(game.fixStep, 'Back to build').toBeNull();
    runToEnd(game);
    game.showFix();
    game.fixBack();
    expect(game.fixStep, 'its own Back to build').toBeNull();
    game.startTest();
    expect([game.fixStep, game.fixNote], 'a new test').toEqual([null, null]);
    game.resetTest();
    runToEnd(game);
    game.showFix();
    game.navigate('menu');
    expect(game.fixStep, 'leaving the level').toBeNull();
  });
});

describe('Open Force Analysis', () => {
  const open = (game: Game) => {
    game.showFix('where');
    game.fixMore();
  };

  it('a member failure: Force Analysis at the failure position, the Select tool, the heavier end’s joint, the member in focus', () => {
    const { fx, game } = failed('long-wood-strut');
    const played = playOut(fx.level, fx.design);
    const s = failureS(fx.level, fx.design, played.result)!;
    open(game);
    expect(game.test).toBeNull();
    expect(game.analysis.open).toBe(true);
    expect(game.analysis.loadCase).toBe('vehicle');
    expect(game.analysis.vehiclePosition).toBeCloseTo(s, 9);
    expect(game.builder.tool).toBe('select');
    expect(game.builder.selection).toEqual({ kind: 'joint', id: heavierEnd(fx.level, fx.design, played.result.failure!.memberId!, s) });
    expect(game.focus).toEqual({ kind: 'member', ids: [played.result.failure!.memberId] });
    expect(game.frameRequest!.length, 'and the camera is asked to frame it (AC-M13-17)').toBeGreaterThan(1);
  });

  it('a gap has no way into it: Where marks it on the result, and pressing on does nothing', () => {
    const { game } = failed('deck-gap');
    open(game);
    expect([game.fixStep, game.fix!.marks!.kind, game.analysis.open, game.focus]).toEqual(['where', 'gap', false, null]);
    expect(game.test).not.toBeNull();
  });

  it('a timeout: Force Analysis on the worst case, with no focus', () => {
    const { game } = failed('timeout');
    open(game);
    expect(game.analysis.loadCase).toBe('envelope');
    expect(game.analysis.open).toBe(true);
    expect(game.focus).toBeNull();
  });

  it('the focus clears with closing Force Analysis, with an edit, with selecting something else, and with Esc, a test or leaving', () => {
    const marked = () => {
      const { game } = failed('long-wood-strut');
      open(game);
      expect(game.focus).not.toBeNull();
      return game;
    };
    let g = marked();
    g.analysis.toggle();
    expect(g.focus, 'Force Analysis closed').toBeNull();

    g = marked();
    g.editor.deleteMember(g.editor.design.members[0].id);
    expect(g.focus, 'an edit').toBeNull();

    g = marked();
    g.builder.selection = null;
    g.builder.cancel(); // a builder change that selects something else (nothing)
    expect(g.focus, 'selecting something else').toBeNull();

    g = marked();
    g.clearFocus();
    expect(g.focus, 'Esc').toBeNull();

    g = marked();
    g.startTest();
    expect(g.focus, 'a test').toBeNull();

    g = marked();
    g.openCustom(LEVELS[0]);
    expect(g.focus, 'leaving the level').toBeNull();
  });

  it('does nothing while the strip is closed', () => {
    const { game } = failed('long-wood-strut');
    game.fixMore();
    expect(game.test).not.toBeNull();
  });
});

describe('Why this works and the guide’s highlights', () => {
  it('is offered with the full guide on, and a level with a why; opening it highlights the facts’ members on the guide', () => {
    const game = withFullGuide();
    expect(game.whyAvailable).toBe(true);
    expect(game.whyOpen).toBe(false);
    expect(overlayShapes(game, camera())!.members.every((m) => !m.highlighted && m.halo === null)).toBe(true);
    game.toggleWhy();
    const facts = game.why()!;
    const o = overlayShapes(game, camera())!;
    expect(o.members.filter((m) => m.highlighted).map((m) => m.id).sort()).toEqual([...facts.highlighted.members].sort());
    for (const m of o.members.filter((q) => q.highlighted)) expect(m.halo!.width).toBe(m.outline.width + 6);
    game.toggleWhy();
    expect(overlayShapes(game, camera())!.members.some((m) => m.highlighted)).toBe(false);
  });

  it('a highlighted member you have built keeps its full alpha and stays matched', () => {
    const game = withFullGuide();
    game.loadSolution();
    expect(game.guide, 'Load into editor turns the guide off (AC-M13-22)').toBe('off');
    game.toggleGuide('full');
    expect(overlayShapes(game, camera())!.members.every((m) => m.matched && m.alpha === 0.25)).toBe(true);
    game.toggleWhy();
    const o = overlayShapes(game, camera())!;
    for (const m of o.members) {
      expect(m.matched).toBe(true);
      expect(m.alpha).toBe(m.highlighted ? 0.9 : 0.25);
    }
  });

  it('a soil anchor named as the highest load is ringed', () => {
    const game = new Game(undefined, new Progress(memory(), LEVELS.map((l) => l.id)));
    game.openCustom({ ...LEVELS[1], id: 'soil-why' });
    for (let i = 0; i < 4; i++) {
      game.revealHint();
      if (game.confirm) game.answerConfirm(true);
    }
    game.toggleWhy();
    const o = overlayShapes(game, camera())!;
    expect(o.anchors).toEqual(game.why()!.highlighted.anchors);
  });

  it('is not offered without the full guide, on a level without a why, or in the sandbox, and hiding the guide collapses it', () => {
    const game = withFullGuide();
    game.toggleWhy();
    expect(game.whyOpen).toBe(true);
    game.toggleGuide('partial');
    expect([game.whyAvailable, game.whyOpen]).toEqual([false, false]);
    game.toggleWhy();
    expect(game.whyOpen).toBe(false);

    const plain = new Game();
    plain.openCustom({ ...LEVELS[0], why: undefined, id: 'no-why' });
    expect(plain.whyAvailable).toBe(false);
    plain.openSandbox();
    expect(plain.whyAvailable).toBe(false);
  });
});

describe('the compare view', () => {
  it('opens Force Analysis, follows its load case and slider, and puts both vehicles’ front wheels at the same x', () => {
    const game = withFullGuide();
    game.editor.loadDesign(JSON.stringify(diagnosisFixture('long-wood-strut').designJson));
    game.toggleWhy();
    game.openCompare();
    expect(game.compareOpen).toBe(true);
    expect(game.analysis.open).toBe(true);
    game.analysis.setLoadCase('vehicle');
    game.analysis.setPosition(0.4);
    const v = game.compareData()!;
    expect(v.loadCase).toBe('vehicle');
    expect(Math.abs(v.mine.vehicle!.frontX - v.solution.vehicle!.frontX)).toBeLessThan(0.001);
    game.analysis.setLoadCase('self-weight');
    expect([game.compareData()!.mine.vehicle, game.compareData()!.solution.vehicle]).toEqual([null, null]);
    game.analysis.setLoadCase('envelope');
    expect(game.compareData()!.mine.critical).not.toBeNull();
    expect(game.compareData()!.solution.critical).not.toBeNull();
  });

  it('closing restores Force Analysis as it was and collapses Why; it also closes on a test, leaving the level and hiding the guide', () => {
    const game = withFullGuide();
    game.toggleWhy();
    game.openCompare();
    game.closeCompare();
    expect([game.compareOpen, game.analysis.open, game.whyOpen]).toEqual([false, false, false]);

    game.toggleWhy();
    game.openCompare();
    game.toggleGuide('full');
    expect(game.compareOpen, 'hiding the guide').toBe(false);

    game.toggleGuide('full');
    game.toggleWhy();
    game.openCompare();
    game.startTest();
    expect(game.compareOpen, 'starting a test').toBe(false);
    game.resetTest();

    game.toggleGuide('full');
    game.toggleWhy();
    game.openCompare();
    game.navigate('levels');
    expect(game.compareOpen, 'leaving the level').toBe(false);
    expect(game.compareData()).toBeNull();
  });

  it('is only offered with Why this works available', () => {
    const game = new Game();
    game.openCustom(LEVELS[0]);
    game.openCompare();
    expect(game.compareOpen).toBe(false);
  });
});
