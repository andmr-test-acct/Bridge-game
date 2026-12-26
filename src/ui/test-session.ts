// A Test run (REQUIREMENTS §5): the simulation plus play / pause / slow motion,
// advanced in real time by the app's frame loop. DOM-free.
import type { Design } from '../core/design';
import type { EventPlan } from '../core/event-plan';
import type { LevelSpec } from '../core/level';
import { createSimulation, type Outcome, type Simulation } from '../physics/dynamic/simulation';
import { createEvents } from '../physics/events/engine';
import type { FrameView, ReplaySource } from '../replay/player';
import { frameOf, type ReplayFrame } from '../replay/frame';
import { RunLog } from '../replay/run-log';
import { BROKEN_COLOUR, STRESS_COLOURS, STRESS_THRESHOLDS, stressBand, type StressBand } from '../render/stress-colours';

export const SLOW_MOTION = 0.25;
/** Simulated seconds the scene plays on after the result, before the run stops: 1 after a win, 2 after a loss (AC-M13-12). */
export const playOnSeconds = (outcome: Outcome['outcome']): number => (outcome === 'win' ? 1 : 2);
/** Real time beyond this in one animation frame is dropped (e.g. after the tab was hidden). */
const MAX_FRAME_SECONDS = 0.25;

export interface SimMemberInfo {
  id: string;
  utilisation: number;
  band: StressBand;
  colour: string;
  broken: boolean;
}

export interface SimInfo {
  running: boolean;
  paused: boolean;
  speed: number;
  time: number;
  members: SimMemberInfo[];
  outcome: Outcome | null;
  /** The vehicles driving across, in order. */
  vehicles: string[];
  /** True once the run has stopped, playOnSeconds(outcome) after its result. */
  ended: boolean;
  /** The frame index: it keeps counting through the play-on, while `time` stops at the result (M7). */
  frame: number;
  /** Every anchor and joint on this frame (m). */
  joints: { id: string; x: number; y: number }[];
}

/** How a member is shown in Test mode: its band colour, or the broken colour. */
export function simMemberStyle(sim: Pick<FrameView, 'member'>, id: string): SimMemberInfo {
  const m = sim.member(id);
  const band = stressBand(m.utilisation, STRESS_THRESHOLDS);
  return { id, utilisation: m.utilisation, band, colour: m.broken ? BROKEN_COLOUR : STRESS_COLOURS[band], broken: m.broken };
}

export class TestSession {
  readonly sim: Simulation;
  paused = false;
  speed = 1;
  private pending = 0;
  /** Which vehicle left the road first, or -1. */
  off = -1;
  private readonly log: RunLog;
  /** Every frame of the run so far, frame 0 first: the effects are worked out from them (M14b), and the replay shows them. */
  readonly frames: ReplayFrame[];
  /** The design being tested, as it was when the test started. */
  readonly design: Design;
  private readonly make: () => Simulation;

  constructor(level: LevelSpec, design: Design, speed = 1, plan?: EventPlan) {
    // `make` rebuilds the run from these inputs (for tests and the test hook), so keep copies that later edits can't touch.
    const levelCopy = structuredClone(level);
    const designCopy = structuredClone(design);
    this.design = designCopy;
    this.make = () => createSimulation(levelCopy, designCopy, plan && { events: createEvents(plan) });
    this.sim = this.make();
    this.log = new RunLog(this.sim);
    this.frames = [frameOf(this.sim)];
    this.speed = speed;
  }

  /** What the replay needs: the run's frames, its length so far and its marks. `frames` is the session's own array. */
  get replaySource(): ReplaySource {
    return { make: this.make, sim: this.sim, frames: this.frames, frameCount: this.log.frameCount, resultFrame: this.log.resultFrame, marks: this.log.marks };
  }

  /** Simulated seconds on the clock: it stops at the result. */
  get time(): number {
    return this.sim.outcome ? this.sim.result().duration : this.sim.time;
  }

  /** The run has stopped: its result came playOnSeconds(outcome) ago. */
  get ended(): boolean {
    const outcome = this.sim.outcome;
    return !!outcome && this.sim.frameIndex >= Math.round(this.sim.result().duration * 60) + playOnSeconds(outcome.outcome) * 60;
  }

  /** Advance by `realSeconds` of wall-clock time; returns the number of frames simulated. */
  advance(realSeconds: number): number {
    if (this.paused || this.ended || !(realSeconds > 0)) return 0;
    this.pending += Math.min(realSeconds, MAX_FRAME_SECONDS) * this.speed;
    let frames = 0;
    while (this.pending >= this.sim.dt - 1e-12 && !this.ended) {
      this.sim.step();
      this.log.capture();
      this.frames.push(frameOf(this.sim));
      if (this.off < 0) this.off = this.sim.vehicles.findIndex((v) => v.fallen);
      this.pending -= this.sim.dt;
      frames++;
    }
    return frames;
  }

  pause(): void {
    if (!this.ended) this.paused = true;
  }

  play(): void {
    if (this.ended) return;
    this.paused = false;
    this.speed = 1;
  }

  slowMotion(): void {
    if (this.ended) return;
    this.paused = false;
    this.speed = SLOW_MOTION;
  }

  /** Slow motion on or off; it never starts or pauses the run (AC-M20-30). */
  toggleSlow(): void {
    if (!this.ended) this.speed = this.speed === 1 ? SLOW_MOTION : 1;
  }

  /** Pause if playing, play (at the current speed) if paused. */
  togglePause(): void {
    if (!this.ended) this.paused = !this.paused;
  }

  info(): SimInfo {
    return {
      running: true,
      paused: this.paused,
      speed: this.speed,
      time: this.time,
      members: this.sim.members.map((id) => simMemberStyle(this.sim, id)),
      outcome: this.sim.outcome ? { ...this.sim.outcome } : null,
      vehicles: this.sim.vehicles.map((v) => v.id),
      ended: this.ended,
      frame: this.sim.frameIndex,
      joints: this.sim.nodes.map((id) => ({ id, ...this.sim.position(id) })),
    };
  }
}

/** A one-line description of the outcome for the Test bar. */
export function outcomeText(o: Outcome | null, vehicle = 'vehicle', hanging = false, dear = false): string {
  if (!o) return '';
  switch (o.reason) {
    case 'reached_goal':
      return dear ? 'Everyone made it across, but it cost too much' : 'Success: every vehicle made it across';
    case 'vehicle_fell':
      return `Failed: the ${vehicle} ${hanging ? 'was left hanging' : 'fell'}`;
    case 'stalled':
      return `Failed: the ${vehicle} got stuck`;
    case 'timeout':
      return 'Failed: out of time';
  }
}
