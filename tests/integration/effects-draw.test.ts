// Integration: the effects and the vehicles drawn into a recording context (M14b). The logic is in the acceptance tests; this
// checks that what effectsAt and drawnVehicles say is what reaches the canvas.
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../src/levels';
import { Camera } from '../../src/render/camera';
import { drawEffects } from '../../src/render/effects-draw';
import { effectsAt, snapEffects } from '../../src/render/effects';
import { drawVehicle } from '../../src/render/vehicle-draw';
import { vehiclesFromWheels, VEHICLE_LOOKS, type VehicleDrawLook } from '../../src/render/vehicle-looks';
import { effectRunOf, playOut, viewFor } from '../acceptance/m14/support/effects-run';
import { byId } from '../support/level-ids';
import { recordingContext } from '../support/fake-canvas';
import { wrongAttempt, wrongDesign } from '../support/wrong-attempts';

describe('drawEffects', () => {
  it('draws splinters, puffs and droplets on a failing run, and confetti on a pass', () => {
    const level = byId(LEVELS, 'heavy-river');
    const p = playOut(level, wrongDesign(level, wrongAttempt('heavy-river')));
    const v = viewFor(level);
    const run = effectRunOf(p, v);
    const seen = new Set<string>();
    for (const f of [141, 150, 210]) {
      const es = effectsAt(run, f, v);
      es.forEach((e) => seen.add(e.kind));
      const { ctx, calls } = recordingContext();
      drawEffects(ctx, es);
      if (es.length) expect(calls.some((c) => c.op === 'stroke' || c.op === 'fill')).toBe(true);
    }
    expect([...seen]).toEqual(expect.arrayContaining(['break', 'splash']));

    const first = byId(LEVELS, 'first-crossing');
    const win = playOut(first, first.reference);
    const fv = viewFor(first);
    const es = effectsAt(effectRunOf(win, fv), win.resultFrame + 6, fv);
    const { ctx, calls } = recordingContext();
    drawEffects(ctx, es);
    expect(es.map((e) => e.kind)).toEqual(expect.arrayContaining(['flag', 'confetti']));
    expect(calls.filter((c) => c.op === 'fillRect').length).toBeGreaterThan(10);
  });

  it('draws the ring pop as a ring round the joint', () => {
    const v = viewFor(byId(LEVELS, 'first-crossing'));
    const es = snapEffects([{ source: 'J1', at: { x: 2, y: 0 }, clock: 1 }], 1.02, v);
    const { ctx, calls } = recordingContext();
    drawEffects(ctx, es);
    expect(calls.some((c) => c.op === 'arc')).toBe(true);
    expect(calls.some((c) => c.op === 'stroke')).toBe(true);
  });
});

describe('drawVehicle', () => {
  const camera = new Camera({ center: { x: 5, y: 0 }, zoom: 30, viewport: { width: 1000, height: 600 } });
  const wheelsOf = (type: 'car' | 'truck' | 'heavy-truck') => [0, 2.5, 4, 5.5].slice(0, type === 'heavy-truck' ? 3 : 2).map((x) => ({ x, y: 0 }));

  it('draws each type in each look, outlined in ink, dashed for a ghost, with the convoy roundel', () => {
    for (const type of ['car', 'truck', 'heavy-truck'] as const) {
      for (const look of ['test', 'ghost', 'fa', 'compare'] as VehicleDrawLook[]) {
        const dv = vehiclesFromWheels([{ type, wheels: wheelsOf(type) }], camera, look)[0];
        const { ctx, calls } = recordingContext();
        drawVehicle(ctx, dv);
        expect(calls.some((c) => c.op === 'set:fillStyle' && c.args[0] === VEHICLE_LOOKS[type].body), `${type} ${look}: body`).toBe(true);
        expect(calls.some((c) => c.op === 'set:strokeStyle' && c.args[0] === '#1e1b2e')).toBe(true);
        expect(calls.some((c) => c.op === 'setLineDash' && (c.args[0] as number[]).length > 0), `${type} ${look}: dash`).toBe(look === 'ghost');
        expect(calls.find((c) => c.op === 'set:globalAlpha')?.args[0]).toBe(look === 'test' ? 1 : 0.4);
      }
    }
    const convoy = vehiclesFromWheels([{ type: 'truck', wheels: wheelsOf('truck') }, { type: 'truck', wheels: wheelsOf('truck').map((w) => ({ x: w.x - 9, y: 0 })) }], camera, 'test');
    const { ctx, calls } = recordingContext();
    convoy.forEach((d) => drawVehicle(ctx, d));
    expect(calls.filter((c) => c.op === 'fillText').map((c) => c.args[0])).toEqual(['1', '2']);
  });
});
