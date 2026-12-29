// S10 PR B (AC-S10-09, the logic part): how the snow looks, and its colours. Criteria: docs/acceptance/S10-snowstorm.md.
//
// CONTRACT for the build: src/render/snow.ts exports
//   SNOW_COLOURS = { snow: '#ffffff', edge: '#8fa6c8', fold: '#c4d2ea', sky: '#7887a5' };
//   snowLook(snow, reduceMotion): { sky, flakes, depth, heap }, pure. `snow` is a recorded frame's event.snow
//     ({ since, pile, laid, road, front }); `since` is null once it has stopped snowing.
//   It loads in Node (nothing at module level touches the DOM), as src/render/rocks.ts does.
import { describe, expect, it } from 'vitest';
import { deltaE2000 } from '../../../src/render/looks';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import { frame, snowDraw } from './draw-module';

describe('AC-S10-09: depth, flakes and sky', () => {
  it('AC-S10-09: caps on a flat piece are about 0.2 m after Strong, 0.36 m after Severe and 0.46 m after Extreme', async () => {
    const { snowLook } = await snowDraw();
    for (const [pile, depth] of [[0.2, 0.2], [1.5, 0.36], [2.5, 0.46]]) {
      expect(Math.abs(snowLook(frame({ since: null, pile }), false).depth - depth), `pile ${pile}`).toBeLessThanOrEqual(0.05);
    }
  });

  it('AC-S10-09: the depth grows with the pile, never shrinks, and stops at 0.6 m', async () => {
    const { snowLook } = await snowDraw();
    let last = 0;
    for (let pile = 0; pile <= 20; pile += 0.05) {
      const { depth } = snowLook(frame({ since: null, pile }), false);
      expect(depth, `pile ${pile}`).toBeGreaterThanOrEqual(last);
      expect(depth).toBeLessThanOrEqual(0.6);
      last = depth;
    }
    expect(snowLook(frame({ since: null, pile: 1.5 }), false).depth).toBeGreaterThan(snowLook(frame({ since: null, pile: 0.2 }), false).depth);
  });

  it('AC-S10-09: flakes (at most 300) and a greyer sky fade in over the first second and out over the last; the caps stay', async () => {
    const { snowLook } = await snowDraw();
    const at = (since: number | null) => snowLook(frame({ since, pile: 1.5 }), false);
    for (const key of ['sky', 'flakes'] as const) {
      const full = at(4)[key];
      expect(full, key).toBeGreaterThan(0);
      expect(at(0.02)[key], `${key} at the start`).toBeLessThan(full * 0.2);
      expect(at(0.5)[key], `${key} fading in`).toBeGreaterThan(0);
      expect(at(0.5)[key]).toBeLessThan(full);
      expect(at(7.5)[key], `${key} fading out`).toBeLessThan(full);
      expect(at(7.98)[key], `${key} at the end`).toBeLessThan(full * 0.2);
      expect(at(null)[key], `${key} once it has stopped`).toBe(0);
    }
    for (let since = 0; since < 8; since += 0.1) {
      expect(at(since).sky).toBeLessThanOrEqual(1);
      expect(at(since).flakes).toBeLessThanOrEqual(300);
      expect(Number.isInteger(at(since).flakes)).toBe(true);
    }
    expect(at(null).depth).toBeGreaterThan(0.3);
  });

  it('AC-S10-09: with Reduce Motion there are no flakes, and the sky and caps are the same', async () => {
    const { snowLook } = await snowDraw();
    for (const since of [0.5, 4, 7.5, null]) {
      const snow = frame({ since, pile: 2.5, road: 2, front: 0.5 });
      const moving = snowLook(snow, false);
      expect(snowLook(snow, true)).toEqual({ ...moving, flakes: 0 });
    }
    expect(snowLook(frame({ since: 4, pile: 2.5 }), false).flakes, 'fixture check: there are flakes to drop').toBeGreaterThan(0);
  });

  it('AC-S10-09: the same frame looks the same each time', async () => {
    const { snowLook } = await snowDraw();
    const snow = frame({ since: 3.25, pile: 1.2 });
    expect(snowLook(snow, false)).toEqual(snowLook({ ...snow }, false));
  });
});

describe('AC-S10-09: colours', () => {
  it('AC-S10-09: the four snow colours, each at least ΔE2000 18 from the stress colours, broken, the highlight and the Where mark', async () => {
    const { SNOW_COLOURS } = await snowDraw();
    expect(SNOW_COLOURS).toEqual({ snow: '#ffffff', edge: '#8fa6c8', fold: '#c4d2ea', sky: '#7887a5' });
    const others = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR, '#ffd54f', '#b34f00'];
    for (const [name, colour] of Object.entries(SNOW_COLOURS))
      for (const other of others) expect(deltaE2000(colour, other), `${name} against ${other}`).toBeGreaterThanOrEqual(18);
  });
});
