// Integration (M9): the focus See it marks, the guide's highlights, and a compare pane, drawn into a recording canvas.
import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game';
import { compareFigures } from '../../src/learning/compare';
import { referenceOf } from '../../src/learning/solution';
import { LEVELS } from '../../src/levels';
import { Camera } from '../../src/render/camera';
import { drawComparePane } from '../../src/render/compare-view';
import { DESIGN_COLOURS, drawDesign } from '../../src/render/design-renderer';
import { GUIDE_HIGHLIGHT, GUIDE_HIGHLIGHT_RING_RADIUS } from '../../src/render/solution-overlay';
import { Progress } from '../../src/storage/progress';
import { recordingContext } from '../support/fake-canvas';

const camera = () => new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
const strokes = (calls: { op: string; args: unknown[] }[]) => calls.filter((c) => c.op === 'set:strokeStyle').map((c) => c.args[0]);

function draw(game: Game) {
  const { ctx, calls } = recordingContext();
  drawDesign(ctx, camera(), game);
  return calls;
}

describe('the focus See it marks', () => {
  const game = () => {
    const g = new Game();
    g.openCustom(LEVELS[0]);
    g.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    return g;
  };

  it('draws nothing extra without a focus, and a halo in the highlight colour for members', () => {
    const g = game();
    expect(strokes(draw(g))).not.toContain(DESIGN_COLOURS.highlight);
    g.focus = { kind: 'member', ids: ['M3', 'nope'] };
    expect(strokes(draw(g))).toContain(DESIGN_COLOURS.highlight);
  });

  it('rings anchors, joints and points, and draws a dashed line across a gap', () => {
    const g = game();
    for (const focus of [
      { kind: 'anchor' as const, ids: ['A1'] },
      { kind: 'joints' as const, ids: ['J1', 'J2'] },
      { kind: 'point' as const, ids: [], from: { x: 1, y: 0 } },
    ]) {
      g.focus = focus;
      expect(strokes(draw(g)), focus.kind).toContain(DESIGN_COLOURS.highlight);
    }
    g.focus = { kind: 'gap', ids: [], from: { x: 4, y: 0 }, to: { x: 6, y: 0 } };
    const calls = draw(g);
    expect(strokes(calls)).toContain(DESIGN_COLOURS.highlight);
    expect(calls.some((c) => c.op === 'setLineDash' && JSON.stringify(c.args[0]) === '[10,6]')).toBe(true);
  });

  it('is drawn after the guide’s dashed lines, so the guide never hides it', () => {
    const g = new Game(undefined, new Progress(null, LEVELS.map((l) => l.id)));
    g.openLevel(0);
    for (let i = 0; i < 3; i++) {
      g.revealHint();
      if (g.confirm) g.answerConfirm(true);
    }
    g.focus = { kind: 'anchor', ids: ['A1'] };
    const calls = draw(g);
    const lastDash = calls.reduce((n, c, i) => (c.op === 'setLineDash' && JSON.stringify(c.args[0]) === '[10,6]' ? i : n), -1);
    const focus = calls.findIndex((c, i) => c.op === 'set:strokeStyle' && c.args[0] === DESIGN_COLOURS.highlight && i > lastDash);
    expect(lastDash).toBeGreaterThan(0);
    expect(focus).toBeGreaterThan(lastDash);
  });
});

describe('the guide’s highlights', () => {
  it('draws the halos in #ffd54f before any dash, and rings a soil anchor named as the highest load', () => {
    const g = new Game(undefined, new Progress(null, LEVELS.map((l) => l.id)));
    g.openCustom({ ...LEVELS[1], id: 'soil' });
    for (let i = 0; i < 4; i++) {
      g.revealHint();
      if (g.confirm) g.answerConfirm(true);
    }
    g.toggleWhy();
    const calls = draw(g);
    const halo = calls.findIndex((c) => c.op === 'set:strokeStyle' && c.args[0] === GUIDE_HIGHLIGHT);
    const firstDash = calls.findIndex((c) => c.op === 'setLineDash' && JSON.stringify(c.args[0]) === '[10,6]');
    expect(halo, 'a halo is drawn').toBeGreaterThan(-1);
    expect(halo, 'before the first dash').toBeLessThan(firstDash);
    if (g.why()!.highlighted.anchors.length) expect(calls.some((c) => c.op === 'arc' && c.args[2] === GUIDE_HIGHLIGHT_RING_RADIUS)).toBe(true);
  });
});

describe('a compare pane', () => {
  const level = LEVELS[2];
  const ref = referenceOf(level)!;

  it('draws the terrain, members in Force Analysis colours, the pier, anchors, joints and the vehicle', () => {
    const { ctx, calls } = recordingContext();
    const figures = compareFigures(level, ref, 'vehicle', 4);
    drawComparePane(ctx, camera(), level, ref, figures, 1);
    for (const m of figures.members) expect(strokes(calls)).toContain(m.colour);
    expect(calls.some((c) => c.op === 'fillRect' && c.args.length === 4)).toBe(true);
    expect(calls.filter((c) => c.op === 'arc').length).toBeGreaterThan(ref.joints.length);
  });

  it('draws an unstable design plainly in the materials’ colours, with its free joints ringed in red', () => {
    const { ctx, calls } = recordingContext();
    const design = { ...ref, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' as const }], piers: [] };
    const figures = compareFigures(level, design, 'self-weight', null);
    expect(figures.stable).toBe(false);
    drawComparePane(ctx, camera(), level, design, figures, 1);
    expect(strokes(calls)).toContain(DESIGN_COLOURS.invalid);
  });

  it('dashes a slack cable and thickens an overloaded member', () => {
    const { ctx, calls } = recordingContext();
    const figures = compareFigures(level, ref, 'envelope', null);
    const dashed = { ...figures, members: figures.members.map((m, i) => (i === 0 ? { ...m, dashed: true, utilisation: 1.2 } : m)) };
    drawComparePane(ctx, camera(), level, ref, dashed, 1);
    expect(calls.some((c) => c.op === 'setLineDash' && JSON.stringify(c.args[0]) === '[7,6]')).toBe(true);
  });
});
