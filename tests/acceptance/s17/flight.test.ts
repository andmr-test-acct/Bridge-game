// S17 PR B (AC-S17-09, the logic part): the path a carried vehicle is drawn on. Only the start is exact; the rest are the
// criteria's targets, asserted loosely (check in play-test).
//
// CONTRACT for the build: src/render/tornado.ts exports flightPose(taken, seconds, funnel): { x, y, heading }, pure.
//   `taken` is a DisasterRun.taken entry, `seconds` the time since its frame, and `funnel` the x (m) of the funnel's middle
//   at that moment (assumed: the criteria don't say what `funnel` is). y is up.
import { describe, expect, it } from 'vitest';
import { tornadoDraw, type TornadoDraw } from './draw-module';
import { tornadoModule, type Taken } from './fixtures';

/** Picked up 3.2 s into a call, on a road from 0 to 12 m. */
const TAKEN: Taken = { vehicle: 0, frame: 192, x: 7, y: 0.2, heading: 0.1 };

async function flight(draw: TornadoDraw) {
  const { funnelX } = await tornadoModule();
  return Array.from({ length: 181 }, (_, i) => draw.flightPose(TAKEN, i / 60, funnelX((TAKEN.frame + i) / 60, 0, 12)))
    .map((p, i) => ({ ...p, funnel: funnelX((TAKEN.frame + i) / 60, 0, 12) }));
}

describe('AC-S17-09: the flight', () => {
  it('AC-S17-09: it starts where the vehicle was, with no jump', async () => {
    const path = await flight(await tornadoDraw());
    for (const p of path.slice(0, 2)) expect(Math.hypot(p.x - TAKEN.x, p.y - TAKEN.y)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(path[0].heading - TAKEN.heading)).toBeLessThan(0.05);
  });

  it('AC-S17-09: drawn toward the funnel at no more than 13 m/s, up about 5 m in 2 s, then flung out to the left by 3 s', async () => {
    const path = await flight(await tornadoDraw());
    for (let i = 1; i <= 60; i++) expect(Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y) * 60, `frame ${i}`).toBeLessThanOrEqual(13.5);
    const circling = path[90];
    expect(Math.abs(circling.x - circling.funnel), 'inside the funnel').toBeLessThanOrEqual(3.5);
    expect(path[120].y - TAKEN.y).toBeGreaterThan(2);
    expect(path[120].y - TAKEN.y).toBeLessThan(9);
    expect(new Set(path.slice(30, 120).map((p) => p.heading.toFixed(2))).size, 'rocking').toBeGreaterThan(5);
    expect(path[180].x, 'out to the left of the funnel').toBeLessThan(path[180].funnel - 3);
  });

  it('AC-S17-09: the same moment gives the same pose', async () => {
    const draw = await tornadoDraw();
    expect(await flight(draw)).toEqual(await flight(draw));
  });
});
