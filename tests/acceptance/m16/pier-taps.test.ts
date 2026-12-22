// M19a revision, 2026-12-22 (AC-M19-04): Heavy river opens on 0.5 m, so the test that expects 1 m snap points sets the 1 m grid.
// M16b acceptance, the logic half of AC-M16-11: slots are easy to tap, and don't get in the way of building (the Builder).
//
// Contract (docs/acceptance/M16-pier-placement.md, AC-M16-11 and Q1 (a); src/ui/builder.ts):
//   - With the Build tool, a press INSIDE the build area (its snapped point is on a joint, a member or a grid point) starts a member,
//     as anywhere else in the build area. It never buys or sells a pier (revises AC-M6-04's "tap inside its outline").
//   - Below the build area (the raw press's y under buildArea.minY), a slot's tap area is its column from the build area's bottom to the
//     bed, x ± halfWidth, halfWidth = min(max(0.5 m, 22 px), 0.45 × the distance to the nearest other slot), 22 px = 22 × pxToWorld.
//     A tap in a slot's area buys it, or sells it if bought: one undo step, the same messages as today.
//     (The tag is a tap area too; the Builder has only world points, so the tag is checked in the browser, pier-taps.spec.ts.)
//   - With the Select tool, a bought pier is selected anywhere in its column, x ± 0.5 m from top to bed, and below the build area
//     in its wider area; joints and members still win first. An unbought slot isn't selectable.
// Zoom: Heavy river's default on the iPad is 25.75 px/m (pxToWorld 0.03883), where 22 px = 0.854 m, under the cap of 0.45 x 2 m = 0.9 m.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import type { PointerType } from '../../../src/ui/snap-radii';
import { gameOn, river, type RiverId } from './support/m16b';

const IPAD_HEAVY = 1 / 25.7544;
const IPAD_RIVER = 1 / 31.7155;
const LAPTOP_RIVER = 1 / 40.7531;

function press(g: Game, x: number, y: number, pxToWorld: number, pointerType: PointerType = 'touch'): void {
  const at = { world: { x, y }, pxToWorld, pointerType };
  g.builder.pointerMove(at);
  g.builder.pointerDown(at);
  g.builder.pointerUp(at);
}
const bought = (g: Game, id: string) => g.editor.isPierBought(id);
const boughtIds = (g: Game, id: RiverId) => (river(id).pierSlots ?? []).filter((s) => bought(g, s.id)).map((s) => s.id);

describe('AC-M16-11: in the build area, the Build tool starts a member and never buys or sells a pier', () => {
  it('AC-M16-11: on Heavy river a press at (6, -2), an empty grid point in P2’s column, starts a member and P2 isn’t bought (touch and mouse)', () => {
    for (const type of ['touch', 'mouse'] as const) {
      const g = gameOn('heavy-river');
      const cost = g.editor.cost();
      expect(g.builder.tool, 'fixture check: the Build tool').toBe('build');
      expect(g.editor.inBuildArea({ x: 6, y: -2 }), 'fixture check: (6, -2) is inside the build area').toBe(true);
      press(g, 6, -2, IPAD_HEAVY, type);
      expect(g.builder.placing?.from, `${type}: a member is started there`).toEqual({ x: 6, y: -2 });
      expect(bought(g, 'P2'), `${type}: P2 is not bought`).toBe(false);
      expect(g.editor.cost(), `${type}: the cost is unchanged`).toBe(cost);
    }
  });

  it('AC-M16-11: also near the column’s edges and just above the build area’s bottom (y > -4): a member is started, nothing is bought', () => {
    for (const [x, y, snapped] of [
      [6.4, -3.2, { x: 6, y: -3 }],
      [5.7, -2.1, { x: 6, y: -2 }],
      [6.2, -3.9, { x: 6, y: -4 }],
    ] as const) {
      const g = gameOn('heavy-river');
      for (let i = 0; i < 3 && g.builder.gridSize !== 1; i++) g.builder.cycleGrid(); // M19a revision
      expect(g.builder.gridSize, 'fixture check: the 1 m grid').toBe(1); // M19a revision
      press(g, x, y, IPAD_HEAVY);
      expect(boughtIds(g, 'heavy-river'), `press at (${x}, ${y})`).toEqual([]);
      expect(g.builder.placing?.from, `press at (${x}, ${y})`).toEqual(snapped);
    }
  });

  it('AC-M16-11: with P2 bought, a press in its column inside the build area starts a member from there; it doesn’t sell the pier', () => {
    const g = gameOn('heavy-river');
    expect(g.editor.buyPier('P2')).toMatchObject({ ok: true });
    press(g, 6, -2, IPAD_HEAVY);
    expect(g.builder.placing?.from).toEqual({ x: 6, y: -2 });
    expect(bought(g, 'P2'), 'still bought').toBe(true);
  });
});

