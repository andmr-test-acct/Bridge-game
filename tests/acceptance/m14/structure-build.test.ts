// Revised 2026-12-18 for M18a2 (the M14 fixture check): Heavy river's materials are the four main ones. Changed lines end with "M18a2 revision". Needs MAIN_MATERIAL_IDS.
// Revised 2026-12-16 for M16 (AC-M14-06 as AC-M16-01 revises it): the ghost tags are River crossing P1 "Pier $3,400", P2 and P3 "Pier $2,150"; Heavy river P1 "Pier $3,400", P2 and P5 "Pier $1,900", P3 and P4 "Pier $2,650" (the second line, AC-M16-09, is M16b's); Heavy river has five slots.
// M14a acceptance, what Build draws (AC-M14-02, 03, 05, 06, 07), checked as data through drawnStructure(game, camera).
//
// Contract (docs/acceptance/M14-visual-polish.md, M14a Conventions; types in tests/support/hook-m14.ts):
//   src/render/structure.ts   drawnStructure(game, camera): DrawnStructure, DOM-free. drawDesign draws from it.
//   src/render/looks.ts       MATERIAL_LOOKS, memberWidthPx, jointRadiusPx, anchorSizePx, deltaE2000, STRUCTURE_COLOURS …
// All positions are CSS px from camera.worldToScreen. The Build look: `look: 'build'`, outline ink 2.5 px, the material's
// fill, pattern and detail colours. Every ring drawn round a joint is at least the joint's radius + 3 px (AC-M14-05),
// seen here through a recording canvas: an arc whose next stroke is in the ring's colour.
import { describe, expect, it } from 'vitest';
import { MAIN_MATERIAL_IDS, type MaterialId } from '../../../src/core/materials'; // M18a2 revision
import { Game } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { Camera } from '../../../src/render/camera';
import { drawDesign } from '../../../src/render/design-renderer';
import { anchorSizePx, deltaE2000, jointRadiusPx, MATERIAL_LOOKS, memberWidthPx, STRUCTURE_COLOURS } from '../../../src/render/looks';
import { drawnStructure } from '../../../src/render/structure';
import { recordingContext, type Call } from '../../support/fake-canvas';
import type { DrawnMember, DrawnStructure } from '../../support/hook-m14';
import { byId } from '../../support/level-ids';

const INK_HEX = '#1e1b2e';
const camera = (zoom: number) => new Camera({ center: { x: 10, y: 0 }, zoom, viewport: { width: 1000, height: 600 } });
const structure = (game: Game, cam: Camera): DrawnStructure => drawnStructure(game, cam) as DrawnStructure;
const close = (a: { x: number; y: number }, b: { x: number; y: number }, tol = 1e-6) => Math.hypot(a.x - b.x, a.y - b.y) <= tol;
const member = (s: DrawnStructure, id: string | null): DrawnMember => {
  const m = s.members.find((q) => q.id === id);
  if (!m) throw new Error(`no drawn member ${id}`);
  return m;
};

