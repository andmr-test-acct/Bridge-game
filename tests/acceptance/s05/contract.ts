// PR B. Structural types let these assertions run against the S4 stub and S4 itself.
import type { EventStrength } from '../../../src/core/event-plan';
import type { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
export type Look = 'rumble' | 'rift';
export type Spot = { at: number; moves: boolean; shown: boolean; seed: number | null; aiming: boolean };
export type Kind = 'quake' | 'monster';
export type Run = DisasterRun & {
  readonly disaster: Kind; readonly spot: Spot; readonly ready: boolean; readonly look: Look | null;
  choose(kind: Kind): void; call(strength: EventStrength): void;
  aim(x: number): void; aimOff(): void; newSpot(): void;
};
export type Draw = { look: Look; x: number; up: number; lift: number; facing: 'left' | 'right' };
