// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// Integration (M8): hints, the visit and the confirmation, the guide drawn and snapped to, Load into editor, and the
// result flowing into progress, the result panel's stars and the level list. Real Game, editor, builder, progress and
// simulation; only storage and the canvas are stand-ins.
import { describe, expect, it } from 'vitest';
import type { Vec2 } from '../../src/core/geometry';
import { MATERIALS } from '../../src/core/materials';
import { Game } from '../../src/game';
import { referenceOf } from '../../src/learning/solution';
import { LEVELS_FROZEN as LEVELS } from '../support/m16-frozen';
import { starStates } from '../../src/scoring/stars';
import { Camera } from '../../src/render/camera';
import { DESIGN_COLOURS, drawDesign } from '../../src/render/design-renderer';
import { guideColour } from '../../src/render/looks';
import { GUIDE_DASH, GUIDE_MATCHED_ALPHA, GUIDE_OUTLINE, overlayShapes } from '../../src/render/solution-overlay';
import { PROGRESS_KEY, Progress } from '../../src/storage/progress';
import { recordingContext } from '../support/fake-canvas';
import { byId } from '../support/level-ids';

function memory() {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}
const ids = LEVELS.map((l) => l.id);
const newGame = (store = memory()) => {
  if (!store.getItem(PROGRESS_KEY)) store.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, levels: { [ids[0]]: { stars: 1, best: null, last: null }, [ids[1]]: { stars: 1, best: null, last: null } } }));
  const game = new Game(undefined, new Progress(store, ids));
  return { game, store };
};
const reveal = (g: Game) => {
  g.revealHint();
  if (g.confirm) g.answerConfirm(true);
};
const camera = () => new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
const runToEnd = (g: Game) => {
  g.startTest();
  for (let i = 0; i < 6000 && !g.test!.ended; i++) g.test!.advance(0.25);
  g.finishTest();
  return g.result!;
};

