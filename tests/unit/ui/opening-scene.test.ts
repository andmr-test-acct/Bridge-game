import { describe, expect, it } from 'vitest';
import { openingScene } from '../../../src/ui/opening-scene';

describe('openingScene', () => {
  it.each([
    [1366, 768],
    [1024, 690],
    [768, 1024],
    [320, 200],
  ])('draws every solid part at %i x %i, with no broken number', (w, h) => {
    const svg = openingScene(w, h);
    expect(svg).toContain(`viewBox="0 0 ${w} ${h}"`);
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
    for (const part of ['cliff', 'deck', 'viaduct', 'near-tree', 'truss', 'top-beam', 'truck']) expect(svg, part).toContain(`data-part="${part}"`);
  });
});
