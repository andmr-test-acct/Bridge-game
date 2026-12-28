// Integration: Game (editor + builder state) drawn by drawDesign into a recording context.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { MATERIALS } from '../../src/core/materials';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { DESIGN_COLOURS, drawDesign } from '../../src/render/design-renderer';
import { INK } from '../../src/render/looks';
import { recordingContext } from '../support/fake-canvas';
import { REPO_ROOT } from '../support/repo';

const LEVEL = parseLevelSpec(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m3-builder.json'), 'utf8')));

function draw(game: Game) {
  const camera = new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
  const { ctx, calls } = recordingContext();
  drawDesign(ctx, camera, game);
  const strokes = calls.filter((c) => c.op === 'set:strokeStyle').map((c) => c.args[0]);
  const fills = calls.filter((c) => c.op === 'set:fillStyle').map((c) => c.args[0]);
  return { camera, calls, strokes, fills };
}

describe('drawDesign', () => {
  it('draws each member in its material colour and the build area outline', () => {
    const game = new Game(LEVEL);
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    game.editor.addMember({ x: 2, y: 0 }, { x: 2, y: 1 }, 'wood');
    const { strokes } = draw(game);
    expect(strokes).toContain(MATERIALS.road.colour);
    expect(strokes).toContain(MATERIALS.wood.colour);
    expect(strokes, 'the build area is a thin ink line (AC-M14-06)').toContain(INK);
  });

  it('draws anchors and joints', () => {
    const game = new Game(LEVEL);
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'wood');
    const { fills } = draw(game);
    expect(fills.filter((f) => f === INK), 'an ink triangle for each anchor').toHaveLength(2);
    expect(fills.filter((f) => f === DESIGN_COLOURS.joint), 'a white disc for each joint').toHaveLength(2);
  });

  it('draws an invalid preview in the invalid colour, a valid one in the material colour', () => {
    const game = new Game(LEVEL);
    game.builder.pointerDown({ world: { x: 0, y: 0 }, pxToWorld: 0.02 });
    game.builder.pointerMove({ world: { x: 3, y: 0 }, pxToWorld: 0.02 });
    expect(draw(game).strokes).toContain(DESIGN_COLOURS.invalid);
    game.builder.pointerMove({ world: { x: 1, y: 0 }, pxToWorld: 0.02 });
    expect(draw(game).strokes).not.toContain(DESIGN_COLOURS.invalid);
  });

  it('highlights the selection and shows the mirror axis when mirror is on', () => {
    const game = new Game(LEVEL);
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'wood');
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 1, y: 0 }, pxToWorld: 0.02 });
    game.builder.toggleMirror();
    const { strokes } = draw(game);
    expect(strokes, 'M23 revision (AC-M23-81): purple').toContain('#5a2d82');
    expect(strokes).toContain(DESIGN_COLOURS.mirrorAxis);
  });

  it('draws a dragged joint at its new position', () => {
    const game = new Game(LEVEL);
    game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 0 }, 'wood');
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 1, y: 0 }, pxToWorld: 0.02 });
    game.builder.pointerMove({ world: { x: 1, y: 1 }, pxToWorld: 0.02 });
    const { camera, calls } = draw(game);
    const moved = camera.worldToScreen({ x: 1, y: 1 });
    expect(calls).toContainEqual({ op: 'lineTo', args: [moved.x, moved.y] });
  });
});