/** Heavy river with one member of each material: M1 road, M2 wood, M3 steel, M4 cable (and joints J1 to J3). */
function bridge(): Game {
  const game = new Game(byId(LEVELS, 'heavy-river'));
  const add = (a: [number, number], b: [number, number], m: MaterialId) =>
    expect(game.editor.addMember({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, m).ok, `${m} member`).toBe(true);
  add([0, 0], [2, 0], 'road');
  add([2, 0], [4, 0], 'wood');
  add([2, 0], [3, -1], 'steel');
  add([3, -1], [4, 0], 'cable');
  expect(game.editor.design.members.map((m) => [m.id, m.material])).toEqual([['M1', 'road'], ['M2', 'wood'], ['M3', 'steel'], ['M4', 'cable']]);
  return game;
}

/** Every arc followed by a stroke, with the stroke colour in force at that stroke. */
function ringArcs(calls: Call[]): { x: number; y: number; r: number; stroke: string }[] {
  const out: { x: number; y: number; r: number; stroke: string }[] = [];
  let style = '';
  let pending: { x: number; y: number; r: number }[] = [];
  for (const c of calls) {
    if (c.op === 'set:strokeStyle') style = String(c.args[0]).toLowerCase();
    else if (c.op === 'beginPath') pending = [];
    else if (c.op === 'arc') pending.push({ x: c.args[0] as number, y: c.args[1] as number, r: c.args[2] as number });
    else if (c.op === 'stroke') {
      for (const p of pending) out.push({ ...p, stroke: style });
      pending = [];
    }
  }
  return out;
}

// ---- AC-M14-02 and 03: members ----

describe('AC-M14-02 and AC-M14-03: members in the Build look', () => {
  it('AC-M14-02: each member has its material’s fill, pattern and width, and an ink outline 2.5 px each side, at zoom 5, 50 and 400', () => {
    const game = bridge();
    const pos = game.editor.positions();
    for (const zoom of [5, 50, 400]) {
      const cam = camera(zoom);
      const s = structure(game, cam);
      expect(s.members.map((m) => m.id).sort(), `zoom ${zoom}: one drawn member per design member, no preview`).toEqual(['M1', 'M2', 'M3', 'M4']);
      for (const dm of game.editor.design.members) {
        const m = member(s, dm.id);
        const look = MATERIAL_LOOKS[dm.material];
        expect(m.material).toBe(dm.material);
        expect(m.look, `${dm.id} at ${zoom}`).toBe('build');
        expect(m.fill.toLowerCase()).toBe(look.fill);
        expect(Math.abs(m.width - memberWidthPx(dm.material, zoom)), `${dm.id} width at ${zoom}`).toBeLessThan(0.01);
        expect(m.outline, `${dm.id} outline at ${zoom} (rule C8)`).toEqual({ colour: INK_HEX, width: 2.5 });
        expect(m.pattern).toBe(look.pattern);
        expect(m.alpha).toBe(1);
        expect(m.dash).toEqual([]);
        expect(m.underlay).toBeNull();
        expect(m.dangerHalo, 'no halo in Build').toBeNull();
        expect(m.selected).toBe(false);
        const a = cam.worldToScreen(pos.get(dm.a)!);
        const b = cam.worldToScreen(pos.get(dm.b)!);
        expect(close(m.from, a) && close(m.to, b), `${dm.id} runs between its joints`).toBe(true);
        expect(m.pieces.length).toBe(1);
        expect(close(m.pieces[0].from, a) && close(m.pieces[0].to, b)).toBe(true);
      }
    }
  });

  it('AC-M14-03: road, wood, steel and cable each report their pattern and detail colours (road dashes, grain, flanges, ticks)', () => {
    const s = structure(bridge(), camera(50));
    const colours = (id: string) => member(s, id).detail.map((d) => d.colour.toLowerCase()).sort();
    expect([member(s, 'M1').pattern, colours('M1')]).toEqual(['road-dashes', ['#5a5f6b', '#ffffff']]);
    expect([member(s, 'M2').pattern, colours('M2')]).toEqual(['grain', ['#b06f2e', '#f0b878']]);
    expect([member(s, 'M3').pattern, colours('M3')]).toEqual(['flanges', ['#4f6d92', '#e6eef8']]);
    expect([member(s, 'M4').pattern, colours('M4')]).toEqual(['ticks', ['#5d6673']]);
    // Road, steel and cable differ in width, fill and pattern: any one of the three tells them apart.
    const [road, steel, cable] = ['M1', 'M3', 'M4'].map((id) => member(s, id));
    expect(new Set([road.fill, steel.fill, cable.fill]).size).toBe(3);
    expect(new Set([road.pattern, steel.pattern, cable.pattern]).size).toBe(3);
    expect(new Set([road.width, steel.width, cable.width]).size).toBe(3);
  });

  it('AC-M14-03: the placement preview is the material’s look at alpha 0.55, with no id, and its width follows the zoom', () => {
    for (const zoom of [20, 100]) {
      const game = new Game(byId(LEVELS, 'heavy-river'));
      const cam = camera(zoom);
      game.builder.setMaterial('wood');
      game.builder.setTool('build');
      const press = { world: { x: 0, y: 0 }, pxToWorld: 1 / zoom };
      game.builder.pointerDown(press);
      game.builder.pointerUp(press);
      game.builder.pointerMove({ world: { x: 2, y: 0 }, pxToWorld: 1 / zoom });
      expect(game.builder.preview?.valid, 'fixture check: a valid preview from A1 to (2, 0)').toBe(true);
      const s = structure(game, cam);
      const p = member(s, null);
      expect(p.look).toBe('preview');
      expect(p.material).toBe('wood');
      expect(p.alpha).toBe(0.55);
      expect(p.fill.toLowerCase()).toBe(MATERIAL_LOOKS.wood.fill);
      expect(Math.abs(p.width - memberWidthPx('wood', zoom)), `width at ${zoom}`).toBeLessThan(0.01);
      expect(p.outline).toEqual({ colour: INK_HEX, width: 2.5 });
      expect(p.pattern).toBe('grain');
      expect(close(p.from, cam.worldToScreen({ x: 0, y: 0 })) && close(p.to, cam.worldToScreen({ x: 2, y: 0 }))).toBe(true);
      expect(s.members.filter((m) => m.id === null).length, 'one preview').toBe(1);
    }
  });

  it('AC-M14-03: an invalid preview stays as today: red #d32f2f, 3 px, dashed [8, 6], no outline', () => {
    const game = new Game(byId(LEVELS, 'heavy-river'));
    game.builder.setMaterial('road');
    game.builder.setTool('build');
    const press = { world: { x: 0, y: 0 }, pxToWorld: 0.02 };
    game.builder.pointerDown(press);
    game.builder.pointerUp(press);
    game.builder.pointerMove({ world: { x: 8, y: 0 }, pxToWorld: 0.02 }); // far longer than a road member can be
    expect(game.builder.preview?.valid, 'fixture check: the preview is invalid').toBe(false);
    const p = member(structure(game, camera(50)), null);
    expect(p.look).toBe('invalid');
    expect(p.fill.toLowerCase()).toBe('#d32f2f');
    expect(p.width).toBe(3);
    expect(p.dash).toEqual([8, 6]);
    expect(p.outline).toBeNull();
  });

  it('AC-M14-03: a selected member is flagged, and only that one', () => {
    const game = bridge();
    game.builder.setTool('select');
    const at = { world: { x: 3, y: 0 }, pxToWorld: 0.02 }; // the middle of the wood member M2
    game.builder.pointerDown(at);
    game.builder.pointerUp(at);
    expect(game.builder.selection, 'fixture check: M2 is selected').toEqual({ kind: 'member', id: 'M2' });
    const s = structure(game, camera(50));
    expect(s.members.filter((m) => m.selected).map((m) => m.id)).toEqual(['M2']);
    expect(member(s, 'M2').outline, 'the outline stays ink under the selection band').toEqual({ colour: INK_HEX, width: 2.5 });
  });
});

// ---- AC-M14-05: joints and anchors ----

describe('AC-M14-05: joints and anchors', () => {
  it('AC-M14-05: a joint is a white disc with a 2 px ink ring, radius clamp(0.12 × zoom, 8, 12), at its place', () => {
    const game = bridge();
    const pos = game.editor.positions();
    for (const zoom of [5, 50, 66, 100, 400]) {
      const cam = camera(zoom);
      const s = structure(game, cam);
      expect(s.joints.map((j) => j.id).sort()).toEqual(game.editor.design.joints.map((j) => j.id).sort());
      for (const j of s.joints) {
        expect(j.fill.toLowerCase()).toBe('#ffffff');
        expect(j.ring).toEqual({ colour: INK_HEX, width: 2 });
        expect(j.radius, `joint ${j.id} at ${zoom}`).toBeCloseTo(jointRadiusPx(zoom), 9);
        expect(j.radius).toBeGreaterThanOrEqual(8);
        expect(j.radius).toBeLessThanOrEqual(12);
        expect(close(j.at, cam.worldToScreen(pos.get(j.id)!))).toBe(true);
      }
    }
  });

  it('AC-M14-05: a ring round a joint (selection, snap target) is at least radius + 3 px', () => {
    const zoom = 50;
    const cam = camera(zoom);
    const game = bridge();
    const j1 = cam.worldToScreen({ x: 2, y: 0 });
    // Selected joint: #5a2d82. M23 revision (AC-M23-81; the user agreed 2026-12-26), was #ffb300.
    game.builder.setTool('select');
    const at = { world: { x: 2, y: 0 }, pxToWorld: 1 / zoom };
    game.builder.pointerDown(at);
    game.builder.pointerUp(at);
    expect(game.builder.selection, 'fixture check: J1 is selected').toEqual({ kind: 'joint', id: 'J1' });
    let rec = recordingContext();
    drawDesign(rec.ctx, cam, game);
    const selection = ringArcs(rec.calls).filter((a) => a.stroke === '#5a2d82' && close(a, j1, 0.01));
    expect(selection.length, 'a selection ring round J1').toBeGreaterThanOrEqual(1);
    for (const a of selection) expect(a.r, 'selection ring').toBeGreaterThanOrEqual(jointRadiusPx(zoom) + 3);
    // Snap target: #10b981, with the Build tool hovering within reach of J1.
    game.builder.setTool('build');
    game.builder.pointerMove({ world: { x: 2.1, y: 0.1 }, pxToWorld: 1 / zoom });
    expect(game.builder.snapTarget, 'fixture check: J1 is the snap target').toEqual({ kind: 'joint', id: 'J1' });
    rec = recordingContext();
    drawDesign(rec.ctx, cam, game);
    const snap = ringArcs(rec.calls).filter((a) => a.stroke === '#10b981' && close(a, j1, 0.01));
    expect(snap.length, 'a snap-target ring round J1').toBeGreaterThanOrEqual(1);
    for (const a of snap) expect(a.r, 'snap-target ring').toBeGreaterThanOrEqual(jointRadiusPx(zoom) + 3);
  });

  it('AC-M14-05: every anchor of every level is rock, soil or pier with the right symbol, size, tag and place', () => {
    for (const level of LEVELS) {
      const game = new Game(level);
      for (const zoom of [5, 50, 400]) {
        const cam = camera(zoom);
        const s = structure(game, cam);
        expect(s.anchors.map((a) => a.id).sort(), `${level.id} at ${zoom}`).toEqual(level.anchors.map((a) => a.id).sort());
        for (const a of level.anchors) {
          const d = s.anchors.find((q) => q.id === a.id)!;
          expect(d.symbol, `${level.id} ${a.id}`).toBe(a.support === 'roller' ? 'roller' : 'pin');
          expect(d.ground, `${level.id} ${a.id}`).toBe(a.type);
          expect(d.size, `${level.id} ${a.id} at ${zoom}`).toBeCloseTo(anchorSizePx(zoom), 9);
          expect(d.tag, `${level.id} ${a.id}`).toBe(a.type === 'soil' ? `${a.capacity} kN` : null);
          expect(d.loose).toBe(false);
          expect(close(d.at, cam.worldToScreen(a))).toBe(true);
        }
      }
    }
  });

  it('AC-M14-05: the soil anchors and their tags are the probed ones: Soft ground "32 kN" (revised 2026-12-16, M15), Marsh "28 kN", Last crossing "50 kN"; every other anchor is rock', () => {
    const soil: Record<string, Record<string, string>> = {};
    for (const level of LEVELS) {
      const s = structure(new Game(level), camera(50));
      for (const a of s.anchors) if (a.ground === 'soil') (soil[level.id] ??= {})[a.id] = a.tag!;
      for (const a of s.anchors) if (a.ground !== 'soil') expect(a.ground, `${level.id} ${a.id}`).toBe('rock');
    }
    expect(soil).toEqual({
      // Revised 2026-12-16 (M15): Soft ground has four soil anchors at 32 kN.
      'soft-ground': { A1: '32 kN', A2: '32 kN', A3: '32 kN', A4: '32 kN' },
      // B-035 revision, 2027-01-01: Marsh's soil holds 28 kN, not 30.
      marsh: { A1: '28 kN', A2: '28 kN' },
      'last-crossing': { A1: '50 kN', A2: '50 kN' },
    });
  });

  it('AC-M14-05: a bought pier’s anchor is ground "pier", with no tag, and is where the pier’s top is', () => {
    const game = new Game(byId(LEVELS, 'heavy-river'));
    expect(structure(game, camera(50)).anchors.map((a) => a.id), 'before buying, no pier anchor').toEqual(['A1', 'A2']);
    expect(game.editor.buyPier('P1').ok).toBe(true);
    const cam = camera(50);
    const p1 = structure(game, cam).anchors.find((a) => a.id === 'P1');
    expect(p1, 'the bought pier’s anchor').toBeDefined();
    expect(p1!.ground).toBe('pier');
    expect(p1!.tag).toBeNull();
    expect(p1!.loose).toBe(false);
    expect(close(p1!.at, cam.worldToScreen({ x: 10, y: 0 }))).toBe(true);
  });

  it('AC-M14-05: STRUCTURE_COLOURS holds the footing, plate, stakes, tag, joint, concrete, cap and flag colours', () => {
    const all = JSON.stringify(STRUCTURE_COLOURS).toLowerCase();
    for (const c of ['#ffffff', '#9aa0aa', '#5c6270', '#b07a46', '#8a5a32', '#fff4e0', '#cbc5bd', '#d1ccc5', '#1e1b2e', '#222222']) {
      expect(all, c).toContain(c);
    }
  });
});

// ---- AC-M14-06: piers and the build area ----

describe('AC-M14-06: piers and the build area', () => {
  it('AC-M14-06: an unbought slot is a ghost: white at alpha 0.35, dashed ink outline, tagged with its own price, "Buy $3,400" and so on', () => {
    const slots: Record<string, string[]> = {};
    for (const level of LEVELS) {
      const s = structure(new Game(level), camera(50));
      for (const p of s.piers) {
        expect(p.state, `${level.id} ${p.id}`).toBe('slot');
        expect(p.dashed).toBe(true);
        expect(p.fill.toLowerCase()).toBe('#ffffff');
        expect(p.alpha).toBe(0.35);
        expect(p.outline.colour.toLowerCase()).toBe(INK_HEX);
        (slots[level.id] ??= []).push(`${p.id} ${p.tag}`);
      }
    }
    expect(slots, 'only River crossing and Heavy river have slots').toEqual({
      'river-crossing': ['P1 Buy $3,400', 'P2 Buy $2,150', 'P3 Buy $2,150'], // M23 revision (AC-M23-07)
      'heavy-river': ['P1 Buy $3,400', 'P2 Buy $1,900', 'P3 Buy $2,650', 'P4 Buy $2,650', 'P5 Buy $1,900'], // M23 revision
    });
  });

  it('AC-M14-06: a bought pier is solid concrete #cbc5bd with an ink outline; a selected one has a 3 px #5a2d82 outline and goes back when deselected', () => {
    const game = new Game(byId(LEVELS, 'river-crossing'));
    const slot = game.level.pierSlots![0];
    const cam = camera(50);
    game.builder.setTool('select');
    const inside = { world: { x: slot.x, y: (slot.y + slot.bottomY) / 2 }, pxToWorld: 0.02 };
    game.builder.pointerDown(inside);
    game.builder.pointerUp(inside);
    expect(game.builder.selection, 'an unbought slot is not selectable (AC-M9-24)').toBeNull();
    expect(structure(game, cam).piers[0].state).toBe('slot');

    expect(game.editor.buyPier(slot.id).ok).toBe(true);
    let p = structure(game, cam).piers.find((q) => q.id === slot.id)!;
    expect(p.state).toBe('bought');
    expect(p.dashed).toBe(false);
    expect(p.fill.toLowerCase()).toBe('#cbc5bd');
    expect(p.outline.colour.toLowerCase()).toBe(INK_HEX);

    game.builder.pointerDown(inside);
    game.builder.pointerUp(inside);
    expect(game.builder.selection, 'fixture check: the pier is selected').toEqual({ kind: 'pier', id: slot.id });
    p = structure(game, cam).piers.find((q) => q.id === slot.id)!;
    expect(p.state).toBe('selected');
    expect(p.outline.colour.toLowerCase()).toBe('#5a2d82'); // M23 revision (AC-M23-81; the user agreed 2026-12-26), was #ffb300
    expect(p.outline.width).toBe(3);
    expect(p.dashed).toBe(false);

    const away = { world: { x: slot.x - 3, y: slot.y + 2 }, pxToWorld: 0.02 };
    game.builder.pointerDown(away);
    game.builder.pointerUp(away);
    expect(game.builder.selection).toBeNull();
    expect(structure(game, cam).piers.find((q) => q.id === slot.id)!.state).toBe('bought');
  });

  it('AC-M14-06: an unbought slot is still bought by a tap with the Build tool (AC-M6-04)', () => {
    const game = new Game(byId(LEVELS, 'river-crossing'));
    const slot = game.level.pierSlots![0];
    game.builder.setTool('build');
    const tap = { world: { x: slot.x, y: (slot.y + slot.bottomY) / 2 }, pxToWorld: 0.02 };
    game.builder.pointerDown(tap);
    game.builder.pointerUp(tap);
    expect(game.editor.isPierBought(slot.id)).toBe(true);
    expect(structure(game, camera(50)).piers[0].state).toBe('bought');
  });

  it('AC-M14-06: the build area is a thin solid line, ink at alpha 0.4, 1 px', () => {
    for (const id of ['first-crossing', 'heavy-river']) {
      expect(structure(new Game(byId(LEVELS, id)), camera(50)).buildArea, id).toEqual({ colour: INK_HEX, alpha: 0.4, width: 1, dash: [] });
    }
  });

  it('AC-M14-06: the only dashed outlines in the structure are unbought slots', () => {
    const game = new Game(byId(LEVELS, 'heavy-river'));
    game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    const s = structure(game, camera(50));
    expect(s.piers.length, 'fixture check: five slots are drawn').toBe(5);
    expect(s.piers.filter((p) => p.dashed).map((p) => p.state)).toEqual(['slot', 'slot', 'slot', 'slot', 'slot']);
    expect(s.members.every((m) => m.dash.length === 0 && (m.outline?.width ?? 0) <= 2.5)).toBe(true);
    expect(s.buildArea.dash).toEqual([]);
  });
});

// ---- AC-M14-07: the flag ----

describe('AC-M14-07: the goal flag is chequered, never red', () => {
  it('AC-M14-07: every level’s flag is ink, white and #222222, at the foot of the pole as today, and nothing near red', () => {
    for (const level of LEVELS) {
      const cam = camera(50);
      const goal = structure(new Game(level), cam).goal;
      expect(goal, `${level.id} has a flag`).not.toBeNull();
      expect([...goal!.colours].map((c) => c.toLowerCase()).sort(), level.id).toEqual(['#1e1b2e', '#222222', '#ffffff']);
      for (const c of goal!.colours) expect(deltaE2000(c, '#e53935'), `${level.id} ${c} is far from the red`).toBeGreaterThan(15);
      expect(close(goal!.at, cam.worldToScreen({ x: level.goal!.x, y: level.road!.end.y })), `${level.id}: where the pole stands today`).toBe(true);
    }
  });

  it('AC-M14-07: the flag is not drawn in red by drawDesign either', () => {
    const rec = recordingContext();
    drawDesign(rec.ctx, camera(50), new Game(byId(LEVELS, 'first-crossing')));
    const fills = rec.calls.filter((c) => c.op === 'set:fillStyle' || c.op === 'set:strokeStyle').map((c) => String(c.args[0]));
    for (const f of fills) if (/^#[0-9a-f]{6}$/i.test(f)) expect(deltaE2000(f, '#e53935'), `${f} is not near red`).toBeGreaterThan(15);
  });
});

// A guard for the data the tests above lean on.
describe('M14a fixtures', () => {
  it('fixture check: the four materials are all allowed on Heavy river', () => {
    expect([...byId(LEVELS, 'heavy-river').materials].sort()).toEqual([...MAIN_MATERIAL_IDS].sort()); // M18a2 revision
  });
});
