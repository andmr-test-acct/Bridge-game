// M16b acceptance, the logic half of AC-M16-09: each slot's tag shows its price and its water.
//
// Contract (docs/acceptance/M16-pier-placement.md, AC-M16-09 and Conventions "Test hook (M16b)"; types in tests/support/hook-m16.ts):
//   src/render/structure.ts   drawnStructure(game, camera).piers[i] gains
//     depthTag  "1.5 m of water" (a plain decimal to 0.1: "4 m of water", "1 m of water") on an unbought slot of a level with a
//               riverbed; null for a bought pier and on a level without a riverbed (one line, as today: `tag` "Pier $1,500").
//     tagBox    { x, y, w, h } CSS px, null for a bought pier. Centred on the slot's x (±0.5 px). Its top edge is 6 px below the
//               water line (the screen y of floorOf(...).lineY) in the first row, 40 px lower in the second.
//     box       the column from the slot's top to the bed, x ± 0.5 m, for every pier, bought or not.
//   Rows: sort the tags by x. If any two neighbours (by x) would have less than 8 px between them (box edge to box edge, in one
//   row), they alternate rows from the left: 1st, 3rd, 5th in the first row, 2nd and 4th in the second; else all in the first row.
//   The tests read only the widths the build gives (no font is assumed here); the browser test (tags.spec.ts) checks real overlap.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../../src/core/level';
import { Game } from '../../../src/game';
import { REPO_ROOT } from '../../support/repo';
import { bedAt, cameraFor, gameOn, lineScreenY, piersOf, river, type RiverId } from './support/m16b';

const TOL = 0.5;
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

