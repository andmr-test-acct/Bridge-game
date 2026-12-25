import type { EarthquakeCommand, EventMoment, EventPlan } from '../../core/event-plan';
import type { Vec2 } from '../dynamic/vehicles';
import { earthquake, QUAKE_SECONDS } from './quake';

export interface SimEvents {
  groundAt(time: number): EventMoment | undefined;
  nodeLoads?(time: number): readonly { node: string; fx: number; fy: number }[];
  strengthFactor?(member: string, time: number): number;
  afterFrame?(frame: number): void;
  /** Destroy it can suspend the convoy or send a fresh one across. */
  traffic?: { enabled: boolean; repeat: boolean };
}

export class EventEngine implements SimEvents {
  readonly commands: EarthquakeCommand[] = [];
  private readonly shakes: { command: EarthquakeCommand; sample: (time: number) => Vec2 }[] = [];
  readonly traffic = { enabled: true, repeat: false };

  constructor(private readonly plan: EventPlan, private readonly dt: number) {
    for (const command of plan.commands) this.enqueue(command);
  }

  enqueue(command: EarthquakeCommand): void {
    this.shakes.push({ command, sample: earthquake(command.strength, this.plan.seed + this.commands.length) });
    this.commands.push(command);
  }

  groundAt(time: number): EventMoment | undefined {
    let i = this.shakes.length - 1;
    while (i >= 0 && this.shakes[i].command.frame * this.dt > time) i--;
    const shake = this.shakes[i];
    if (!shake) return;
    const elapsed = time - shake.command.frame * this.dt;
    if (elapsed >= QUAKE_SECONDS) return;
    return { kind: 'earthquake', strength: shake.command.strength, acceleration: shake.sample(elapsed) };
  }
}
