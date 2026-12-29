// Sydney's backdrop (AC-M26-15, AC-M26-16), checked without a canvas: what it draws, and where.
import { describe, expect, it } from 'vitest';
import { Camera } from '../../../src/render/camera';
import { drawHarbour, drawTowers } from '../../../src/render/harbour';

/** A context that notes each fill: its color and the world points of its path (or its rectangle). */
function recorder(camera: Camera) {
  const fills: { colour: unknown; xs: number[]; ys: number[] }[] = [];
  let points: { x: number; y: number }[] = [];
  const add = (x: number, y: number) => points.push(camera.screenToWorld({ x, y }));
  const note = (colour: unknown) => fills.push({ colour, xs: points.map((p) => p.x), ys: points.map((p) => p.y) });
  const ctx = {
    fillStyle: '' as unknown,
    strokeStyle: '',
    lineWidth: 1,
    beginPath: () => void (points = []),
    moveTo: add,
    lineTo: add,
    bezierCurveTo: (_a: number, _b: number, _c: number, _d: number, x: number, y: number) => add(x, y),
    closePath: () => {},
    stroke: () => {},
    fill: () => note(ctx.fillStyle),
    fillRect: (x: number, y: number, w: number, h: number) => {
      points = [];
      add(x, y);
      add(x + w, y + h);
      note(ctx.fillStyle);
    },
    createLinearGradient: () => ({ addColorStop: () => {} }),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, fills };
}

/** The view the game gives the bridge at 1366 x 768, roughly. */
const camera = () => new Camera({ center: { x: 16, y: -0.5 }, zoom: 33, viewport: { width: 1366, height: 768 } });

describe('the Sydney backdrop', () => {
  it('stays under the road, with water down to the bottom of the view and the Opera House’s shells', () => {
    const c = camera();
    const { ctx, fills } = recorder(c);
    drawHarbour(ctx, c);
    expect(Math.max(...fills.flatMap((f) => f.ys))).toBeLessThan(0);
    const bottom = c.screenToWorld({ x: 0, y: 768 }).y;
    expect(Math.min(...fills.flatMap((f) => f.ys))).toBeLessThanOrEqual(bottom + 1e-9);
    const shells = fills.filter((f) => f.colour === '#ffe9d6');
    expect(shells).toHaveLength(5);
    for (const x of shells.flatMap((f) => f.xs)) expect(x > 12 && x < 24).toBe(true);
  });

  it('puts the stone towers at the two ends, not across the span', () => {
    const c = camera();
    const { ctx, fills } = recorder(c);
    drawTowers(ctx, c);
    const xs = fills.flatMap((f) => f.xs);
    expect(xs.some((x) => x < 0)).toBe(true);
    expect(xs.some((x) => x > 32)).toBe(true);
    expect(xs.filter((x) => x > 0.5 && x < 31.5)).toEqual([]);
  });
});
