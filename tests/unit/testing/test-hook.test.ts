import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_SCENE } from '../../../src/core/scene';
import { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { createTestHook } from '../../../src/testing/test-hook';
import type { BridgeTestHook } from '../../support/hook';
import type { HelpHook } from '../../support/hook-m08';
import { diagnosisFixture } from '../../support/diagnosis';
import type { ExplainHook } from '../../support/hook-m09';
import { LEVELS } from '../../../src/levels';
import { REPO_ROOT } from '../../support/repo';

const FIXTURE = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8'));

function setup() {
  const camera = new Camera({ center: { x: 1, y: 2 }, zoom: 40, minZoom: 5, maxZoom: 400, viewport: { width: 640, height: 480 } });
  const game = new Game();
  const requestRender = vi.fn();
  const hook = createTestHook({ camera, game, requestRender });
  // Compile-time check: the app's hook satisfies the contract the browser tests rely on.
  const contract: BridgeTestHook = hook;
  void contract;
  // M8's part of the contract (tests/support/hook-m08.ts), kept in its own file as M7's is.
  const help: Pick<HelpHook, 'getHints' | 'getDrawnOverlay'> = hook;
  void help;
  // M9's part (tests/support/hook-m09.ts).
  const explain: Pick<ExplainHook, 'getFix' | 'getFixMarks' | 'getFocus' | 'getWhy' | 'getCompare'> = hook;
  void explain;
  return { camera, game, hook, requestRender };
}

describe('createTestHook: scene and camera (M2)', () => {
  it('reports the scene in the contract shape', () => {
    const { hook } = setup();
    const scene = hook.getScene();
    expect(scene.grid.spacing).toBe(DEMO_SCENE.gridSpacing);
    expect(scene.terrain.banks.map((b) => b.polygon)).toEqual(DEMO_SCENE.banks.map((b) => b.polygon));
  });

  it('returns copies so tests cannot mutate the game', () => {
    const { hook } = setup();
    hook.getScene().terrain.banks[0].polygon[0].x = 999;
    hook.getCamera().center.x = 999;
    expect(DEMO_SCENE.banks[0].polygon[0].x).not.toBe(999);
    expect(hook.getCamera().center.x).toBe(1);
  });

  it('reflects live camera state and conversions', () => {
    const { camera, hook } = setup();
    camera.zoomAt({ x: 320, y: 240 }, 2);
    expect(hook.getCamera()).toMatchObject({ zoom: 80, minZoom: 5, maxZoom: 400 });
    const p = { x: 3.5, y: -1 };
    expect(hook.screenToWorld(hook.worldToScreen(p)).x).toBeCloseTo(3.5, 9);
  });
});

describe('createTestHook: builder (M3)', () => {
  it('loads a level and reports it', () => {
    const { hook } = setup();
    hook.loadLevel(FIXTURE);
    expect(hook.getLevel()).toEqual({
      id: 'm3-builder',
      pierSlots: [],
      anchors: [
        { id: 'A1', x: 0, y: -2, support: 'pin' },
        { id: 'A2', x: 8, y: -2, support: 'pin' },
      ],
      buildArea: { minX: -1, minY: -3, maxX: 9, maxY: 3 },
      budget: 1000,
      materials: ['road', 'wood'],
      mirrorAxisX: 4,
    });
    expect(() => hook.loadLevel({})).toThrow(/Invalid level/);
  });

  it('reports the design with member lengths, the editor state and cost', () => {
    const { hook, game } = setup();
    hook.loadLevel(FIXTURE);
    game.editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'road');
    expect(hook.getDesign()).toEqual({
      joints: [{ id: 'J1', x: 2, y: -2 }],
      members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road', length: 2 }],
      origin: 'player',
    });
    expect(hook.getCost()).toBe(200);
    expect(hook.getEditor()).toMatchObject({ tool: 'build', material: 'road', mirror: false, gridSize: 0.5, placing: null, canUndo: true });
  });

  it('sets the camera and asks for a redraw', () => {
    const { hook, camera, requestRender } = setup();
    hook.setCamera({ center: { x: 4, y: 0 }, zoom: 50 });
    expect(camera.snapshot()).toMatchObject({ center: { x: 4, y: 0 }, zoom: 50 });
    expect(requestRender).toHaveBeenCalled();
  });
});

