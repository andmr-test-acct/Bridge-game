// M18a2 (rewritten 2026-12-19, Direction B): stone's irregular courses (AC-M18-11) and its name in messages (AC-M18-12), at unit level.
import { describe, expect, it } from 'vitest';
import { MATERIAL_IDS, MAIN_MATERIAL_IDS, materialName } from '../../../src/core/materials';
import { stoneJoints } from '../../../src/render/looks';
import { drawMember } from '../../../src/render/structure-draw';
import { wholeMember } from '../../../src/render/structure';
import { recordingContext } from '../../support/fake-canvas';

const near = (a: number[], b: number[]) => {
  expect(a.length).toBe(b.length);
  a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 9));
};

describe('stone: names', () => {
  it('materialName: "Stone" for masonry; the capitalised ID for the four main materials and anything else', () => {
    expect(materialName('masonry')).toBe('Stone');
    for (const id of MAIN_MATERIAL_IDS) expect(materialName(id)).toBe(id.charAt(0).toUpperCase() + id.slice(1));
    expect(materialName('unknown')).toBe('Unknown');
    expect(MATERIAL_IDS).toHaveLength(5);
  });
});

describe('stone: block lengths (BLOCK = 0.50, 0.35, 0.60, 0.45, 0.65, 0.40, 0.55, 0.50 m)', () => {
  it('a 4 m member at 40 px/m has 7 joints, at 0.5, 0.85, 1.45, 1.9, 2.55, 2.95 and 3.5 m (4.0 is within 0.25 m of the end)', () => {
    near(stoneJoints(4, 40), [0.5, 0.85, 1.45, 1.9, 2.55, 2.95, 3.5]);
  });

  it('the stop rule: the first candidate less than 0.25 m from the end is not drawn, so the last block is 0.25 m or more', () => {
    near(stoneJoints(1, 100), [0.5]); // 0.85 is 0.15 m from the end: stop, and no joint is drawn there
    near(stoneJoints(1.1, 100), [0.5, 0.85]); // 0.85 is 0.25 m from the end: kept; the next (1.45) passes the end
    expect(stoneJoints(0.4, 100), 'a short piece has none').toEqual([]);
    expect(stoneJoints(0, 100)).toEqual([]);
  });

  it('the table wraps after eight blocks (sum 4.0 m): the ninth block is 0.50 m again', () => {
    near(stoneJoints(6, 100).slice(7), [4.0, 4.5, 4.85, 5.45]);
  });

  it('the 8 px rule: at 23 px/m or more nothing is skipped; at 10 px/m joints closer than 8 px to the last one are skipped', () => {
    expect(stoneJoints(4, 23).length).toBe(7);
    // 10 px/m: 0.5 m = 5 px (skipped), 0.85 = 8.5 px (kept), 1.45 = 6 px after it (skipped), 1.9 = 10.5 px after (kept) ...
    near(stoneJoints(4, 10), [0.85, 1.9, 2.95]);
    for (const z of [8, 10, 15, 20]) {
      const j = stoneJoints(4, z);
      for (let i = 0; i < j.length; i++) expect((j[i] - (j[i - 1] ?? 0)) * z, `gap ${i} at ${z} px/m`).toBeGreaterThanOrEqual(8 - 1e-9);
      if (j.length) expect((4 - j[j.length - 1]) * z, `end gap at ${z} px/m`).toBeGreaterThanOrEqual(8 - 1e-9);
    }
  });

  it('the same piece gives the same joints every time', () => {
    expect(stoneJoints(3.3, 37)).toEqual(stoneJoints(3.3, 37));
  });
});

describe('stone: drawing', () => {
  function draw(zoom: number, lengthM = 4) {
    const { ctx, calls } = recordingContext();
    drawMember(ctx, wholeMember({ id: 'M1', material: 'masonry', look: 'build', from: { x: 0, y: 0 }, to: { x: lengthM * zoom, y: 0 }, zoom }));
    return calls;
  }

  it('the joints are one 2 px stroke of #3d3830 with a moveTo for each; the dark blocks are strokes of #948e84 over the fill', () => {
    const calls = draw(40);
    let colour = '';
    let width = 0;
    let moves = 0;
    let jointMoves = 0;
    let darkStrokes = 0;
    for (const c of calls) {
      if (c.op === 'set:strokeStyle') colour = String(c.args[0]);
      if (c.op === 'set:lineWidth') width = Number(c.args[0]);
      if (c.op === 'beginPath') moves = 0;
      if (c.op === 'moveTo') moves++;
      if (c.op === 'stroke' && colour === '#3d3830' && width === 2) jointMoves = moves;
      if (c.op === 'stroke' && colour === '#948e84') darkStrokes++;
    }
    expect(jointMoves).toBe(7);
    // 7 joints make 8 blocks; the odd ones (1, 3, 5, 7) are dark.
    expect(darkStrokes).toBe(4);
  });

  it('fewer joints when zoomed out', () => {
    const joints = (zoom: number) => draw(zoom).filter((c) => c.op === 'moveTo').length;
    expect(joints(10)).toBeLessThan(joints(40));
  });
});
