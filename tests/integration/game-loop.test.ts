// Revised 2026-12-16 for M16 (AC-M16-05, AC-M16-07): the reference no longer buys P1 (River crossing's reference buys P2), so the test checks the piers the reference buys.
// Integration: level → editor → simulation → objectives → result → progress and unlocking (M6),
// pier purchase with cost and anchors, and navigation between screens.
import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game';
import { LEVELS } from '../../src/levels';
import { Progress } from '../../src/storage/progress';

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}

/** Run the current test to its end, as the app's frame loop does. */
function runToEnd(game: Game) {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result!;
}

describe('the game loop', () => {
  it('a level’s reference design passes, records stars and unlocks the next level; the result offers Next', () => {
    const store = memory();
    const game = new Game(undefined, new Progress(store, LEVELS.map((l) => l.id)));
    game.navigate('menu');
    expect(game.screen).toBe('menu');
    game.navigate('levels');
    game.openLevel(1);
    expect(game.screen, 'level 2 is locked').toBe('levels');
    game.openLevel(0);
    expect(game.level.id).toBe(LEVELS[0].id);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    const r = runToEnd(game);
    expect(r).toMatchObject({ passed: true, outcome: 'win', banner: null, canGoNext: true });
    expect(r.stars).toBeGreaterThanOrEqual(1);
    expect(r.thresholds).toEqual(LEVELS[0].stars);
    expect(game.progress.stars(LEVELS[0].id)).toBe(r.stars);
    game.leaveResult('next');
    expect(game.level.id).toBe(LEVELS[1].id);
    expect(game.test).toBeNull();

    // A new Progress on the same storage sees it all.
    const again = new Progress(store, LEVELS.map((l) => l.id));
    expect(again.unlocked(LEVELS[1].id)).toBe(true);
    expect(again.best(LEVELS[0].id)?.cost).toBe(r.cost);
    expect(again.last(LEVELS[0].id)?.members).toHaveLength((LEVELS[0].reference as { members: unknown[] }).members.length);
  });

  it('returning from the result restores Force Analysis and the camera, and testing again starts a fresh run', () => {
    const game = new Game();
    let camera = { zoom: 50 };
    game.keeper = { save: () => ({ ...camera }), restore: (c) => (camera = c as typeof camera) };
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    game.analysis.setOpen(true);
    game.analysis.setLoadCase('vehicle');
    game.startTest();
    expect(game.analysis.open).toBe(false);
    camera = { zoom: 99 };
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    game.leaveResult('back'); // Back to build, then Test (Retry was removed by M8 decision 16)
    game.startTest();
    expect(game.test).not.toBeNull();
    expect(game.test!.sim.time).toBe(0);
    expect(camera.zoom).toBe(50);
    expect(game.analysis.open, 'closed again while the new test runs').toBe(false);
    game.resetTest();
    expect(game.analysis).toMatchObject({ open: true, loadCase: 'vehicle' });
  });

  it('keeps the winning visit’s undo history and test camera after returning from Survive', () => {
    const store = memory();
    const progress = new Progress(store, LEVELS.map(level => level.id));
    const game = new Game(undefined, progress);
    let zoom = 50;
    game.keeper = { save: () => zoom, restore: value => { zoom = Number(value); } };
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    game.analysis.setOpen(true);
    progress.recordResult(LEVELS[1].id, { stars: 1, cost: 0, design: game.editor.design });
    const result = runToEnd(game);
    expect(result.passed).toBe(true);
    zoom = 75;

    game.bringBridge.trySurvive();
    expect(game.screen).toBe('destroy');
    zoom = 100;
    // The path used when browser history points back to the Build level.
    game.openLevel(0);
    expect(game.result).toBe(result);
    expect(zoom).toBe(75);

    game.leaveResult('back');
    expect(game.analysis.open).toBe(true);
    expect(zoom).toBe(50);
    expect(game.editor.undo()).toBe(true);
    expect(game.editor.design.members).toHaveLength(0);
  });

  it('a failed run gives 0 stars, a banner, and no Next; it never lowers saved stars', () => {
    const game = new Game();
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    runToEnd(game);
    const stars = game.progress.stars(LEVELS[0].id);
    game.leaveResult('back');
    game.editor.loadDesign(JSON.stringify({ schemaVersion: 1, joints: [], members: [] }));
    const r = runToEnd(game);
    expect(r).toMatchObject({ passed: false, stars: 0, canGoNext: false });
    expect(r.banner).toBe('The car was left hanging off the edge.');
    expect(game.progress.stars(LEVELS[0].id)).toBe(stars);
  });

  it('the river level’s pier: buying adds its cost and an anchor; the reference design (with the pier) passes', () => {
    const game = new Game();
    const river = LEVELS.findIndex((l) => (l.pierSlots?.length ?? 0) > 0);
    for (const l of LEVELS.slice(0, river)) game.progress.recordResult(l.id, { stars: 1, cost: 1, design: game.editor.design });
    game.openLevel(river);
    const slot = game.level.pierSlots![0];
    expect(game.editor.buyPier(slot.id).ok).toBe(true);
    expect(game.editor.cost()).toBe(slot.cost);
    expect(game.editor.anchors().some((a) => a.id === slot.id)).toBe(true);
    game.editor.undo();
    game.editor.loadDesign(JSON.stringify(LEVELS[river].reference));
    const bought = (LEVELS[river].reference as { piers?: string[] }).piers ?? [];
    expect(bought.length, 'the reference buys a pier').toBeGreaterThan(0);
    for (const id of bought) expect(game.editor.isPierBought(id), id).toBe(true);
    expect(runToEnd(game).passed).toBe(true);
  });

  it('the sandbox gives no stars and saves its last design separately; back goes to the menu', () => {
    const store = memory();
    const game = new Game(undefined, new Progress(store, LEVELS.map((l) => l.id)));
    game.openSandbox();
    expect(game.place).toEqual({ kind: 'sandbox' });
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    const fresh = new Game(undefined, new Progress(store, LEVELS.map((l) => l.id)));
    fresh.openSandbox();
    expect(fresh.editor.design.members).toHaveLength(1);
    expect(fresh.levelList().every((l) => l.stars === 0)).toBe(true);
    fresh.back();
    expect(fresh.screen).toBe('menu');
  });

  it('back: Build → level select → menu; a custom level has no place in progress', () => {
    const game = new Game();
    game.openLevel(0);
    game.back();
    expect(game.screen).toBe('levels');
    game.back();
    expect(game.screen).toBe('menu');
    game.openCustom(LEVELS[2]);
    expect(game.place).toEqual({ kind: 'custom' });
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    expect(game.progress.last(LEVELS[2].id)).toBeNull();
  });
});