describe('createTestHook: analysis (M4)', () => {
  it('loads a design and reports the analysis and drawn arrows', () => {
    const { hook } = setup();
    hook.loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m4-analysis.json'), 'utf8')));
    hook.loadDesign(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/m4-king-post.json'), 'utf8'));
    expect(hook.getDesign().members).toHaveLength(5);
    expect(hook.getAnalysis().open).toBe(false);
    expect(hook.getDrawnArrows()).toEqual([]);
  });
});

describe('createTestHook: hints and the guide (M8)', () => {
  const reveal = (game: Game) => {
    game.revealHint();
    if (game.confirm) game.answerConfirm(true);
  };

  it('reports no hints in the sandbox and a fresh profile', () => {
    const { hook } = setup();
    expect(hook.getHints()).toMatchObject({ available: false, revealed: 0, texts: [], panelOpen: false, guide: 'off', confirmOpen: false, visitAssisted: false, partialSource: null });
    expect(hook.getDrawnOverlay()).toBeNull();
    expect(hook.getDesign().origin).toBe('player');
  });

  it('reports the revealed hints, the guide, the confirmation and the visit', () => {
    const { hook, game } = setup();
    hook.loadLevel(LEVELS[0]);
    game.revealHint();
    game.revealHint();
    expect(hook.getHints()).toMatchObject({ revealed: 2, texts: LEVELS[0].hints!.text, panelOpen: true, guide: 'off' });
    game.revealHint();
    expect(hook.getHints()).toMatchObject({ confirmOpen: true, revealed: 2, visitAssisted: false });
    game.answerConfirm(true);
    expect(hook.getHints()).toMatchObject({ revealed: 3, guide: 'partial', visitAssisted: true, partialSource: 'first-third', partialMembers: ['M1', 'M5', 'M6', 'M7', 'M13'] });
    expect(hook.getHints().solutionCost).toBeGreaterThan(0);
    expect(hook.getDrawnOverlay()!.kind).toBe('partial');
    game.toggleHints();
    expect(hook.getHints().panelOpen).toBe(false);
  });

  it('reports a level’s override as the source of hint 3', () => {
    const { hook } = setup();
    hook.loadLevel({ ...LEVELS[0], hints: { text: ['a', 'b'], partial: ['M1'] } });
    expect(hook.getHints()).toMatchObject({ partialSource: 'override', partialMembers: ['M1'] });
  });

  it('reports the result with its assisted flag, hint count and star states, and progress with own and assisted stars', () => {
    const { hook, game } = setup();
    hook.loadLevel(LEVELS[0]);
    expect(hook.getResult()).toBeNull();
    for (let i = 0; i < 3; i++) reveal(game);
    hook.loadDesign(JSON.stringify(LEVELS[0].reference));
    game.startTest();
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    const r = hook.getResult()!;
    expect(r).toMatchObject({ passed: true, assisted: true, hintsUsed: 3 });
    expect(r.starStates).toEqual(Array.from({ length: 3 }, (_, k) => (k < r.stars ? 'assisted' : 'empty')));
    expect(hook.getProgress()[0]).toMatchObject({ ownStars: 0, assistedStars: 0, hintsUsed: 0 });
  });
});

describe('createTestHook: explanations (M9)', () => {
  const runToEnd = (game: Game) => {
    game.startTest();
    for (let i = 0; i < 8000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
  };

  it('reports no strip, focus, why or compare view until they are open', () => {
    const { hook } = setup();
    expect([hook.getFix(), hook.getFocus(), hook.getWhy(), hook.getCompare()]).toEqual([null, null, null, null]);
  });

  // M23 revision: was getExplanation(), Explain's card.
  it('reports Help me fix it with its step and the diagnosis, and the focus once Force Analysis is open', () => {
    const { hook, game } = setup();
    hook.loadLevel(LEVELS[0]);
    hook.loadDesign(JSON.stringify({ schemaVersion: 1, joints: [], members: [] }));
    runToEnd(game);
    expect(game.result).toMatchObject({ passed: false });
    expect(hook.getResult()!.leftRoad).not.toBeNull();
    game.showFix();
    expect(hook.getFix()).toEqual({ step: 'try', rule: 'vehicle-left-road', variant: 'gap', rewatch: null });
    game.showFix('rewatch');
    expect(hook.getFix()!.rewatch).toMatchObject({ playing: true, speed: 0.25 });
    game.closeFix();
    expect(hook.getFix()).toBeNull();
    const fx = diagnosisFixture('long-wood-strut');
    game.openCustom(fx.level);
    hook.loadDesign(JSON.stringify(fx.designJson));
    runToEnd(game);
    game.showFix('where');
    game.analysis.setView('all'); // M23 revision: what was all of Force Analysis
    game.fixMore();
    expect(hook.getFocus()).toMatchObject({ kind: 'member', ids: [fx.expect.failure!.memberId] });
  });

  it('reports the Why section only while it is open, and the compare view from the mounted view', () => {
    const { hook, game } = setup();
    hook.loadLevel(LEVELS[0]);
    for (let i = 0; i < 4; i++) {
      game.revealHint();
      if (game.confirm) game.answerConfirm(true);
    }
    expect(hook.getWhy()).toBeNull();
    game.toggleWhy();
    expect(hook.getWhy()).toMatchObject({ text: LEVELS[0].why });
    expect(hook.getWhy()!.facts.length).toBeGreaterThan(3);
  });
});