describe('revealing hints and the confirmation', () => {
  it('reveals hints 1 and 2 outright, then asks before hints 3 and 4 until the visit is assisted', () => {
    const { game } = newGame();
    game.openLevel(0);
    game.revealHint();
    game.revealHint();
    expect([game.hintsRevealed(), game.confirm, game.guide]).toEqual([2, null, 'off']);
    game.revealHint();
    expect([game.hintsRevealed(), game.confirm]).toEqual([2, 'partial']);
    game.revealHint(); // a press while asking does nothing more
    expect(game.confirm).toBe('partial');
    game.answerConfirm(true);
    expect([game.hintsRevealed(), game.visitAssisted, game.guide, game.expanded]).toEqual([3, true, 'partial', { partial: true, full: false }]);
    game.revealHint();
    expect([game.hintsRevealed(), game.guide, game.confirm]).toEqual([4, 'full', null]);
    game.revealHint();
    expect(game.hintsRevealed(), 'never past four').toBe(4);
  });

  it('cancelling reveals nothing and leaves the stored profile as it was', () => {
    const { game, store } = newGame();
    game.openLevel(0);
    game.revealHint();
    game.revealHint();
    const before = store.getItem(PROGRESS_KEY);
    game.revealHint();
    game.answerConfirm(false);
    expect([game.hintsRevealed(), game.visitAssisted, game.confirm]).toEqual([2, false, null]);
    expect(store.getItem(PROGRESS_KEY)).toBe(before);
    game.answerConfirm(true); // nothing is asked: nothing happens
    expect(game.visitAssisted).toBe(false);
  });

  it('a Show guide button asks first on an unassisted visit, then toggles freely; hiding keeps the hint expanded', () => {
    const { game } = newGame();
    game.openLevel(0);
    for (let i = 0; i < 4; i++) reveal(game);
    game.navigate('levels');
    game.openLevel(0); // a new visit
    expect([game.visitAssisted, game.guide, game.expanded]).toEqual([false, 'off', { partial: false, full: false }]);
    game.toggleGuide('full');
    expect(game.confirm).toBe('full');
    game.answerConfirm(true);
    expect([game.guide, game.expanded.full, game.visitAssisted]).toEqual(['full', true, true]);
    game.toggleGuide('full');
    expect([game.guide, game.expanded.full]).toEqual(['off', true]);
    game.toggleGuide('partial');
    expect([game.confirm, game.guide], 'no second question').toEqual([null, 'partial']);
  });

  it('does nothing on the sandbox, a level without hints, in Test mode, or off the Build screen', () => {
    const { game } = newGame();
    game.openSandbox();
    expect([game.hintsAvailable, game.hintsRevealed()]).toEqual([false, 0]);
    game.revealHint();
    game.toggleGuide('full');
    expect([game.hintsRevealed(), game.guide, game.confirm]).toEqual([0, 'off', null]);
    game.openLevel(0);
    game.startTest();
    game.revealHint();
    game.toggleGuide('partial');
    expect(game.hintsRevealed()).toBe(0);
    game.resetTest();
    game.navigate('levels');
    game.revealHint();
    expect(game.hintsRevealed()).toBe(0);
  });

  it('starting a test closes an open confirmation', () => {
    const { game } = newGame();
    game.openLevel(0);
    for (let i = 0; i < 3; i++) game.revealHint();
    expect(game.confirm).toBe('partial');
    game.startTest();
    expect([game.confirm, game.visitAssisted]).toEqual([null, false]);
  });

  it('the panel collapses and expands without touching the guide or the visit', () => {
    const { game } = newGame();
    game.openLevel(0);
    for (let i = 0; i < 3; i++) reveal(game);
    game.toggleHints();
    expect([game.hintsCollapsed, game.hintPanelShown, game.guide, game.visitAssisted]).toEqual([true, true, 'partial', true]);
    reveal(game);
    expect(game.hintsCollapsed, 'a new hint expands it').toBe(false);
  });

  it('keeps hints in memory only on a custom level', () => {
    const store = memory();
    const { game } = newGame(store);
    const before = store.getItem(PROGRESS_KEY);
    game.openCustom(LEVELS[0]);
    for (let i = 0; i < 4; i++) reveal(game);
    expect(game.hintsRevealed()).toBe(4);
    expect(store.getItem(PROGRESS_KEY)).toBe(before);
    game.openCustom(LEVELS[0]);
    expect(game.hintsRevealed()).toBe(0);
  });
});

describe('Load into editor', () => {
  it('needs the full guide; replaces the design with the reference, clears selection and placement, and says so', () => {
    const { game } = newGame();
    game.openLevel(1); // Soft ground is open
    game.loadSolution();
    expect(game.editor.design.members, 'no full guide: nothing loaded').toEqual([]);
    for (let i = 0; i < 4; i++) reveal(game);
    game.builder.pointerDown({ world: { x: 0, y: -2 }, pxToWorld: 0.02 });
    expect(game.builder.placing).not.toBeNull();
    game.loadSolution();
    expect(game.builder.placing).toBeNull();
    expect(game.editor.design.origin).toBe('solution');
    expect(game.editor.design.members).toEqual(referenceOf(game.level)!.members);
    expect(game.builder.message?.text).toMatch(/^Solution loaded/);
  });

  it('is saved as the last design at once, so reopening the level brings it back', () => {
    const store = memory();
    const { game } = newGame(store);
    game.openLevel(0);
    for (let i = 0; i < 4; i++) reveal(game);
    game.loadSolution();
    const again = new Game(undefined, new Progress(store, ids));
    again.openLevel(0);
    expect(again.editor.design.origin).toBe('solution');
  });
});

