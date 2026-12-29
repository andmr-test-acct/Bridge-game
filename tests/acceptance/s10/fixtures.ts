// S10 PR A (snowstorm: engine, strength rule, words, replay data): shared setup and the CONTRACT the build must provide, on top of
// S3's, S5's and S9's. Node only. Criteria: docs/acceptance/S10-snowstorm.md (AC-S10-01 to 06; 07 to 12 are PR B's).
//
// src/core/event-plan.ts: EventKind adds 'snow'; a 'snow' plan has no `aim` (as a quake's). No 'avalanche' kind. EventCause.kind
//   is 'snow' at every strength. EventMoment gains optional `snow: { since: number | null; pile; laid; road; front }`.
// src/physics/events/snow.ts (DOM-free) exports:
//   SNOW = { strong: 0.2, severe: 1.5, extreme: 2.5, road: 2 } (kN/m; a plain object, read on each call), PILE_SECONDS = 6,
//   SNOW_SECONDS = 8, SLIDE = { at: 1.5, seconds: 3 }, storm(strength, was).
//   type Snow = { pile; laid; road; front }: front is 0 to 1 along the road; laid is the avalanche snow already on all of it.
// src/physics/events/engine.ts: EventCommand adds { type: 'snow'; strength }. SimEvents adds snow(t): Snow | null (null until the
//   first snow call). The simulation calls this.events.snow(t) only inside `if (this.events)`.
// src/ui/sandbox/disaster-run.ts: choose('snow') and call(strength); look 'snow' | 'avalanche'; lastKind 'snow'; atBreak.early.
// src/learning/destroy-words.ts and the diagnosis files: the words of AC-S10-05; DestroyRoom.whyWords() gives the early line.
// src/replay/frame.ts: ReplayFrame.event.snow, from the first snow call until the bridge is whole again.
import type { Design } from '../../../src/core/design';
import type { EventKind, EventPlan, EventStrength } from '../../../src/core/event-plan';
import { loadLevel } from '../../../src/core/level-schema';
import type { LevelSpec } from '../../../src/core/level';
import type { VehicleChoice } from '../../../src/core/vehicles';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { createEvents, type EventCommand, type SimEvents } from '../../../src/physics/events/engine';
import { READY } from '../../../src/sandbox/starter';
import { STARTER } from '../../../src/sandbox/starter-bridge';
import { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import { NEVER } from '../s03/support';

export interface Snow { pile: number; laid: number; road: number; front: number }
export type SnowFrame = Snow & { since: number | null };
export type SnowEvents = SimEvents & { snow(t: number): Snow | null };
export interface SnowModule {
  SNOW: { strong: number; severe: number; extreme: number; road: number };
  PILE_SECONDS: number;
  SNOW_SECONDS: number;
  SLIDE: { at: number; seconds: number };
}
/** The new module, loaded when a test needs it, so each test fails on its own until it exists. */
export const snowModule = (): Promise<SnowModule> => {
  const file = '../../../src/physics/events/snow';
  return import(/* @vite-ignore */ file) as Promise<SnowModule>;
};

export const snowPlan = (strength: EventStrength, startFrame = 0, seed = 1): EventPlan =>
  ({ version: 1, kind: 'snow' as 'quake', strength, startFrame, seed });
export const snowCall = (strength: EventStrength) => ({ type: 'snow', strength }) as unknown as EventCommand;
/** Events with no disaster until you command one. */
export const quietEvents = () => createEvents({ version: 1, kind: 'quake', strength: 'strong', startFrame: NEVER, seed: 1 }) as SnowEvents;
export const snowAt = (events: SimEvents, t: number) => {
  const e = events as SnowEvents;
  if (typeof e.snow !== 'function') throw new Error('SimEvents has no snow(t)');
  return e.snow(t);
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
export const starter = (): Bridge => ({ name: 'starter', level: STARTER.level, design: STARTER.design });

export interface Traffic { traffic: boolean; vehicle: VehicleChoice }
export const CAR: Traffic = { traffic: true, vehicle: 'car' };
export const OFF: Traffic = { traffic: false, vehicle: 'car' };

export const newRun = (b: Bridge, { traffic, vehicle }: Traffic = CAR) => new DisasterRun(b.level, b.design, { traffic, vehicle });

/** One press of Snowstorm (or another disaster), stepped to the run's ending. */
export function press(run: DisasterRun, strength: EventStrength, kind: EventKind | 'snow' = 'snow', limit = 4000): DisasterRun {
  if (!run.ready) throw new Error('fixture: the call is not taken');
  run.choose(kind as EventKind);
  run.call(strength);
  for (let i = 0; i < limit && !run.ending; i++) run.step();
  if (!run.ending) throw new Error('fixture: the run did not end');
  return run;
}

/** The snow on the bridge at the run's latest frame, as a replay records it. */
export const snowNow = (run: DisasterRun): SnowFrame | undefined => (run.sim.eventMoment as { snow?: SnowFrame } | undefined)?.snow;
export const fell = (run: DisasterRun) => run.ending === 'fell' || run.ending === 'cut';
