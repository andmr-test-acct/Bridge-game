// A Test run (REQUIREMENTS §5): the simulation plus play / pause / slow motion,
// advanced in real time by the app's frame loop. DOM-free.
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import { createSimulation, type Outcome, type Simulation } from '../physics/dynamic/simulation';
import { BROKEN_COLOUR, STRESS_COLOURS, STRESS_THRESHOLDS, stressBand, type StressBand } from '../render/stress-colours';

export const SLOW_MOTION = 0.25;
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
}

/** How a member is shown in Test mode: its band colour, or the broken colour. */
export function simMemberStyle(sim: Simulation, id: string): SimMemberInfo {
  const m = sim.member(id);
  const band = stressBand(m.utilisation, STRESS_THRESHOLDS);
  return { id, utilisation: m.utilisation, band, colour: m.broken ? BROKEN_COLOUR : STRESS_COLOURS[band], broken: m.broken };
}

export class TestSession {
  readonly sim: Simulation;
  paused = false;
  speed = 1;
  private pending = 0;

  constructor(level: LevelSpec, design: Design) {
    this.sim = createSimulation(level, design);
  }

  /** Advance by `realSeconds` of wall-clock time; returns the number of frames simulated. */
  advance(realSeconds: number): number {
    if (this.paused || !(realSeconds > 0)) return 0;
    this.pending += Math.min(realSeconds, MAX_FRAME_SECONDS) * this.speed;
    let frames = 0;
    while (this.pending >= this.sim.dt - 1e-12) {
      this.sim.step();
      this.pending -= this.sim.dt;
      frames++;
    }
    return frames;
  }

  pause(): void {
    this.paused = true;
  }

  play(): void {
    this.paused = false;
    this.speed = 1;
  }

  slowMotion(): void {
    this.paused = false;
    this.speed = SLOW_MOTION;
  }

  /** Pause if playing, play (at the current speed) if paused. */
  togglePause(): void {
    this.paused = !this.paused;
  }

  info(): SimInfo {
    return {
      running: true,
      paused: this.paused,
      speed: this.speed,
      time: this.sim.time,
      members: this.sim.members.map((id) => simMemberStyle(this.sim, id)),
      outcome: this.sim.outcome ? { ...this.sim.outcome } : null,
    };
  }
}

/** A one-line description of the outcome for the Test bar. */
export function outcomeText(o: Outcome | null): string {
  if (!o) return '';
  switch (o.reason) {
    case 'reached_goal':
      return 'Success: every vehicle made it across';
    case 'vehicle_fell':
      return 'Failed: a vehicle fell';
    case 'stalled':
      return 'Failed: a vehicle got stuck';
    case 'timeout':
      return 'Failed: out of time';
  }
}
