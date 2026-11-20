// Integration: Game Test mode, the renderer and the test hook together.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { drawDesign } from '../../src/render/design-renderer';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../src/render/stress-colours';
import { createTestHook } from '../../src/testing/test-hook';
import { recordingContext } from '../support/fake-canvas';
import { REPO_ROOT } from '../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');

function setup() {
  const game = new Game(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))));
  game.editor.loadDesign(read('designs/m4-king-post.json'));
  const camera = new Camera({ center: { x: 2, y: 1 }, zoom: 60, viewport: { width: 800, height: 600 } });
  const hook = createTestHook({ game, camera, requestRender: vi.fn() });
  return { game, camera, hook };
}

describe('Vehicle choice and starting speed', () => {
  it('in a level that allows it, the choice feeds Test mode and Force Analysis; loading a level resets it', () => {
    const { game } = setup();
    game.loadLevel({ ...game.level, vehicleChoice: true, vehicles: ['car'] });
    game.editor.loadDesign(read('designs/m4-king-post.json'));
    expect(game.vehicleChoice).toBe('car');
    game.analysis.setOpen(true);
    game.analysis.setLoadCase('vehicle');
    const revision = game.analysis.revision;
    game.setVehicleChoice('truck-convoy');
    expect(game.analysis.revision).toBeGreaterThan(revision);
    expect(game.analysis.vehicle()?.id).toBe('truck-convoy');
    expect(game.vehicleLevel.vehicles).toEqual(['truck', 'truck']);
    game.startTest();
    expect(game.test!.info().vehicles).toEqual(['truck', 'truck']);
    game.setVehicleChoice('car'); // locked during a test
    expect(game.vehicleChoice).toBe('truck-convoy');
    game.resetTest();
    game.loadLevel(parseLevelSpec(JSON.parse(read('levels/m4-analysis.json'))));
    expect(game.vehicleChoice).toBe('car');
  });

  it('a level without vehicleChoice ignores the picker', () => {
    const { game } = setup();
    game.setVehicleChoice('heavy-truck');
    expect(game.vehicleChoice).toBe('car');
    expect(game.vehicleLevel).toBe(game.level);
  });

  it('a test starts at the chosen speed', () => {
    const { game } = setup();
    game.setStartSpeed(0.25);
    game.startTest();
    expect(game.test!.speed).toBe(0.25);
  });
});

describe('Test mode', () => {
  it('starts from the design, closes Force Analysis and cancels placing; reset leaves the design untouched', () => {
    const { game, hook } = setup();
    const before = JSON.stringify(hook.getDesign());
    game.analysis.setOpen(true);
    game.builder.pointerDown({ world: { x: 0, y: 0 }, pxToWorld: 0.02 });
    const changes = vi.fn();
    game.subscribe(changes);
    game.startTest();
    expect(changes).toHaveBeenCalledWith('change');
    expect(game.analysis.open).toBe(false);
    expect(game.builder.placing).toBeNull();
    game.test!.advance(0.2);
    expect(hook.getSim()).toMatchObject({ running: true, paused: false, speed: 1 });
    expect(hook.getSim()!.time).toBeCloseTo(0.2, 9);
    game.resetTest();
    expect(hook.getSim()).toBeNull();
    expect(JSON.stringify(hook.getDesign())).toBe(before);
  });

  it('loading another level ends the test', () => {
    const { game } = setup();
    game.startTest();
    game.loadLevel(game.level);
    expect(game.test).toBeNull();
  });

  it('draws members in their stress band colours from the simulated positions, and broken members as stubs', () => {
    const { game, camera } = setup();
    game.startTest();
    game.test!.advance(0.1);
    let { ctx, calls } = recordingContext();
    drawDesign(ctx, camera, game);
    const strokes = calls.filter((c) => c.op === 'set:strokeStyle').map((c) => c.args[0]);
    for (const m of game.test!.info().members) expect(strokes).toContain(m.colour);
    expect(Object.values(STRESS_COLOURS)).toContain(game.test!.info().members[0].colour);

    // The wood reference truss breaks under the truck.
    game.loadLevel(parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles: ['truck'] }));
    game.editor.loadDesign(read('designs/balance-warren.json'));
    game.startTest();
    for (let i = 0; i < 40 && !game.test!.info().members.some((m) => m.broken); i++) game.test!.advance(0.25);
    expect(game.test!.info().members.some((m) => m.broken)).toBe(true);
    ({ ctx, calls } = recordingContext());
    drawDesign(ctx, camera, game);
    expect(calls.filter((c) => c.op === 'set:strokeStyle').map((c) => c.args[0])).toContain(BROKEN_COLOUR);
  });
});
