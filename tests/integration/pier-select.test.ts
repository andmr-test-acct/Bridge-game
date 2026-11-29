// Integration (M9, AC-M9-24, decision 19): selecting a bought pier with the Select tool, selling it with the delete
// action as one undo step with the exact messages, and the Build tool's tap-to-sell saying the same.
import { describe, expect, it } from 'vitest';
import { Game } from '../../src/game';
import { LEVELS } from '../../src/levels';
import { Camera } from '../../src/render/camera';
import { DESIGN_COLOURS, drawDesign } from '../../src/render/design-renderer';
import { recordingContext } from '../support/fake-canvas';

const river = LEVELS.findIndex((l) => (l.pierSlots?.length ?? 0) > 0);
function open() {
  const game = new Game();
  for (const l of LEVELS.slice(0, river)) game.progress.recordResult(l.id, { stars: 1, cost: 1, design: game.editor.design });
  game.openLevel(river);
  const slot = game.level.pierSlots![0];
  return { game, slot };
}
const tap = (g: Game, x: number, y: number) => {
  g.builder.pointerDown({ world: { x, y }, pxToWorld: 0.02 });
  g.builder.pointerUp({ world: { x, y }, pxToWorld: 0.02 });
};
const inside = (s: { x: number; y: number; bottomY: number }) => ({ x: s.x + 0.3, y: (s.y + s.bottomY) / 2 });

describe('pier selection (AC-M9-24)', () => {
  it('a bought pier’s block selects it, away from joints and members; an unbought slot does not', () => {
    const { game, slot } = open();
    game.builder.setTool('select');
    const p = inside(slot);
    tap(game, p.x, p.y);
    expect(game.builder.selection).toBeNull();
    expect(game.editor.isPierBought(slot.id)).toBe(false);
    game.builder.setTool('build');
    tap(game, p.x, p.y);
    expect(game.editor.isPierBought(slot.id)).toBe(true);
    game.builder.setTool('select');
    tap(game, p.x, p.y);
    expect(game.builder.selection).toEqual({ kind: 'pier', id: slot.id });
    expect(game.builder.canDeleteSelection).toBe(true);
    game.builder.cancel();
    expect(game.builder.selection).toBeNull();
  });

  it('is outlined in the selection colour, 3 px, and the outline goes with the selection', () => {
    const { game, slot } = open();
    game.editor.buyPier(slot.id);
    game.builder.setTool('select');
    const p = inside(slot);
    const camera = new Camera({ center: { x: slot.x, y: slot.y / 2 }, zoom: 50, viewport: { width: 1000, height: 600 } });
    const threePx = () => {
      const { ctx, calls } = recordingContext();
      drawDesign(ctx, camera, game);
      return calls.some((c, i) => c.op === 'set:strokeStyle' && c.args[0] === DESIGN_COLOURS.selection && calls[i + 1]?.op === 'set:lineWidth' && calls[i + 1].args[0] === 3 && calls[i + 2]?.op === 'strokeRect');
    };
    expect(threePx()).toBe(false);
    tap(game, p.x, p.y);
    expect(threePx()).toBe(true);
  });

  it('selling with Delete is one undo step, with the attached members and a message naming them', () => {
    const { game, slot } = open();
    game.editor.buyPier(slot.id);
    const j = game.editor.design.joints.length;
    game.editor.addMember({ x: slot.x, y: slot.y }, { x: slot.x - 2, y: slot.y }, 'wood');
    game.editor.addMember({ x: slot.x, y: slot.y }, { x: slot.x + 2, y: slot.y }, 'wood');
    expect(game.editor.design.members.length).toBe(2);
    game.builder.setTool('select');
    const p = inside(slot);
    tap(game, p.x, p.y);
    game.builder.deleteSelection();
    expect(game.editor.isPierBought(slot.id)).toBe(false);
    expect(game.editor.design.members.length).toBe(0);
    expect(game.builder.selection).toBeNull();
    expect(game.builder.message?.text).toBe(`Pier ${slot.id} sold, with 2 members attached to it. Undo brings them back.`);
    expect(game.editor.design.joints.length).toBeLessThanOrEqual(j + 2);
    game.editor.undo();
    expect(game.editor.isPierBought(slot.id)).toBe(true);
    expect(game.editor.design.members.length).toBe(2);
  });

  it('the messages for none and one member; the Build tool’s tap-to-sell says the same', () => {
    const { game, slot } = open();
    game.editor.buyPier(slot.id);
    game.builder.setTool('build');
    const p = inside(slot);
    tap(game, p.x, p.y);
    expect(game.builder.message?.text).toBe(`Pier ${slot.id} sold. Undo brings it back.`);
    game.editor.undo();
    game.editor.addMember({ x: slot.x, y: slot.y }, { x: slot.x - 2, y: slot.y }, 'wood');
    game.builder.setTool('build');
    tap(game, p.x, p.y);
    expect(game.builder.message?.text).toBe(`Pier ${slot.id} sold, with 1 member attached to it. Undo brings them back.`);
  });

  it('undoing the purchase drops a stale pier selection', () => {
    const { game, slot } = open();
    game.editor.buyPier(slot.id);
    game.builder.setTool('select');
    const p = inside(slot);
    tap(game, p.x, p.y);
    expect(game.builder.selection?.kind).toBe('pier');
    game.editor.undo();
    expect(game.builder.selection).toBeNull();
  });
});
