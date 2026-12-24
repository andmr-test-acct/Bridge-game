// M14b acceptance, each vehicle drawn as its type, on its wheels (AC-M14-10, the logic half), checked as data through
// drawnVehicles(game, camera, look). Docs: docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects".
//
// Contract (tests/support/hook-m14b.ts has the full list):
//   src/render/vehicle-looks.ts  VEHICLE_LOOKS (sizes), drawnVehicles(game, camera, look): DrawnVehicle[], `look` being M14c's SceneryLook
//                                ('test' while a test runs, 'replay' while the replay is open).
// Meanings the tests fix: angles are atan2 in screen coordinates from the rear wheel's contact to the front wheel's (the front wheel is
// the one with the larger world x); the box's bottom edge runs through the contacts; the box's front-bottom corner is frontOverhangM
// beyond the front contact. The criterion's "everything drawn lies inside the box plus 2 px" needs drawVehicle's own signature and is
// the build's integration test (the criteria's "Implementation tests expected"), not tested here.
// Probed here (scratch, 2026-12-07, this branch): Soft ground's wrong attempt, replay frame 144, a falling truck tilted about 17 degrees.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { Camera } from '../../../src/render/camera';
import { drawnVehicles, VEHICLE_LOOKS } from '../../../src/render/vehicle-looks';
import type { DrawnVehicle } from '../../support/hook-m14b';
import { playOut } from './support/effects-run';
import { byId } from '../../support/level-ids';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';

const ZOOM = 30;
const camera = (cx = 10) => new Camera({ center: { x: cx, y: -2 }, zoom: ZOOM, viewport: { width: 1280, height: 800 } });
type P = { x: number; y: number };
const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: P, b: P) => a.x * b.x + a.y * b.y;
const len = (a: P) => Math.hypot(a.x, a.y);
const close = (a: P, b: P, tol: number) => len(sub(a, b)) <= tol;

/** Every rule of "on its wheels", for one drawn vehicle against the wheel points the physics reports (metres). */
function expectOnWheels(dv: DrawnVehicle, reported: P[], cam: Camera, where: string): void {
  const look = VEHICLE_LOOKS[dv.type];
  expect(dv.wheels.length, `${where}: one drawn wheel per reported wheel`).toBe(reported.length);
  const world = reported.map((w) => ({ w, s: cam.worldToScreen(w) }));
  for (const [k, c] of world.entries()) {
    const d = dv.wheels.find((q) => close(q.contact, c.s, 0.5));
    expect(d, `${where}: wheel ${k}'s contact is the reported point within 0.5 px`).toBeDefined();
  }
  const order = [...world].sort((a, b) => a.w.x - b.w.x);
  const rear = order[0].s;
  const front = order[order.length - 1].s;
  const axis = sub(front, rear);
  const angle = Math.atan2(axis.y, axis.x);
  expect(Math.abs(dv.tilt - angle), `${where}: tilt ${dv.tilt} against the wheels' ${angle}`).toBeLessThanOrEqual(0.01);

  const [rb, fb, ft, rt] = dv.box;
  expect(Math.abs(Math.atan2(fb.y - rb.y, fb.x - rb.x) - angle), `${where}: the box's bottom edge runs along the tilt`).toBeLessThanOrEqual(0.01);
  const dir = { x: Math.cos(angle), y: Math.sin(angle) };
  for (const c of world) {
    const off = Math.abs((c.s.x - rb.x) * dir.y - (c.s.y - rb.y) * dir.x);
    expect(off, `${where}: the bottom edge passes through every contact (off by ${off.toFixed(2)} px)`).toBeLessThanOrEqual(1);
  }
  expect(Math.abs(len(sub(fb, rb)) - look.lengthM * ZOOM), `${where}: ${look.lengthM} m long`).toBeLessThanOrEqual(1);
  expect(Math.abs(len(sub(rt, rb)) - look.heightM * ZOOM), `${where}: ${look.heightM} m tall`).toBeLessThanOrEqual(1);
  expect(close(sub(ft, rt), sub(fb, rb), 0.5), `${where}: a rectangle`).toBe(true);
  expect(Math.abs(dot(sub(rt, rb), dir)), `${where}: the sides are square to the bottom`).toBeLessThanOrEqual(0.5);
  expect(Math.abs(dot(sub(fb, front), dir) - look.frontOverhangM * ZOOM), `${where}: starts ${look.frontOverhangM} m ahead of the front wheel`).toBeLessThanOrEqual(1);

  const up = { x: (rt.x - rb.x) / len(sub(rt, rb)), y: (rt.y - rb.y) / len(sub(rt, rb)) };
  for (const w of dv.wheels) {
    const off = sub(w.centre, w.contact);
    expect(Math.abs(len(off) - look.wheelRadiusM * ZOOM), `${where}: the wheel centre is ${look.wheelRadiusM} m from its contact`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(w.radius - look.wheelRadiusM * ZOOM), `${where}: the wheel's radius`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(dot(off, dir)), `${where}: the centre is square to the wheel line`).toBeLessThanOrEqual(0.5);
    expect(dot(off, up), `${where}: the centre is on the body's side`).toBeGreaterThan(0);
  }
}