describe('the guide as drawn', () => {
  it('is off until a guide is shown, and off in Test mode, Force Analysis, the result and the replay', () => {
    const { game } = newGame();
    game.openLevel(0);
    expect(overlayShapes(game, camera())).toBeNull();
    for (let i = 0; i < 3; i++) reveal(game);
    expect(overlayShapes(game, camera())!.kind).toBe('partial');
    game.analysis.setOpen(true);
    expect(overlayShapes(game, camera())).toBeNull();
    game.analysis.setOpen(false);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    game.startTest();
    expect(overlayShapes(game, camera())).toBeNull();
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    expect(overlayShapes(game, camera())).toBeNull();
    game.openReplay();
    expect(overlayShapes(game, camera())).toBeNull();
    game.closeReplay();
    game.leaveResult('back');
    expect(overlayShapes(game, camera())!.kind).toBe('partial');
  });

  it('puts the see-through pier in the full guide until it is bought', () => {
    const { game } = newGame();
    game.openCustom(byId(LEVELS, 'river-crossing'));
    for (let i = 0; i < 4; i++) reveal(game);
    expect(overlayShapes(game, camera())!.piers).toEqual(['P1']);
    game.editor.buyPier('P1');
    expect(overlayShapes(game, camera())!.piers).toEqual([]);
  });

  it('draws its dashed lines and rings after your members, anchors and joints, and your building feedback after them', () => {
    const { game } = newGame();
    game.openCustom(LEVELS[0]);
    game.editor.addMember({ x: 0, y: -2 }, { x: 1, y: -1 }, 'wood'); // not on the guide: nothing matches
    for (let i = 0; i < 3; i++) reveal(game);
    game.builder.pointerDown({ world: { x: 0, y: 0 }, pxToWorld: 0.02 });
    game.builder.pointerMove({ world: { x: 1, y: 0 }, pxToWorld: 0.02 });
    const { ctx, calls } = recordingContext();
    drawDesign(ctx, camera(), game);
    const dashed = calls.flatMap((c, i) => (c.op === 'setLineDash' && JSON.stringify(c.args[0]) === JSON.stringify(GUIDE_DASH) ? [i] : []));
    expect(dashed.length, 'each of the five guide members is drawn dashed').toBe(5);
    const first = dashed[0];
    const last = dashed[dashed.length - 1];
    const lastIndexOf = (pred: (c: (typeof calls)[number], i: number) => boolean) => calls.reduce((n, c, i) => (pred(c, i) ? i : n), -1);
    // Your wood member's fill is the first stroke in the wood colour (M14a: outline, then fill, then detail).
    const member = calls.findIndex((c) => c.op === 'set:strokeStyle' && c.args[0] === MATERIALS.wood.colour);
    const joint = lastIndexOf((c) => c.op === 'set:fillStyle' && c.args[0] === DESIGN_COLOURS.joint);
    expect(first, 'after your members').toBeGreaterThan(member);
    expect(first, 'after your joints').toBeGreaterThan(joint);
    const preview = lastIndexOf((c) => c.op === 'set:globalAlpha' && c.args[0] === 0.55);
    expect(preview, 'your placement preview on top of the guide').toBeGreaterThan(last);
    const outline = calls.findIndex((c, i) => c.op === 'set:strokeStyle' && c.args[0] === GUIDE_OUTLINE && i > first);
    const dashColour = calls.findIndex((c, i) => c.op === 'set:strokeStyle' && c.args[0] === MATERIALS.wood.colour && i > outline);
    expect(outline, 'the dark outline').toBeGreaterThan(-1);
    expect(dashColour, 'then the dash in the material colour').toBeGreaterThan(outline);
  });

  it('draws the see-through pier before your members, so it never covers your bridge', () => {
    const { game } = newGame();
    game.openCustom(byId(LEVELS, 'river-crossing'));
    game.editor.addMember({ x: 7, y: -1 }, { x: 9, y: -1 }, 'wood');
    for (let i = 0; i < 4; i++) reveal(game);
    const { ctx, calls } = recordingContext();
    drawDesign(ctx, camera(), game);
    const pier = calls.findIndex((c) => c.op === 'fillRect' && calls[calls.indexOf(c) - 1]?.args[0] === '#9ca3af' && calls[calls.indexOf(c) - 2]?.args[0] === 0.4);
    // Your wood member's fill is the first stroke in the wood colour (M14a: outline, then fill, then detail).
    const member = calls.findIndex((c) => c.op === 'set:strokeStyle' && c.args[0] === MATERIALS.wood.colour);
    expect(pier, 'the see-through pier is drawn').toBeGreaterThan(-1);
    expect(pier).toBeLessThan(member);
  });
});