describe('AC-M16-11: below the build area, a slot’s column is its tap area', () => {
  it('AC-M16-11: a tap in P2’s column below the build area buys it, as one undo step; a second tap sells it, as one undo step', () => {
    const g = gameOn('heavy-river');
    const cost = g.editor.cost();
    press(g, 6.4, -4.7, IPAD_HEAVY);
    expect(bought(g, 'P2')).toBe(true);
    expect(g.editor.cost() - cost, 'P2 costs $1,900').toBe(1900);
    press(g, 6.4, -4.7, IPAD_HEAVY);
    expect(bought(g, 'P2'), 'sold by the second tap').toBe(false);
    expect(g.editor.cost()).toBe(cost);
    g.builder.undo();
    expect(bought(g, 'P2'), 'one undo brings the pier back').toBe(true);
    g.builder.undo();
    expect(bought(g, 'P2'), 'the next undo takes the purchase back').toBe(false);
    expect(g.editor.canUndo, 'two taps were two undo steps').toBe(false);
  });

  it('AC-M16-11: the area starts at the build area’s bottom: a press 0.1 m under it, though it snaps to a grid point inside it, buys the pier', () => {
    const g = gameOn('heavy-river');
    press(g, 6.05, -4.1, IPAD_HEAVY);
    expect(boughtIds(g, 'heavy-river')).toEqual(['P2']);
  });

  it('AC-M16-11: the same messages as today: buying over one of your joints says it attached; selling says what went with it', () => {
    const g = gameOn('heavy-river');
    expect(g.editor.addMember({ x: 6, y: 0 }, { x: 7, y: -1 }, 'wood')).toMatchObject({ ok: true });
    press(g, 6.2, -4.7, IPAD_HEAVY);
    expect(bought(g, 'P2'), 'fixture check: bought').toBe(true);
    expect(g.builder.message?.text).toBe('Pier bought. Your joint at its top is now attached to it.');
    press(g, 6.2, -4.7, IPAD_HEAVY);
    expect(bought(g, 'P2')).toBe(false);
    expect(g.builder.message?.text).toBe('The pier was sold, with 1 member attached to it. Undo brings them back.');
  });

  it('AC-M16-11: the half-width is max(0.5 m, 22 px): at 50 px/m it is 0.5 m; at Heavy river’s iPad zoom it is 0.854 m', () => {
    const near = (px: number, dx: number) => {
      const g = gameOn('heavy-river');
      press(g, 6 + dx, -4.7, px, px === 0.02 ? 'mouse' : 'touch');
      return bought(g, 'P2');
    };
    expect(near(0.02, 0.45), '50 px/m: 0.45 m is inside').toBe(true);
    expect(near(0.02, 0.6), '50 px/m: 0.6 m is outside').toBe(false);
    expect(near(IPAD_HEAVY, 0.8), 'iPad zoom: 0.8 m is inside').toBe(true);
    expect(near(IPAD_HEAVY, -0.8), 'iPad zoom: -0.8 m is inside').toBe(true);
    expect(near(IPAD_HEAVY, 0.92), 'iPad zoom: 0.92 m is outside (0.854)').toBe(false);
  });

  it('AC-M16-11: the half-width is capped at 0.45 × the distance to the nearest slot: zoomed out to 10 px/m (22 px = 2.2 m) it is 0.9 m beside P3 at 2 m', () => {
    const tapAt = (x: number) => {
      const g = gameOn('heavy-river');
      press(g, x, -4.7, 0.1);
      return boughtIds(g, 'heavy-river');
    };
    expect(tapAt(6.85), 'inside P2’s 0.9 m').toEqual(['P2']);
    expect(tapAt(7.0), 'between the columns (6.9 to 7.1): nothing').toEqual([]);
    expect(tapAt(7.15), 'inside P3’s 0.9 m').toEqual(['P3']);
  });

  it('AC-M16-11: a tap between P2 and P3, in the gap their columns leave at the iPad zoom (6.854 to 7.146), buys nothing', () => {
    const g = gameOn('heavy-river');
    press(g, 7.0, -4.7, IPAD_HEAVY);
    expect(boughtIds(g, 'heavy-river')).toEqual([]);
    expect(g.editor.canUndo, 'nothing was changed').toBe(false);
  });

  it('AC-M16-11: River crossing at the laptop zoom (22 px = 0.55 m, over 0.5): P1’s area reaches 0.55 m either side, and a press in the build area still builds', () => {
    const buys = (x: number, y: number) => {
      const g = gameOn('river-crossing');
      press(g, x, y, LAPTOP_RIVER, 'mouse');
      return boughtIds(g, 'river-crossing');
    };
    expect(buys(8.53, -6)).toEqual(['P1']);
    expect(buys(8.58, -6)).toEqual([]);
    expect(buys(8, -3)).toEqual([]);
    expect(buys(4.3, -5.5), 'P2 stands in 1.5 m of water, 5.9 m down: its area below the build area').toEqual(['P2']);
  });

  it('AC-M16-11: a slot below the bed or past the foot of the column isn’t a tap area: under the bed buys nothing', () => {
    const g = gameOn('river-crossing');
    press(g, 4.2, -6.6, IPAD_RIVER); // P2's bed is at -5.9
    expect(boughtIds(g, 'river-crossing')).toEqual([]);
  });
});