function testing(levelId: string, frames: number): Game {
  const level = byId(LEVELS, levelId);
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(level.reference));
  game.startTest();
  for (let i = 0; i < frames; i++) game.test!.advance(1 / 60);
  expect(game.test!.sim.frameIndex, `${levelId}: the run really ran ${frames} frames`).toBe(frames);
  return game;
}

describe('AC-M14-10: each vehicle is drawn as its type, on its wheels', () => {
  it('AC-M14-10: the sizes are the table (drawing only: the car 2.0 m tall, both trucks 2.6 m)', () => {
    const table = {
      car: { lengthM: 3.65, heightM: 2.0, frontOverhangM: 0.7, wheelRadiusM: 0.36 },
      truck: { lengthM: 5.75, heightM: 2.6, frontOverhangM: 0.75, wheelRadiusM: 0.48 },
      'heavy-truck': { lengthM: 7.25, heightM: 2.6, frontOverhangM: 0.75, wheelRadiusM: 0.5 },
    } as const;
    for (const [id, want] of Object.entries(table)) {
      const l = VEHICLE_LOOKS[id as keyof typeof table];
      expect({ lengthM: l.lengthM, heightM: l.heightM, frontOverhangM: l.frontOverhangM, wheelRadiusM: l.wheelRadiusM }, id).toEqual(want);
    }
  });

  it('AC-M14-10: in Test mode, every level’s reference draws its vehicles as their types, on the reported wheels, numbered only in a convoy', () => {
    const cam = camera();
    const seen = new Set<string>();
    for (const level of LEVELS) {
      const game = testing(level.id, 60);
      const sim = game.test!.sim.vehicles;
      const drawn = drawnVehicles(game, cam, 'test');
      expect(drawn.length, `${level.id}: one drawn vehicle per vehicle`).toBe(sim.length);
      for (const [i, dv] of drawn.entries()) {
        expect(dv.index, `${level.id}: index`).toBe(i);
        expect(dv.type, `${level.id}: vehicle ${i}'s type`).toBe(sim[i].id);
        expect(dv.look, `${level.id}: the test look`).toBe('test');
        seen.add(dv.type);
        expectOnWheels(dv, sim[i].wheels, cam, `${level.id} vehicle ${i}`);
      }
      const convoy = sim.length === 2 && sim.every((v) => v.id === 'truck');
      expect(drawn.map((d) => d.number), `${level.id}: roundels`).toEqual(convoy ? [1, 2] : sim.map(() => null));
    }
    expect([...seen].sort(), 'fixture check: the levels between them use all three types').toEqual(['car', 'heavy-truck', 'truck']);
  });

  it('AC-M14-10: on Last crossing the convoy’s trucks are numbered 1 (leading, index 0) and 2, and their drawn bodies are 1.25 m apart (3.00 m between axles)', () => {
    const cam = camera(10);
    const game = testing('last-crossing', 60);
    const sim = game.test!.sim.vehicles;
    const drawn = drawnVehicles(game, cam, 'test');
    expect(drawn.map((d) => [d.index, d.type, d.number])).toEqual([[0, 'truck', 1], [1, 'truck', 2]]);
    // Fixture check: probed 3.00 m from one's rear axle to the next one's front axle, so the leading truck is ahead.
    const rearOfLeader = Math.min(...sim[0].wheels.map((w) => w.x));
    const frontOfFollower = Math.max(...sim[1].wheels.map((w) => w.x));
    expect(rearOfLeader - frontOfFollower, 'fixture check: 3.00 m axle to axle').toBeCloseTo(3.0, 1);
    const gap = Math.hypot(drawn[0].box[0].x - drawn[1].box[1].x, drawn[0].box[0].y - drawn[1].box[1].y);
    expect(Math.abs(gap - 1.25 * ZOOM), `the bodies are 1.25 m apart (${(gap / ZOOM).toFixed(2)} m)`).toBeLessThanOrEqual(1.5);
  });

  it('AC-M14-10: in the replay of Soft ground’s wrong attempt at frame 144 the truck is falling, tilted about 17 degrees, and its body tilts with its wheels', () => {
    const level = byId(LEVELS, 'soft-ground');
    const played = playOut(level, wrongDesign(level, wrongAttempt('soft-ground')));
    expect(played.won, 'fixture check: the wrong attempt loses').toBe(false);
    const game = played.game;
    const player = game.replay!.player;
    player.seek(144);
    const cam = camera(10);
    const reported = player.sim.vehicles;
    expect(reported[0].state, 'fixture check: the truck is falling').toBe('falling');
    const drawn = drawnVehicles(game, cam, 'replay');
    const real = drawn.filter((d) => d.look === 'test');
    expect(real.length, 'one real vehicle (any ghosts are drawn as ghosts)').toBe(reported.length);
    expectOnWheels(real[0], reported[0].wheels, cam, 'soft-ground frame 144');
    expect(Math.abs((Math.abs(real[0].tilt) * 180) / Math.PI - 17), `tilt ${((real[0].tilt * 180) / Math.PI).toFixed(1)} degrees (probed: 17)`).toBeLessThanOrEqual(2);
  });

  it('AC-M14-10: a vehicle that tips past vertical as it falls keeps its front at the front (play-test, 2026-12-24)', () => {
    // The heavy truck on Stronger stuff's own bridge, as in a remix: the road drops away, and the nose swings under at 3.10 s.
    const level = byId(LEVELS, 'stronger-stuff');
    const game = new Game({ ...level, vehicleChoice: true });
    game.setVehicleChoice('heavy-truck');
    game.editor.loadDesign(JSON.stringify(level.reference));
    game.startTest();
    const cam = camera();
    let before: number | null = null;
    let pastVertical = false;
    for (let i = 0; i < 200; i++) {
      game.test!.advance(1 / 60);
      const { wheels } = game.test!.sim.vehicles[0];
      const front = cam.worldToScreen(wheels[0]);
      const rear = cam.worldToScreen(wheels[wheels.length - 1]);
      pastVertical ||= front.x < rear.x;
      const { tilt } = drawnVehicles(game, cam, 'test')[0];
      const turned = Math.abs(Math.atan2(Math.sin(tilt - (before ?? tilt)), Math.cos(tilt - (before ?? tilt))));
      expect(turned, `frame ${i + 1}: the drawing turns ${((turned * 180) / Math.PI).toFixed(1)} degrees in one frame`).toBeLessThan(0.2);
      expect(tilt, `frame ${i + 1}: from the rear wheel to the front one`).toBeCloseTo(Math.atan2(front.y - rear.y, front.x - rear.x), 6);
      before = tilt;
    }
    expect(pastVertical, 'fixture check: the truck tips past vertical').toBe(true);
  });
});