describe('matching the guide to your bridge', () => {
  it('fades a guide member only when yours is in the same place AND the same material', () => {
    const { game } = newGame();
    game.openCustom(LEVELS[0]);
    for (let i = 0; i < 3; i++) reveal(game);
    const cam = camera();
    const matched = () => overlayShapes(game, cam)!.members.filter((m) => m.matched).map((m) => m.id);
    expect(matched()).toEqual([]);
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'wood'); // M1 is road: the wrong material
    expect(matched()).toEqual([]);
    game.editor.setMemberMaterial('M1', 'road');
    expect(matched()).toEqual(['M1']);
    const m = overlayShapes(game, cam)!.members.find((q) => q.id === 'M1')!;
    expect([m.alpha, m.dash, m.outline.colour, m.colour]).toEqual([GUIDE_MATCHED_ALPHA, [10, 6], GUIDE_OUTLINE, guideColour('road')]);
    game.editor.deleteMember('M1');
    expect(matched()).toEqual([]);
  });

  it('fades a guide joint when one of your joints, an anchor, or a bought pier is within 0.01 m', () => {
    const { game } = newGame();
    game.openCustom(byId(LEVELS, 'river-crossing'));
    for (let i = 0; i < 4; i++) reveal(game);
    const cam = camera();
    const joints = () => overlayShapes(game, cam)!.joints.filter((j) => j.matched).map((j) => j.id);
    expect(joints()).toEqual([]);
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    expect(joints(), 'your joint at J1 (2, 0)').toContain('J1');
    game.editor.addMember({ x: 2, y: 0 }, { x: 4, y: 0 }, 'road');
    expect(joints()).toEqual(['J1', 'J2']);
    game.editor.deleteJoint('J2');
    expect(joints(), 'J1 stays: A1–J1 still ends there').toEqual(['J1']);
  });
});

describe('snapping to the guide', () => {
  const T1: Vec2 = { x: 1, y: 1.5 };
  const at = (world: Vec2) => ({ world, pxToWorld: 1 / 50 });

  it('ends a member exactly on a guide joint within the radius while the guide is drawn, and on the grid otherwise', () => {
    const { game } = newGame();
    game.openCustom(LEVELS[0]);
    game.builder.gridSize = 1; // coarser than the guide joint's spacing, so the two snaps differ
    for (let i = 0; i < 3; i++) reveal(game);
    game.builder.pointerDown(at({ x: 0, y: 0 }));
    game.builder.pointerMove(at({ x: 1.1, y: 1.45 }));
    expect(game.builder.preview?.to).toEqual(T1);
    expect(game.builder.snapTarget, 'a new joint, not an existing one').toBeNull();
    game.analysis.setOpen(true); // the guide isn't drawn, so its joints aren't snap points
    game.builder.pointerMove(at({ x: 1.1, y: 1.45 }));
    expect(game.builder.preview?.to).toEqual({ x: 1, y: 1 });
  });

  it('splits your member where a guide joint lies on its span, so the new joint is connected', () => {
    const { game } = newGame();
    game.openCustom(LEVELS[0]);
    // The guide's top chord meets (2, 1.5)... use the road: a road member of yours from (0, 0) to (2, 0) ends on the guide's J1.
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    for (let i = 0; i < 3; i++) reveal(game);
    const j1 = game.guideJoints().find((p) => p.x === 2 && p.y === 0);
    expect(j1, 'the guide shows J1 at (2, 0)').toBeDefined();
    game.builder.pointerDown(at({ x: 0, y: -2 }));
    game.builder.pointerMove(at({ x: 1.02, y: 0.01 })); // on your road's span, between its ends
    expect(game.builder.snapTarget).toEqual({ kind: 'member', id: 'M1' });
  });

  it('a guide joint off the grid but on your member’s span is the split point, exactly', () => {
    const { game } = newGame();
    game.openCustom(LEVELS[0]);
    game.editor.addMember({ x: 0.5, y: 1 }, { x: 1.5, y: 2 }, 'wood'); // passes through the guide's T1 (1, 1.5)
    for (let i = 0; i < 3; i++) reveal(game);
    game.builder.pointerDown(at({ x: 1, y: 0 }));
    game.builder.pointerMove(at({ x: 1.03, y: 1.5 }));
    expect(game.builder.preview?.to).toEqual(T1);
    expect(game.builder.snapTarget).toEqual({ kind: 'member', id: 'M1' });
    game.builder.pointerDown(at({ x: 1.03, y: 1.5 }));
    const joint = game.editor.design.joints.find((j) => j.x === 1 && j.y === 1.5);
    expect(joint, 'a joint at T1, joining the split halves').toBeDefined();
    expect(game.editor.design.members.filter((m) => m.a === joint!.id || m.b === joint!.id)).toHaveLength(3);
  });
});

