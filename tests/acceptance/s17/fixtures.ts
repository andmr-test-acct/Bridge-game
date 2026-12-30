// S17 PR A (tornado: plan, engine, strength rule, pick-up, words, endings, replay data): shared setup and the CONTRACT the
// build must provide, on top of S3's, S4's, S5's, S9's and S10's. Node only. Criteria: docs/acceptance/S17-tornado.md
// (AC-S17-01 to 06; 07 to 13 are PR B's). PR A's files are the *.test.ts files here except draw.test.ts and flight.test.ts.
//
// src/core/event-plan.ts: EventKind adds 'tornado'; a 'tornado' plan has no `aim`. EventCause.kind is 'tornado'.
//   EventMoment gains optional `tornado: { since; x; strength }`, only while the tornado is there.
// src/physics/events/tornado.ts (DOM-free) exports:
//   TORNADO = { strong: 0.5, severe: 6, extreme: 17, other: 0.15, half: 3, pull: 0.5, limit: 12 } (plain, read on each call),
//   TAKES = { strong: [], severe: ['car', 'truck'], extreme: ['car', 'truck', 'heavy-truck', 'monster-truck'] }, REACH = 2.2,
//   LETS_GO = 0.5, TORNADO_SECONDS = 8, PATH = { at: 1.5, seconds: 5.5 },
//   funnelX(since, start, end): number. `start` and `end` are the road's two ends as x values (m); assumed, the criteria
//     don't say whether they are numbers or points.
// src/physics/events/engine.ts: EventCommand adds { type: 'tornado'; strength }. SimEvents adds
//   wind(t): { since: number; lift: number; takes: readonly VehicleId[] } | null. The simulation calls it only inside
//   `if (this.events)`.
// src/physics/dynamic/vehicles.ts: VehicleState adds 'taken' (neither finished nor fallen).
// src/ui/sandbox/disaster-run.ts: choose('tornado'); disaster, lastKind and look may be 'tornado'; atBreak.unlanded may be
//   'tornado'; cutAt: number | null; taken: { vehicle; frame; x; y; heading }[] (`vehicle` is the index in sim.vehicles),
//   emptied by a call; export FLIGHT_SECONDS = 3.
import { expect } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { EventKind, EventPlan, EventStrength } from '../../../src/core/event-plan';
import { loadLevel } from '../../../src/core/level-schema';
import type { LevelSpec } from '../../../src/core/level';
import { vehicleChoiceOf, type VehicleChoice, type VehicleId } from '../../../src/core/vehicles';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { createEvents, type EventCommand, type SimEvents } from '../../../src/physics/events/engine';
import { READY } from '../../../src/sandbox/starter';
import { STARTER } from '../../../src/sandbox/starter-bridge';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { NEVER } from '../s03/support';

export interface Wind { since: number; lift: number; takes: readonly string[] }
export type TornadoEvents = SimEvents & { wind(t: number): Wind | null };
export interface TornadoFrame { since: number; x: number; strength: EventStrength }
export interface Taken { vehicle: number; frame: number; x: number; y: number; heading: number }
export type TornadoRun = DisasterRun & { cutAt: number | null; taken: Taken[] };
export interface TornadoModule {
  TORNADO: { strong: number; severe: number; extreme: number; other: number; half: number; pull: number; limit: number };
  TAKES: Record<EventStrength, readonly VehicleId[]>;
  REACH: number;
  LETS_GO: number;
  TORNADO_SECONDS: number;
  PATH: { at: number; seconds: number };
  funnelX(since: number, start: number, end: number): number;
}
/** The new module, loaded when a test needs it, so each test fails on its own until it exists. */
export const tornadoModule = (): Promise<TornadoModule> => {
  const file = '../../../src/physics/events/tornado';
  return import(/* @vite-ignore */ file) as Promise<TornadoModule>;
};

export const tornadoPlan = (strength: EventStrength, startFrame = 0, seed = 1): EventPlan =>
  ({ version: 1, kind: 'tornado' as 'quake', strength, startFrame, seed });
export const tornadoCall = (strength: EventStrength) => ({ type: 'tornado', strength }) as unknown as EventCommand;
/** Events with no disaster until you command one. */
export const quietEvents = () => createEvents({ version: 1, kind: 'quake', strength: 'strong', startFrame: NEVER, seed: 1 }) as TornadoEvents;
export const windAt = (events: SimEvents, t: number) => {
  const e = events as TornadoEvents;
  if (typeof e.wind !== 'function') throw new Error('SimEvents has no wind(t)');
  return e.wind(t);
};

export interface Bridge { name: string; level: LevelSpec; design: Design }
export const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((raw) => loadLevel(raw));
export const level = (id: string): Bridge => {
  const l = levels.find((x) => x.id === id)!;
  return { name: id, level: l, design: l.reference as Design };
};
export const ready = (name: string): Bridge => {
  const b = READY.find((x) => x.name === name)!;
  return { name, level: b.level, design: b.design };
};
export const readyBridges = (): Bridge[] => READY.map((b) => ready(b.name));
export const starter = (): Bridge => ({ name: 'starter', level: STARTER.level, design: STARTER.design });

export interface Traffic { traffic: boolean; vehicle: VehicleChoice }
export const CAR: Traffic = { traffic: true, vehicle: 'car' };
export const OFF: Traffic = { traffic: false, vehicle: 'car' };
export const withVehicle = (vehicle: VehicleChoice): Traffic => ({ traffic: true, vehicle });

/** Car, traffic off, and the level's own vehicle if a level can choose it (the criteria's "Fixtures"). */
export function ownTraffic(b: Bridge): [string, Traffic][] {
  const own = vehicleChoiceOf((b.level.vehicles ?? []) as VehicleId[]);
  return [['car', CAR], ['off', OFF], ...(own && own !== 'car' ? [['own ' + own, withVehicle(own)] as [string, Traffic]] : [])];
}

export const newRun = (b: Bridge, { traffic, vehicle }: Traffic = CAR) => new DisasterRun(b.level, b.design, { traffic, vehicle }) as TornadoRun;

/** One call, with a check that it set off what was asked, so no test runs on another disaster by mistake. */
export function call(run: TornadoRun, strength: EventStrength, kind: EventKind | 'tornado' = 'tornado'): TornadoRun {
  if (!run.ready) throw new Error('fixture: the call is not taken');
  run.choose(kind as EventKind);
  run.call(strength);
  expect(run.lastKind, `the run takes a ${kind}`).toBe(kind);
  return run;
}
export function play(run: TornadoRun, limit = 4000): TornadoRun {
  for (let i = 0; i < limit && !run.ending; i++) run.step();
  if (!run.ending) throw new Error('fixture: the run did not end');
  return run;
}
/** One press, stepped to the run's ending. */
export const press = (run: TornadoRun, strength: EventStrength, kind: EventKind | 'tornado' = 'tornado') => play(call(run, strength, kind));

export const seconds = (frames: number) => frames / 60;
export const fell = (run: DisasterRun) => run.ending === 'fell' || run.ending === 'cut';
