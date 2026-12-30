// The shapes of a diagnosis (M9, Conventions). DOM-free.
import type { Design } from '../../core/design';
import type { Vec2 } from '../../core/geometry';
import type { LevelSpec } from '../../core/level';
import type { SimResult } from '../../physics/dynamic/simulation';
import type { VehicleState } from '../../physics/dynamic/vehicles';

export type RuleId = 'mechanism' | 'vehicle-left-road' | 'anchor-pullout' | 'cable-slack-collapse' | 'buckling' | 'bottom-chord-tension' | 'deck-overload' | 'vehicle-stalled' | 'generic';

export interface DiagnosisInput {
  /** The level as tested (with the sandbox's chosen vehicles). */
  level: LevelSpec;
  /** The design tested. */
  design: Design;
  result: SimResult;
  /** Each vehicle's state when the run stopped. */
  vehicles: { id: string; state: VehicleState | string }[];
  /** A tornado cut the road before the first break (AC-S17-04). */
  offBank?: boolean;
}

export interface Card {
  title: string;
  what: string;
  /** The plain lead: everyday words, at most 3 short sentences (AC-M13-19). */
  why: string;
  /** "The physics": the textbook version of the Why, shown collapsed. */
  physics: string;
}

/** What Force Analysis picks out, and what Help me fix it's Where marks. */
export interface Focus {
  kind: 'member' | 'anchor' | 'joints' | 'gap' | 'point';
  ids: string[];
  from?: Vec2;
  to?: Vec2;
}

export type SeeItTarget =
  | { kind: 'analysis'; loadCase: 'self-weight' | 'vehicle' | 'envelope'; s: number | null; joint: string | null; focus: Focus | null; /** A run with events (S3). */ disaster?: true }
  | { kind: 'build'; focus: Focus };

export interface Diagnosis {
  rule: RuleId;
  variant: string | null;
  card: Card;
  seeIt: SeeItTarget;
}