describe('a pass flowing into progress, the result panel and the level list', () => {
  const pass = (game: Game) => {
    game.editor.loadDesign(JSON.stringify(game.level.reference));
    return runToEnd(game);
  };

  it('an assisted pass: stars not yet your own are semi-solid; the next level is unlocked; no best design', () => {
    const { game } = newGame(); // the profile already has one star of your own on level 1
    game.openLevel(0);
    for (let i = 0; i < 3; i++) reveal(game);
    const r = pass(game);
    expect(r).toMatchObject({ passed: true, assisted: true, hintsUsed: 3 });
    expect(game.resultStarStates()).toEqual(starStates(1, r.stars));
    expect(game.levelList()[0]).toMatchObject({ stars: r.stars, ownStars: 1, assistedStars: r.stars, hintsUsed: 3, bestCost: null });
    expect(game.levelList()[1].unlocked).toBe(true);
  });

  it('then a pass of your own turns the stars you already have solid', () => {
    const { game } = newGame();
    game.openLevel(0);
    for (let i = 0; i < 3; i++) reveal(game);
    pass(game);
    game.leaveResult('levels');
    game.openLevel(0);
    const r = pass(game);
    expect(r.assisted).toBe(false);
    expect(game.resultStarStates()).toEqual(Array.from({ length: 3 }, (_, k) => (k < r.stars ? 'solid' : 'empty')));
    expect(game.levelList()[0]).toMatchObject({ ownStars: r.stars });
  });

  it('on a custom level the stars are semi-solid after an assisted pass and nothing is saved', () => {
    const store = memory();
    const { game } = newGame(store);
    const before = store.getItem(PROGRESS_KEY);
    game.openCustom(LEVELS[0]);
    for (let i = 0; i < 3; i++) reveal(game);
    const r = pass(game);
    expect(r.assisted).toBe(true);
    expect(game.resultStarStates().includes('assisted')).toBe(true);
    expect(store.getItem(PROGRESS_KEY)).toBe(before);
  });

  it('a sandbox run is never assisted and shows no hints', () => {
    const { game } = newGame();
    game.openSandbox();
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    const r = runToEnd(game);
    expect([r.assisted, r.hintsUsed]).toEqual([false, 0]);
    expect(game.resultStarStates()).toEqual(['empty', 'empty', 'empty']);
  });

  it('the result starts empty before a run', () => {
    const { game } = newGame();
    expect(game.resultStarStates()).toEqual(['empty', 'empty', 'empty']);
  });
});
