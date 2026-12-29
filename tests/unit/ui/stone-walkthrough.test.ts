// The Stone arch walkthrough's pictures (AC-M27-04), checked without a canvas: what each step draws, and that the moving ones go round.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Camera } from '../../../src/render/camera';
import { stoneFrame, stoneOverlay } from '../../../src/ui/stone-walkthrough';
import { recordingContext } from '../../support/fake-canvas';

beforeAll(() => void vi.stubGlobal('Path2D', class {}));
afterAll(() => void vi.unstubAllGlobals());

const roads = (page: number, seconds: number, still = false) => stoneFrame(page, seconds, still).design.members.length;

/** What one step draws over the bridge: the words, and how many lines. */
function drawn(page: number, seconds: number, still = false) {
  const { ctx, calls } = recordingContext();
  Object.defineProperty(ctx, 'canvas', { value: { clientWidth: 564, clientHeight: 320 } });
  const camera = new Camera({ center: { x: 4, y: 0.2 }, zoom: 43, viewport: { width: 564, height: 320 } });
  let pressed = 0;
  stoneOverlay(ctx, camera, page, seconds, still, () => void pressed++);
  return { calls, pressed, words: calls.filter((c) => c.op === 'fillText').map((c) => c.args[0]), lines: calls.filter((c) => c.op === 'lineTo').length };
}

describe('the Stone arch walkthrough’s pictures', () => {
  it('lays the road over and over on step 2, and leaves it laid on step 3', () => {
    expect([roads(0, 2), roads(1, 0.5), roads(1, 2), roads(1, 4.5), roads(2, 0.1)]).toEqual([0, 0, 4, 0, 4]);
    expect(roads(1, 0, true), 'still').toBe(4);
  });

  it('draws the Stone picture on step 1, and nothing over the bridge on step 2', () => {
    expect(drawn(0, 0).calls.filter((c) => c.op === 'fillRect')).toHaveLength(1);
    expect(drawn(1, 0).calls).toHaveLength(0);
  });

  it('goes through the three grid sizes on step 3, finer each time, and stays on 0.25 m when still', () => {
    const [one, half, quarter, again] = [0, 1.7, 3.3, 4.9].map((s) => drawn(2, s));
    expect(one.words).toEqual(['View', '1 m', '0.5 m', '0.25 m']);
    expect(one.pressed).toBe(1);
    expect(half.lines).toBeGreaterThan(one.lines);
    expect(quarter.lines).toBeGreaterThan(half.lines);
    expect(again.lines).toBe(one.lines);
    expect(drawn(2, 0, true).lines).toBe(quarter.lines);
  });
});