describe('AC-M16-09: the two lines of the tag', () => {
  it('AC-M16-09: every unbought slot on River crossing and Heavy river has its price on `tag` and its water on `depthTag`', () => {
    const expected: Record<RiverId, Record<string, [number, string]>> = {
      'river-crossing': { P1: [3400, '4 m of water'], P2: [2150, '1.5 m of water'], P3: [2150, '1.5 m of water'] },
      'heavy-river': { P1: [3400, '4 m of water'], P2: [1900, '1 m of water'], P3: [2650, '2.5 m of water'], P4: [2650, '2.5 m of water'], P5: [1900, '1 m of water'] },
    };
    for (const id of Object.keys(expected) as RiverId[]) {
      const piers = piersOf(gameOn(id), cameraFor(id, 'ipad'));
      expect(piers.map((p) => p.id), `fixture check: ${id}'s slots`).toEqual(Object.keys(expected[id]));
      for (const p of piers) {
        const [price, water] = expected[id][p.id];
        expect(p.tag, `${id} ${p.id}`).toBe(`Buy ${money(price)}`); // M23 revision (AC-M23-07)
        expect(p.depthTag, `${id} ${p.id}`).toBe(water);
        expect(p.tagBox, `${id} ${p.id} has a tag box`).not.toBeNull();
      }
    }
  });

  it('AC-M16-09: a bought pier has neither tag, and no tag box; an unbought one beside it still has all three', () => {
    const game = gameOn('river-crossing');
    expect(game.editor.buyPier('P2')).toMatchObject({ ok: true });
    const piers = piersOf(game, cameraFor('river-crossing', 'laptop'));
    const p2 = piers.find((p) => p.id === 'P2')!;
    expect([p2.state, p2.tag, p2.depthTag, p2.tagBox], 'P2 is bought').toEqual(['bought', null, null, null]);
    for (const id of ['P1', 'P3']) {
      const p = piers.find((q) => q.id === id)!;
      expect([p.state, p.tag, p.tagBox === null], id).toEqual(['slot', id === 'P1' ? 'Buy $3,400' : 'Buy $2,150', false]); // M23 revision
      expect(p.depthTag, id).toBe(id === 'P1' ? '4 m of water' : '1.5 m of water');
    }
  });

  it('AC-M16-09: a level without a riverbed has one line, as today: the tag, and no depth tag', () => {
    const level = parseLevelSpec(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m6-valid.json'), 'utf8')));
    expect(level.riverbed, 'fixture check: no riverbed').toBeUndefined();
    const piers = piersOf(new Game(level), cameraFor('river-crossing', 'laptop'));
    expect(piers.map((p) => [p.id, p.tag, p.depthTag])).toEqual([['P1', 'Buy $1,500', null]]); // M23 revision
  });
});

describe('AC-M16-09: where the tags sit', () => {
  it('AC-M16-09: each tag is centred on its slot, and its top edge is 6 px below the water line (first row)', () => {
    const id: RiverId = 'river-crossing';
    for (const view of ['ipad', 'laptop'] as const) {
      const level = river(id);
      const camera = cameraFor(id, view);
      const line = lineScreenY(level, camera);
      for (const p of piersOf(gameOn(id), camera)) {
        const slot = level.pierSlots!.find((s) => s.id === p.id)!;
        const b = p.tagBox!;
        expect(b.x + b.w / 2, `${view} ${p.id} centre`).toBeCloseTo(camera.worldToScreen({ x: slot.x, y: 0 }).x, 0);
        expect(Math.abs(b.y - (line + 6)), `${view} ${p.id}: top edge ${b.y} against ${line + 6}`).toBeLessThanOrEqual(TOL);
        expect(b.w, `${view} ${p.id} has a width`).toBeGreaterThan(40);
        expect(b.h, `${view} ${p.id} holds two lines`).toBeGreaterThan(24);
      }
    }
  });

  it('AC-M16-09: River crossing’s tags are all in one row at both default zooms; none is closer than 8 px to its neighbour', () => {
    const id: RiverId = 'river-crossing';
    for (const view of ['ipad', 'laptop'] as const) {
      const camera = cameraFor(id, view);
      const boxes = piersOf(gameOn(id), camera).map((p) => p.tagBox!).sort((a, b) => a.x - b.x);
      expect(new Set(boxes.map((b) => Math.round(b.y))).size, `${view}: one row`).toBe(1);
      for (let i = 1; i < boxes.length; i++) expect(boxes[i].x - (boxes[i - 1].x + boxes[i - 1].w), `${view}: gap ${i}`).toBeGreaterThanOrEqual(8 - TOL);
    }
  });

  it('AC-M16-09: Heavy river’s tags alternate rows from the left in x order: P2, P1, P5 in the first row, P3 and P4 40 px lower', () => {
    const id: RiverId = 'heavy-river';
    for (const view of ['ipad', 'laptop'] as const) {
      const level = river(id);
      const camera = cameraFor(id, view);
      const line = lineScreenY(level, camera);
      const piers = piersOf(gameOn(id), camera);
      const byX = [...piers].sort((a, b) => a.tagBox!.x + a.tagBox!.w / 2 - (b.tagBox!.x + b.tagBox!.w / 2));
      expect(byX.map((p) => p.id), `${view}: fixture check: left to right`).toEqual(['P2', 'P3', 'P1', 'P4', 'P5']);
      byX.forEach((p, i) => {
        const row = i % 2;
        expect(Math.abs(p.tagBox!.y - (line + 6 + 40 * row)), `${view} ${p.id}: row ${row + 1}, top ${p.tagBox!.y} against ${line + 6 + 40 * row}`).toBeLessThanOrEqual(TOL);
      });
    }
  });

  it('AC-M16-09: the rule is "less than 8 px between neighbours": River crossing zoomed out until its slots are 60 px apart staggers too (P2 and P3 in the first row, P1 below)', () => {
    const id: RiverId = 'river-crossing';
    const level = river(id);
    const camera = cameraFor(id, 'ipad', 15); // slots 4 m apart: 60 px, narrower than a tag
    const line = lineScreenY(level, camera);
    const rows = Object.fromEntries(piersOf(gameOn(id), camera).map((p) => [p.id, Math.round((p.tagBox!.y - (line + 6)) / 40)]));
    expect(rows).toEqual({ P1: 1, P2: 0, P3: 0 });
  });

  it('AC-M16-09: stagger exactly when some two neighbours would be closer than 8 px in one row (checked at six zooms on both rivers)', () => {
    for (const id of ['river-crossing', 'heavy-river'] as RiverId[]) {
      for (const zoom of [12, 20, 25.75, 31.7, 40.75, 60]) {
        const camera = cameraFor(id, 'laptop', zoom);
        const line = lineScreenY(river(id), camera);
        const piers = piersOf(gameOn(id), camera);
        const boxes = piers.map((p) => p.tagBox!).sort((a, b) => a.x - b.x);
        const tight = boxes.some((b, i) => i > 0 && b.x - (boxes[i - 1].x + boxes[i - 1].w) < 8);
        const rows = new Set(piers.map((p) => Math.round((p.tagBox!.y - (line + 6)) / 40)));
        const where = `${id} at ${zoom} px/m`;
        if (tight) {
          // Alternating rows are what the rule asks for; whether they now clear each other is the browser test's business.
          expect([...rows].sort(), where).toEqual([0, 1]);
        } else expect([...rows], `${where}: roomy tags stay in one row`).toEqual([0]);
      }
    }
  });
});

describe('AC-M16-09 / AC-M16-10: the box of every pier, bought or not, runs from its top to the bed', () => {
  it('AC-M16-10: `box` is the column x ± 0.5 m from the slot’s top down to the bed, for bought and unbought piers on both rivers', () => {
    for (const id of ['river-crossing', 'heavy-river'] as RiverId[]) {
      const game = gameOn(id);
      game.editor.buyPier('P2');
      const level = river(id);
      const camera = cameraFor(id, 'laptop');
      const zoom = camera.zoom;
      for (const p of piersOf(game, camera)) {
        const slot = level.pierSlots!.find((s) => s.id === p.id)!;
        const top = camera.worldToScreen({ x: slot.x, y: slot.y });
        const foot = camera.worldToScreen({ x: slot.x, y: bedAt(level, slot.x) });
        const where = `${id} ${p.id} (${p.state})`;
        expect(Math.abs(p.box.x + p.box.w / 2 - top.x), `${where}: centred`).toBeLessThanOrEqual(TOL);
        expect(Math.abs(p.box.w - zoom), `${where}: 1 m wide`).toBeLessThanOrEqual(TOL);
        expect(Math.abs(p.box.y - top.y), `${where}: top`).toBeLessThanOrEqual(TOL);
        expect(Math.abs(p.box.y + p.box.h - foot.y), `${where}: foot at the bed (${foot.y})`).toBeLessThanOrEqual(TOL);
      }
    }
  });

  it('AC-M16-10: the water is drawn again over every pier’s part below the line, at 60% opacity: `water` = { y: the line, alpha: 0.6 }', () => {
    for (const id of ['river-crossing', 'heavy-river'] as RiverId[]) {
      const game = gameOn(id);
      game.editor.buyPier('P1');
      const camera = cameraFor(id, 'ipad');
      const line = lineScreenY(river(id), camera);
      const piers = piersOf(game, camera);
      expect(piers.some((p) => p.state === 'bought') && piers.some((p) => p.state === 'slot'), 'fixture check: one bought, others not').toBe(true);
      for (const p of piers) {
        expect(p.water, `${id} ${p.id}`).not.toBeNull();
        expect(p.water!.alpha, `${id} ${p.id}`).toBe(0.6);
        expect(Math.abs(p.water!.y - line), `${id} ${p.id}: the water line`).toBeLessThanOrEqual(TOL);
      }
    }
  });
});
