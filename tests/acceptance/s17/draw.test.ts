// S17 PR B (AC-S17-08, the logic part): how the tornado looks, and its colors. Criteria: docs/acceptance/S17-tornado.md.
//
// CONTRACT for the build: src/render/tornado.ts exports
//   TORNADO_COLOURS = { funnel, light, dark, sky, dust, planks, leaves, arrows } (the key names are the test writer's);
//   tornadoLook(since, strength, reduceMotion): { shown, sky, turn, arrows, rubbish }, pure (meanings: hook-s17.ts).
//   It loads in Node (nothing at module level touches the DOM), as src/render/snow.ts does.
import { describe, expect, it } from 'vitest';
import { deltaE2000 } from '../../../src/render/looks';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import { STRENGTHS } from '../s03/support';
import { tornadoDraw } from './draw-module';

describe('AC-S17-08: the colors', () => {
  it('AC-S17-08: the probed colors, each at least ΔE2000 18 from the stress colors, broken, the highlight and the Where mark', async () => {
    const { TORNADO_COLOURS } = await tornadoDraw();
    expect(TORNADO_COLOURS).toEqual({
      funnel: '#706a8a', light: '#eeeafa', dark: '#342e4c', sky: '#26223a', dust: '#cec4b6', planks: '#c98a4b', leaves: '#2f5a3a', arrows: '#ffffff',
    });
    const others = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR, '#ffd54f', '#b34f00'];
    for (const [name, colour] of Object.entries(TORNADO_COLOURS))
      for (const other of others) expect(deltaE2000(colour, other), `${name} against ${other}`).toBeGreaterThanOrEqual(18);
  });
});

describe('AC-S17-08: the funnel, sky, arrows and rubbish', () => {
  it('AC-S17-08: the funnel and sky fade in over the first second and out over the last', async () => {
    const { tornadoLook } = await tornadoDraw();
    for (const key of ['shown', 'sky'] as const) {
      const at = (since: number) => tornadoLook(since, 'severe', false)[key];
      const full = at(4);
      expect(full, key).toBeGreaterThan(0);
      expect(full).toBeLessThanOrEqual(1);
      expect(at(0.02), `${key} at the start`).toBeLessThan(full * 0.2);
      expect(at(0.5)).toBeGreaterThan(at(0.02));
      expect(at(0.5), `${key} fading in`).toBeLessThan(full);
      expect(at(1.2)).toBeCloseTo(full, 6);
      expect(at(7.5), `${key} fading out`).toBeLessThan(full);
      expect(at(7.98), `${key} at the end`).toBeLessThan(full * 0.2);
    }
  });

  it('AC-S17-08: the sky is darker at each strength', async () => {
    const { tornadoLook } = await tornadoDraw();
    const [strong, severe, extreme] = STRENGTHS.map((s) => tornadoLook(4, s, false).sky);
    expect(strong).toBeGreaterThan(0);
    expect(severe).toBeGreaterThan(strong);
    expect(extreme).toBeGreaterThan(severe);
  });

  it('AC-S17-08: the bands turn, the arrows are there only while the patch is over the road, and rubbish goes round', async () => {
    const { tornadoLook } = await tornadoDraw();
    const at = (since: number) => tornadoLook(since, 'severe', false);
    expect(at(4).turn).not.toBe(at(4.1).turn);
    for (const since of [2, 4, 6.5]) expect(Number(at(since).arrows), `${since} s`).toBeGreaterThan(0);
    for (const since of [0.5, 1.4, 7.1, 7.9]) expect(Number(at(since).arrows), `${since} s`).toBe(0);
    expect(Number(at(4).rubbish)).toBeGreaterThan(0);
  });

  it('AC-S17-08: with Reduce Motion it stands still, with the same sky and arrows and no rubbish', async () => {
    const { tornadoLook } = await tornadoDraw();
    const turns = new Set<number>();
    for (const since of [0.5, 2, 4, 4.1, 7.5]) {
      const moving = tornadoLook(since, 'extreme', false);
      const still = tornadoLook(since, 'extreme', true);
      turns.add(still.turn);
      expect(still.sky).toBe(moving.sky);
      expect(still.shown).toBe(moving.shown);
      expect(Number(still.arrows) > 0).toBe(Number(moving.arrows) > 0);
      expect(Number(still.rubbish), `${since} s`).toBe(0);
    }
    expect(turns.size, 'the bands never turn').toBe(1);
    expect(Number(tornadoLook(4, 'extreme', false).rubbish), 'fixture check: there is rubbish to drop').toBeGreaterThan(0);
  });

  it('AC-S17-08: the same moment looks the same each time', async () => {
    const { tornadoLook } = await tornadoDraw();
    expect(tornadoLook(3.25, 'extreme', false)).toEqual(tornadoLook(3.25, 'extreme', false));
  });
});
