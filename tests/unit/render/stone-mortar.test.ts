// M18a2: stone's mortar lines (AC-M18-11) and its name in messages (AC-M18-12), at unit level.
import { describe, expect, it } from 'vitest';
import { MATERIAL_IDS, MAIN_MATERIAL_IDS, materialName } from '../../../src/core/materials';
import { drawMember } from '../../../src/render/structure-draw';
import { wholeMember } from '../../../src/render/structure';
import { recordingContext } from '../../support/fake-canvas';

/** The number of mortar lines drawn across a stone member 12 m long on screen at this zoom. */
function mortarLines(zoom: number, lengthM = 4): number {
  const { ctx, calls } = recordingContext();
  const m = wholeMember({ id: 'M1', material: 'masonry', look: 'build', from: { x: 0, y: 0 }, to: { x: lengthM * zoom, y: 0 }, zoom });
  drawMember(ctx, m);
  // The mortar's one path holds a moveTo/lineTo pair per line; it's the stroke whose colour is the mortar's.
  let colour = '';
  let moves = 0;
  let counted = 0;
  for (const c of calls) {
    if (c.op === 'set:strokeStyle') colour = String(c.args[0]);
    if (c.op === 'beginPath') moves = 0;
    if (c.op === 'moveTo') moves++;
    if (c.op === 'stroke' && colour === '#7a6a55') counted = moves;
  }
  return counted;
}

describe('stone: names and mortar lines', () => {
  it('materialName: "Stone" for masonry; the capitalised ID for the four main materials and anything else', () => {
    expect(materialName('masonry')).toBe('Stone');
    for (const id of MAIN_MATERIAL_IDS) expect(materialName(id)).toBe(id.charAt(0).toUpperCase() + id.slice(1));
    expect(materialName('unknown')).toBe('Unknown');
    expect(MATERIAL_IDS).toHaveLength(5);
  });

  it('mortar lines are 0.5 m apart, and at least 8 px apart: fewer when zoomed out', () => {
    expect(mortarLines(40)).toBe(8); // 4 m at 0.5 m: 20 px apart
    expect(mortarLines(10)).toBeLessThan(8); // 0.5 m is 5 px, so 8 px apart is used
    expect(mortarLines(10)).toBe(Math.floor((4 * 10 - 2 - 4) / 8) + 1);
    expect(mortarLines(40)).toBeGreaterThan(mortarLines(10));
  });
});
