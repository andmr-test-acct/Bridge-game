// AC-S3-04: the starter falls at Severe and survivors hold, on the Sandbox's 12 m site with the car. The shake starts
// at frame 0 with the car waiting at its start (seed 1, the first press). The press-frame sweep is the other case: the
// car's traffic repeats from frame 0 and the shake starts at frame k, as in destroy-evidence.md.
import { describe, expect, it } from 'vitest';
import { designCost } from '../../../src/core/design';
import type { Simulation } from '../../../src/physics/dynamic/simulation';
import { eventRun, firstCrossing, NEVER, plan, roadMembers, shookWithin, SITE, starter, starterJson } from './support';

/** Long enough for a shake and the collapse (the trial's cut came 3.6 s after the press). */
const FRAMES = 1200;
const breakTime = (sim: Simulation) => sim.breaks.map((b) => b.member ?? b.anchor);
const turn = () => new Promise((r) => setImmediate(r));

describe('AC-S3-04', () => {
  it('AC-S3-04: the starter stands through at least 20 crossings of ordinary traffic, with nothing broken', () => {
    expect(designCost(starter(), SITE.anchors), 'fixture check: the pictured starter').toBe(starterJson().site.cost);
    const { sim } = eventRun(SITE, starter(), plan('severe', { startFrame: NEVER }), { repeat: true });
    let crossings = 0;
    let home = false;
    for (let f = 0; f < 20 * 600 && crossings < 20; f++) {
      sim.step();
      const now = sim.vehicles[0]?.finished ?? false;
      if (now && !home) crossings++;
      home = now;
    }
    expect(crossings).toBeGreaterThanOrEqual(20);
    expect(breakTime(sim)).toEqual([]);
  });

  it('AC-S3-04: at Strong the starter stands, with nothing broken', () => {
    expect(shookWithin(SITE, starter(), plan('strong'), 300), 'fixture check: the ground moved').toBe(true);
    const { sim } = eventRun(SITE, starter(), plan('strong'), { repeat: true });
    for (let f = 0; f < FRAMES; f++) sim.step();
    expect(breakTime(sim)).toEqual([]);
  });

  it('AC-S3-04: at Severe the earthquake alone cuts the starter’s road', () => {
    const { sim } = eventRun(SITE, starter(), plan('severe'), { repeat: true });
    const road = roadMembers(starter());
    for (let f = 0; f < FRAMES && !sim.breaks.some((b) => b.member && road.includes(b.member)); f++) sim.step();
    expect(sim.breaks.filter((b) => b.member && road.includes(b.member)).length, 'road pieces broken').toBeGreaterThan(0);
    expect(sim.result().failure?.event).toMatchObject({ kind: 'quake', strength: 'severe' });
  });

  it('AC-S3-04: with traffic off the starter stands even at Extreme', () => {
    expect(shookWithin(SITE, starter(), plan('extreme'), 300, { vehicles: [] }), 'fixture check: the ground moved').toBe(true);
    const { sim } = eventRun(SITE, starter(), plan('extreme'), { vehicles: [] });
    for (let f = 0; f < FRAMES; f++) sim.step();
    expect(sim.vehicles).toEqual([]);
    expect(breakTime(sim)).toEqual([]);
  });

  it('AC-S3-04: First crossing’s reference design holds at Extreme', () => {
    const { level, design } = firstCrossing();
    expect(shookWithin(level, design, plan('extreme'), 300), 'fixture check: the ground moved').toBe(true);
    const { sim } = eventRun(level, design, plan('extreme'), { repeat: true });
    for (let f = 0; f < FRAMES; f++) sim.step();
    expect(breakTime(sim)).toEqual([]);
    expect(sim.vehicles.some((v) => v.fallen)).toBe(false);
  });

  // Slow: 480 runs of up to 1,080 frames, about 2 minutes. It stops as soon as 470 can't be reached.
  it('AC-S3-04: a sweep of press frames 0 to 479 at Severe cuts the road at 470 or more', async () => {
    const road = roadMembers(starter());
    const missed: number[] = [];
    for (let press = 0; press < 480 && missed.length <= 10; press++) {
      const { sim } = eventRun(SITE, starter(), plan('severe', { startFrame: press }), { repeat: true });
      let cut = false;
      for (let f = 0; f < press + 600 && !cut; f++) {
        const before = sim.breaks.length;
        sim.step();
        cut = sim.breaks.length > before && sim.breaks.some((b) => b.member !== undefined && road.includes(b.member));
      }
      if (!cut) missed.push(press);
      if (press % 10 === 9) await turn();
    }
    console.log(`AC-S3-04 sweep record: missed press frames [${missed.join(', ')}]`);
    expect(missed.length, `press frames that did not cut the road: ${missed.join(', ')}`).toBeLessThanOrEqual(10);
  }, 600_000);
});