describe('AC-M16-11: with the Select tool, a bought pier is selected anywhere in its column, and below the build area in its wider area', () => {
  it('AC-M16-11: x ± 0.5 m from top to bed inside the build area (the build area’s bottom is -4; the bed is -5.4)', () => {
    const g = gameOn('heavy-river');
    g.editor.buyPier('P2');
    g.builder.setTool('select');
    for (const [x, y] of [[6.4, -2], [5.6, -3.5], [6.3, -4.8]] as const) {
      g.builder.cancel();
      press(g, x, y, 0.02, 'mouse');
      expect(g.builder.selection, `(${x}, ${y})`).toEqual({ kind: 'pier', id: 'P2' });
    }
    g.builder.cancel();
    press(g, 6.6, -2, 0.02, 'mouse');
    expect(g.builder.selection, 'inside the build area the column is x ± 0.5 m').toBeNull();
  });

  it('AC-M16-11: below the build area the wider area applies at the iPad zoom: 0.8 m from the axis selects, 0.92 m doesn’t', () => {
    const g = gameOn('heavy-river');
    g.editor.buyPier('P2');
    g.builder.setTool('select');
    press(g, 6.8, -4.7, IPAD_HEAVY);
    expect(g.builder.selection).toEqual({ kind: 'pier', id: 'P2' });
    g.builder.cancel();
    press(g, 6.92, -4.7, IPAD_HEAVY);
    expect(g.builder.selection).toBeNull();
  });

  it('AC-M16-11: a joint or member wins over the pier: a press on the pier’s own top selects its joint, and an unbought slot isn’t selectable', () => {
    const g = gameOn('heavy-river');
    g.editor.buyPier('P2');
    g.builder.setTool('select');
    press(g, 6, 0, IPAD_HEAVY);
    expect(g.builder.selection, 'the pier’s top joint').toEqual({ kind: 'joint', id: 'P2' });
    const h = gameOn('heavy-river');
    h.builder.setTool('select');
    press(h, 6.4, -4.7, IPAD_HEAVY);
    expect(h.builder.selection, 'P2 is for sale, not selectable').toBeNull();
    expect(boughtIds(h, 'heavy-river'), 'the Select tool never buys').toEqual([]);
  });
});
