// S4 stub for the acceptance tests. No simulation.
import type { Design } from '../../core/design';
import type { EventStrength } from '../../core/event-plan';
import type { LevelSpec } from '../../core/level';
import type { VehicleChoice } from '../../core/vehicles';
import type { EventHistory } from '../../replay/event-history';

export class DisasterRun {
  phase = 'ready';
  strength: EventStrength | null = null;
  traffic = false;
  frame = 0;
  firstBreak: { frame: number; piece: string | null; anchor: string | null; name: string } | null = null;
  ending: string | null = null;
  tally = { broken: 0, pieces: 0, loose: 0 };
  closest: { frame: number; piece: string; share: number } | null = null;
  history: Pick<EventHistory, 'frames' | 'firstBreak'> = { frames: [], firstBreak: null };

  constructor(_level: LevelSpec, _design: Design, _options: { traffic: boolean; vehicle: VehicleChoice }) {}
  shake(_strength: EventStrength) {}
  step() {}
  putBack() {}
  setTraffic(_on: boolean) {}
}
