// layoutRects (AC-M13-01, 02): the panels' places and the free scene rectangle, DOM-free.
import { describe, expect, it } from 'vitest';
import { layoutRects, sizesFor, type OpenState } from '../../../src/ui/layout';

const LAPTOP = { width: 1280, height: 800 };
const IPAD = { width: 1024, height: 768 };
const none: OpenState = { topBarHeight: 80, analysisBarHeight: 0, leftRail: 'closed', rightRail: false, bandHeight: 0 };
const region = (l: ReturnType<typeof layoutRects>, id: string) => l.regions.find((r) => r.id === id)!;
const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

describe('sizesFor', () => {
  it('uses the laptop sizes from 1200 px wide, the iPad sizes below', () => {
    expect(sizesFor(LAPTOP).topBar).toBeLessThanOrEqual(104); // M20a revision: was 96; 104 with touch, at any width (AC-M20-19)
    expect(sizesFor(LAPTOP)).toMatchObject({ leftRail: 300, rightRail: 340, band: 200, analysisBar: 72 });
    expect(sizesFor(IPAD)).toMatchObject({ topBar: 104, leftRail: 260, rightRail: 300, band: 180, analysisBar: 72 });
  });
});

describe('layoutRects', () => {
  it('with nothing open, the free rectangle is the canvas under the top bar', () => {
    const l = layoutRects(LAPTOP, none);
    expect(l.freeRect).toEqual({ x: 0, y: 80, width: 1280, height: 720 });
    expect(l.regions.map((r) => r.id)).toEqual(['top-bar', 'analysis-bar', 'left-rail', 'right-rail', 'bottom-band']);
    expect(l.regions.filter((r) => r.open).map((r) => r.id)).toEqual(['top-bar']);
    expect(region(l, 'top-bar').rect).toEqual({ x: 0, y: 0, width: 1280, height: 80 });
  });

  it('clamps the top bar, the analysis bar and the band to their largest heights', () => {
    const l = layoutRects(IPAD, { ...none, topBarHeight: 300, analysisBarHeight: 200, bandHeight: 500 });
    expect(region(l, 'top-bar').rect.height).toBe(104);
    expect(region(l, 'analysis-bar').rect).toEqual({ x: 0, y: 104, width: 1024, height: 72 });
    expect(region(l, 'bottom-band').rect.height).toBe(180);
  });

  it('the rails run from under the bars to the bottom; the band sits between them; the free rectangle is the rest', () => {
    const l = layoutRects(LAPTOP, { topBarHeight: 90, analysisBarHeight: 50, leftRail: 'open', rightRail: true, bandHeight: 150 });
    expect(region(l, 'left-rail').rect).toEqual({ x: 0, y: 140, width: 300, height: 660 });
    expect(region(l, 'right-rail').rect).toEqual({ x: 940, y: 140, width: 340, height: 660 });
    expect(region(l, 'bottom-band').rect).toEqual({ x: 300, y: 650, width: 640, height: 150 });
    expect(l.freeRect).toEqual({ x: 300, y: 140, width: 640, height: 510 });
  });

  it('a collapsed left rail is a 44 px tab and still counts as open', () => {
    const l = layoutRects(LAPTOP, { ...none, leftRail: 'collapsed' });
    expect(region(l, 'left-rail')).toMatchObject({ open: true, rect: { x: 0, width: 44 } });
    expect(l.freeRect.x).toBe(44);
  });

  it('no two open regions overlap and none overlaps the free rectangle, in every combination, on both viewports', () => {
    for (const vp of [LAPTOP, IPAD]) {
      for (const analysis of [0, 60]) for (const left of ['closed', 'open', 'collapsed'] as const) for (const right of [false, true]) for (const band of [0, 120, 999]) {
        const l = layoutRects(vp, { topBarHeight: 85, analysisBarHeight: analysis, leftRail: left, rightRail: right, bandHeight: band });
        const open = l.regions.filter((r) => r.open);
        for (let i = 0; i < open.length; i++) {
          expect(overlaps(open[i].rect, l.freeRect), `${open[i].id} vs free`).toBe(false);
          for (let j = i + 1; j < open.length; j++) expect(overlaps(open[i].rect, open[j].rect), `${open[i].id} vs ${open[j].id}`).toBe(false);
        }
        expect(l.freeRect.x).toBeGreaterThanOrEqual(0);
        expect(l.freeRect.x + l.freeRect.width).toBeLessThanOrEqual(vp.width);
        expect(l.freeRect.y + l.freeRect.height).toBeLessThanOrEqual(vp.height);
      }
    }
  });

  it('keeps the minimum free space of AC-M13-02 with the largest panels open', () => {
    const open = { topBarHeight: 999, analysisBarHeight: 0, leftRail: 'open', rightRail: true, bandHeight: 999 } as const;
    expect(layoutRects(LAPTOP, open).freeRect.width).toBeGreaterThanOrEqual(600);
    expect(layoutRects(LAPTOP, open).freeRect.height).toBeGreaterThanOrEqual(400);
    expect(layoutRects(IPAD, open).freeRect.width).toBeGreaterThanOrEqual(400);
    expect(layoutRects(IPAD, open).freeRect.height).toBeGreaterThanOrEqual(300);
    const build = { ...open, rightRail: false, bandHeight: 0 } as const;
    expect(layoutRects(LAPTOP, build).freeRect.width).toBeGreaterThanOrEqual(760);
    expect(layoutRects(LAPTOP, build).freeRect.height).toBeGreaterThanOrEqual(520);
    expect(layoutRects(IPAD, build).freeRect.width).toBeGreaterThanOrEqual(560);
    expect(layoutRects(IPAD, build).freeRect.height).toBeGreaterThanOrEqual(480);
  });
});

describe('the one-row Test bar (AC-M20-29)', () => {
  it('a 46 or 56 px top bar is kept as it is, and the free rectangle starts under it', () => {
    for (const topBarHeight of [46, 56]) expect(layoutRects(IPAD, { ...none, topBarHeight }).freeRect.y).toBe(topBarHeight);
  });
});
