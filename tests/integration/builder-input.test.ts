// Integration: BuilderInput (DOM-like events) → Builder (UI state) → Editor (design)
// → cost / HUD model. Runs in Node with fake event targets.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { BuilderInput } from '../../src/ui/builder-input';
import { hudModel } from '../../src/ui/hud';
import { REPO_ROOT } from '../support/repo';

const LEVEL = parseLevelSpec(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8')));

class FakeCanvas extends EventTarget {
  style = { cursor: '' };
  getBoundingClientRect() {
    return { left: 0, top: 0 };
  }
  setPointerCapture() {}
  releasePointerCapture() {}
}

function setup() {
  const canvas = new FakeCanvas();
  const keys = new EventTarget();
  const camera = new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
  const game = new Game(LEVEL);
  new BuilderInput(canvas, keys, game, camera);
  const ev = (type: string, props: Record<string, unknown>) => Object.assign(new Event(type, { cancelable: true }), props);
  const at = (x: number, y: number) => {
    const s = camera.worldToScreen({ x, y });
    return { clientX: s.x, clientY: s.y, pointerId: 1 };
  };
  const pointer = (type: string, x: number, y: number, button = 0) => canvas.dispatchEvent(ev(type, { button, ...at(x, y) }));
  const click = (x: number, y: number) => {
    pointer('pointermove', x, y);
    pointer('pointerdown', x, y);
    pointer('pointerup', x, y);
  };
  const key = (k: string, mods: Record<string, boolean> = {}) => keys.dispatchEvent(ev('keydown', { key: k, code: k === ' ' ? 'Space' : `Key${k.toUpperCase()}`, ...mods }));
  const hud = () => hudModel({ cost: game.editor.cost(), budget: game.level.budget, members: game.editor.design.members.length });
  return { game, camera, pointer, click, key, hud, keys, ev, canvas };
}

describe('BuilderInput + Builder + Editor', () => {
  it('click, click places a member and updates the HUD model', () => {
    const { game, click, hud } = setup();
    game.builder.setMaterial('road');
    click(0, 0);
    expect(game.builder.info().placing).toEqual({ from: { x: 0, y: 0 } });
    click(2, 0);
    expect(game.editor.design.members).toHaveLength(1);
    expect(hud()).toMatchObject({ cost: '$200', members: '1', overBudget: false });
  });

  it('shows an invalid preview with a reason while placing', () => {
    const { game, click, pointer } = setup();
    game.builder.cycleGrid(); // 0.5 m
    click(0, 0);
    pointer('pointermove', 2.5, 0);
    expect(game.builder.info().preview).toEqual({ to: { x: 2.5, y: 0 }, valid: false, reason: 'Max length 2.0 m' });
    click(2.5, 0);
    expect(game.editor.design.members).toHaveLength(0);
    expect(game.builder.message?.text).toBe('Max length 2.0 m');
  });

  it('snaps to an existing joint within 12 px', () => {
    const { game, click } = setup();
    game.builder.cycleGrid();
    game.builder.cycleGrid(); // 0.25 m
    click(0, 0);
    click(2, 0);
    game.builder.cancel(); // ends the chain (AC-M13-07)
    click(2.14, 0.13); // 9.6 px away at 50 px/m
    click(2, 1.5);
    expect(game.editor.design.joints).toHaveLength(3);
  });

  it('starting outside the build area does not start a placement', () => {
    const { game, click } = setup();
    click(-2, 0);
    expect(game.builder.info().placing).toBeNull();
    expect(game.builder.message?.text).toBe('Outside the build area');
  });

  it('ignores left clicks while Space is held (camera pans instead)', () => {
    const { game, click, keys, ev } = setup();
    keys.dispatchEvent(ev('keydown', { key: ' ', code: 'Space' }));
    click(0, 0);
    expect(game.builder.info().placing).toBeNull();
    keys.dispatchEvent(ev('keyup', { key: ' ', code: 'Space' }));
    click(0, 0);
    expect(game.builder.info().placing).not.toBeNull();
  });

  it('ignores right and middle buttons', () => {
    const { game, pointer } = setup();
    pointer('pointerdown', 0, 0, 2);
    pointer('pointerdown', 0, 0, 1);
    expect(game.builder.info().placing).toBeNull();
  });

  it('Esc cancels a placement, then clears a selection', () => {
    const { game, click, key } = setup();
    click(0, 0);
    key('Escape');
    expect(game.builder.info().placing).toBeNull();
    click(0, 0);
    click(1, 0);
    game.builder.setTool('select');
    click(0.5, 0);
    expect(game.builder.info().selection?.kind).toBe('member');
    key('Escape');
    expect(game.builder.info().selection).toBeNull();
  });

  it('select tool: selects members and joints and deletes with Delete/Backspace', () => {
    const { game, click, key } = setup();
    click(0, 0);
    click(1, 0);
    click(2, 0); // the chain goes on from (1, 0) (AC-M13-07)
    game.builder.setTool('select');
    click(0.5, 0);
    key('Delete');
    expect(game.editor.design.members).toHaveLength(1);
    click(1, 0);
    expect(game.builder.info().selection?.kind).toBe('joint');
    key('Backspace');
    expect(game.editor.design.members).toHaveLength(0);
    click(3, 2); // empty space clears selection
    expect(game.builder.info().selection).toBeNull();
  });

  it('canDeleteSelection is true only for a selected member or non-anchor joint', () => {
    const { game, click } = setup();
    click(0, -2);
    click(1, -1);
    expect(game.builder.canDeleteSelection).toBe(false);
    game.builder.setTool('select');
    click(0, -2); // anchor
    expect(game.builder.canDeleteSelection).toBe(false);
    click(0.5, -1.5); // member
    expect(game.builder.canDeleteSelection).toBe(true);
    click(1, -1); // joint
    expect(game.builder.canDeleteSelection).toBe(true);
  });

  it('select tool: drags a joint with grid snap, and reverts an invalid drop with a message', () => {
    const { game, click, pointer } = setup();
    click(0, 0);
    click(1, 0);
    game.builder.setTool('select');
    pointer('pointerdown', 1, 0);
    pointer('pointermove', 1.1, 0.4);
    pointer('pointermove', 1.1, 0.95);
    expect(game.builder.info().selection).toEqual({ kind: 'joint', id: 'J2' });
    expect(game.builder.drag).toMatchObject({ jointId: 'J2', to: { x: 1, y: 1 }, valid: true });
    pointer('pointerup', 1.1, 0.95);
    expect(game.editor.design.joints[1]).toEqual({ id: 'J2', x: 1, y: 1 });

    pointer('pointerdown', 1, 1);
    pointer('pointermove', 3, 1);
    pointer('pointerup', 3, 1);
    expect(game.editor.design.joints[1]).toEqual({ id: 'J2', x: 1, y: 1 });
    expect(game.builder.message?.text).toContain('Max length');
  });

  it('anchors can be selected but not dragged or deleted', () => {
    const { game, click, pointer, key } = setup();
    click(0, -2);
    click(1, -1);
    game.builder.setTool('select');
    pointer('pointerdown', 0, -2);
    pointer('pointermove', -1, 0);
    pointer('pointerup', -1, 0);
    expect(game.builder.drag).toBeNull();
    key('Delete');
    expect(game.editor.design.members).toHaveLength(1);
    expect(game.builder.message?.text).toBe("Anchors can't be deleted");
  });

  it('changing material with a member selected changes that member', () => {
    const { game, click } = setup();
    game.builder.setMaterial('wood');
    click(0, 0);
    click(2, 0);
    game.builder.setTool('select');
    click(1, 0);
    game.builder.setMaterial('road');
    expect(game.editor.design.members[0].material).toBe('road');
  });

  it('keyboard: undo/redo shortcuts, tool and toggle keys', () => {
    const { game, click, key } = setup();
    click(0, 0);
    click(1, 0);
    key('z', { ctrlKey: true });
    expect(game.editor.design.members).toHaveLength(0);
    key('y', { ctrlKey: true });
    expect(game.editor.design.members).toHaveLength(1);
    key('z', { metaKey: true });
    key('z', { metaKey: true, shiftKey: true });
    expect(game.editor.design.members).toHaveLength(1);
    key('v');
    expect(game.builder.tool).toBe('select');
    key('b');
    expect(game.builder.tool).toBe('build');
    key('m');
    expect(game.editor.mirror).toBe(true);
    key('g');
    expect(game.builder.gridSize).toBe(0.25);
  });

  it('undo clears a selection that no longer exists', () => {
    const { game, click } = setup();
    click(0, 0);
    click(1, 0);
    game.builder.setTool('select');
    click(0.5, 0);
    game.builder.undo();
    expect(game.builder.info().selection).toBeNull();
    expect(game.builder.info().canRedo).toBe(true);
  });

  it('loading a new level resets the builder', () => {
    const { game, click } = setup();
    click(0, 0);
    game.loadLevel(LEVEL);
    expect(game.builder.info().placing).toBeNull();
    expect(game.editor.design.members).toHaveLength(0);
  });
});

describe('touch: pointer streams → gesture handling → builder or camera (M12)', () => {
  const touch = (s: ReturnType<typeof setup>, type: string, id: number, x: number, y: number) => {
    const p = s.camera.worldToScreen({ x, y });
    s.canvas.dispatchEvent(s.ev(type, { pointerType: 'touch', pointerId: id, button: 0, clientX: p.x, clientY: p.y }));
  };
  const touchPx = (s: ReturnType<typeof setup>, type: string, id: number, x: number, y: number) =>
    s.canvas.dispatchEvent(s.ev(type, { pointerType: 'touch', pointerId: id, button: 0, clientX: x, clientY: y }));

  it('one finger drags to place a member, with finger-sized snapping', () => {
    const s = setup();
    touch(s, 'pointerdown', 1, 0.3, -2.3); // 21 px from A1 at (0, -2): within the touch radius
    touch(s, 'pointermove', 1, 0.5, -1.5);
    touch(s, 'pointermove', 1, 1, -1);
    touch(s, 'pointerup', 1, 1, -1);
    const d = s.game.editor.design;
    expect(d.members).toHaveLength(1);
    expect(d.members[0].a).toBe('A1');
    expect(s.game.builder.pointerType).toBe('touch');
  });

  it('a second finger aborts the placement and the two fingers pan and zoom the camera', () => {
    const s = setup();
    touch(s, 'pointerdown', 1, 0, -2);
    touch(s, 'pointermove', 1, 1, -1);
    expect(s.game.builder.placing).not.toBeNull();
    touchPx(s, 'pointerdown', 2, 700, 300);
    expect(s.game.builder.placing).toBeNull();
    const first = s.camera.worldToScreen({ x: 1, y: -1 });
    const mid0 = { x: (first.x + 700) / 2, y: (first.y + 300) / 2 };
    const grabbed = s.camera.screenToWorld(mid0);
    const zoom = s.camera.zoom;
    // Spread the fingers to twice the distance around the same midpoint.
    touchPx(s, 'pointermove', 1, 2 * first.x - mid0.x, 2 * first.y - mid0.y);
    touchPx(s, 'pointermove', 2, 2 * 700 - mid0.x, 2 * 300 - mid0.y);
    expect(s.camera.zoom).toBeCloseTo(2 * zoom, 9);
    const back = s.camera.worldToScreen(grabbed);
    expect(back.x).toBeCloseTo(mid0.x, 6);
    expect(back.y).toBeCloseTo(mid0.y, 6);
    // Lifting one finger doesn't resume building; both up ends the gesture.
    touchPx(s, 'pointerup', 2, 700, 300);
    touch(s, 'pointermove', 1, 2, -1);
    expect(s.game.builder.placing).toBeNull();
    touch(s, 'pointerup', 1, 2, -1);
    expect(s.game.editor.design.members).toHaveLength(0);
    // A fresh single touch builds again.
    touch(s, 'pointerdown', 3, 0, -2);
    expect(s.game.builder.placing).not.toBeNull();
  });

  it('in Test mode, one finger edits nothing but two fingers still move the camera', () => {
    const s = setup();
    s.game.editor.addMember({ x: 0, y: -2 }, { x: 2, y: -2 }, 'road');
    s.game.startTest();
    touch(s, 'pointerdown', 1, 1, -2);
    touch(s, 'pointerup', 1, 1, -2);
    expect(s.game.editor.design.members).toHaveLength(1);
    const c = s.camera.snapshot().center;
    touchPx(s, 'pointerdown', 1, 400, 300);
    touchPx(s, 'pointerdown', 2, 500, 300);
    touchPx(s, 'pointermove', 1, 450, 350);
    touchPx(s, 'pointermove', 2, 550, 350);
    expect(s.camera.snapshot().center).not.toEqual(c);
  });

  it('a touch leaving the canvas keeps the snapped point (unlike a mouse leaving)', () => {
    const s = setup();
    touch(s, 'pointerdown', 1, 0, -2);
    s.canvas.dispatchEvent(s.ev('pointerleave', { pointerType: 'touch' }));
    expect(s.game.builder.placing).not.toBeNull();
  });
});
