// S3 (disaster engine) shared setup for the acceptance tests, and the CONTRACT the build must provide. Node only (no
// Playwright). Names follow docs/architecture/2026-12-sandbox-phase1-steps.md part 2; where it names nothing, the names
// below are fixed here (the tests session's choice, for review).
//
// src/core/event-plan.ts (DOM-free)
//   type EventKind = 'quake'; type EventStrength = 'strong' | 'severe' | 'extreme';
//   interface EventPlan { version: 1; kind: EventKind; strength: EventStrength; startFrame: number; seed: number }
//   interface EventCause { kind: EventKind; strength: EventStrength; acting: boolean; before?: true }
//     (before: only when no shake had started yet; no key at all otherwise)
//   parseEventPlan(raw: unknown): { ok: true; plan: EventPlan } | { ok: false; reason: string }   (never throws)
// src/physics/events/engine.ts (DOM-free)
//   createEvents(plan: EventPlan): SimEvents
//   SimEvents: beginFrame(frame); ground(t): {ax, ay}; cause(t): EventCause;
//     command({ type: 'shake', strength }): queued, applied at the start of the next step();
//     commands: readonly { frame, command }[]  (frame = sim.frameIndex before that step);
//     traffic: { repeat: boolean }  (false by default; true: when every vehicle has finished, the same convoy sets off
//       again after a short gap, and the run has no outcome while it repeats)
//   "Traffic off" is the existing SimOptions.vehicles: [].
// src/physics/dynamic/simulation.ts
//   SimOptions.events?: SimEvents; FailureInfo.event?: EventCause; SimResult.event?: EventCause (keys only with events)
// src/learning/diagnosis: See it analysis targets gain disaster?: true
// src/replay/frame.ts
//   ReplayFrame.event?: { offset: {x, y} (m, the ground offset as drawn); acceleration: {x, y} (m/s²); acting: boolean }
// src/replay/event-history.ts (DOM-free)
//   class EventHistory { constructor(sim)  (keeps frame 0); capture()  (after every step); frames: ReplayFrame[] oldest
//     first: the last 1,200 frames, and before them the first break's frame when it is older; firstBreak:
//     { frame: ReplayFrame; cause: EventCause } | null }
import fs from 'node:fs';
import path from 'node:path';
import type { EventPlan, EventStrength } from '../../../src/core/event-plan';
import { parseDesign, type Design } from '../../../src/core/design';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { createSimulation, type SimModel, type SimOptions, type Simulation } from '../../../src/physics/dynamic/simulation';
import { MATERIALS } from '../../../src/core/materials';
import { createEvents } from '../../../src/physics/events/engine';
import { LEVELS } from '../../../src/levels';
import { REPO_ROOT } from '../../support/repo';

export const STRENGTHS: readonly EventStrength[] = ['strong', 'severe', 'extreme'];
/** The seed of the first shake, used wherever a test needs the starter's outcome. */
export const SEED = 1;

export const plan = (strength: EventStrength, over: Partial<EventPlan> = {}): EventPlan => ({ version: 1, kind: 'quake', strength, startFrame: 0, seed: SEED, ...over });
/** A shake that starts long after any test ends: events are present, but the ground never moves. */
export const NEVER = 10_000_000;

export const starterJson = () => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/sandbox/starter-bridge.json'), 'utf8')) as { design: unknown; site: { cost: number } };

/** The Sandbox's 12 m site. */
export const SITE: LevelSpec = DEFAULT_LEVEL;
const anchorIds = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
export const starter = (): Design => parseDesign(JSON.stringify(starterJson().design), { anchorIds: anchorIds(SITE) });

export function firstCrossing(): { level: LevelSpec; design: Design } {
  const level = LEVELS.find((l) => l.id === 'first-crossing')!;
  return { level, design: parseDesign(JSON.stringify(level.reference), { anchorIds: anchorIds(level) }) };
}

/** A simulation of a design with a plan's events, with the traffic repeating if asked. */
export function eventRun(level: LevelSpec, design: Design, p: EventPlan, opts: Omit<SimOptions, 'events'> & { repeat?: boolean } = {}) {
  const { repeat, ...rest } = opts;
  const events = createEvents(p);
  if (repeat) events.traffic.repeat = true;
  const sim = createSimulation(level, design, { ...rest, events });
  return { sim, events };
}

export function stepFrames(sim: Simulation, frames: number): void {
  for (let i = 0; i < frames; i++) sim.step();
}

/** Every node position, for comparing two runs exactly. */
export const positions = (sim: Simulation): number[] => sim.nodes.flatMap((id) => [sim.position(id).x, sim.position(id).y]);

/** Fixture check that the ground really moved: the run differs from the same run with no events, within `frames`. */
export function shookWithin(level: LevelSpec, design: Design, p: EventPlan, frames: number, opts: Omit<SimOptions, 'events'> = {}): boolean {
  const shaken = eventRun(level, design, p, opts).sim;
  const still = createSimulation(level, design, opts);
  for (let i = 0; i < frames; i++) {
    shaken.step();
    still.step();
    if (positions(shaken).some((v, k) => Math.abs(v - positions(still)[k]) > 1e-4)) return true;
  }
  return false;
}

export const roadMembers = (design: Design): string[] => design.members.filter((m) => m.material === 'road').map((m) => m.id);

/**
 * A hand model with no road or vehicle: a wood piece hanging a weight twice what it can take, raised over `ramp`
 * seconds. It snaps about halfway up the ramp, so a test can place the break during or after a shake.
 */
export function hangingWeight(ramp: number): SimModel {
  return {
    nodes: [{ id: 'A', x: 0, y: 0 }, { id: 'J', x: 0, y: -2 }],
    members: [{ id: 'M1', a: 'A', b: 'J', material: 'wood' }],
    supports: [{ node: 'A', x: true, y: true, type: 'rock' }],
    loads: [{ node: 'J', fx: 0, fy: -2 * MATERIALS.wood.tensionCapacity, ramp }],
  };
}
