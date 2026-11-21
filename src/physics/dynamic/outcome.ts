// Win and lose rules for a Test run (REQUIREMENTS §5, §7.2). DOM-free.

export type OutcomeReason = 'reached_goal' | 'vehicle_fell' | 'stalled' | 'timeout';

export interface Outcome {
  outcome: 'win' | 'lose';
  reason: OutcomeReason;
}

export interface VehicleStatus {
  finished: boolean;
  fallen: boolean;
  stalled: boolean;
}

/**
 * The outcome after a frame, or null to keep going. A fall loses first; then all
 * vehicles home wins; then a stalled vehicle loses; then the time limit.
 */
export function decideOutcome(vehicles: readonly VehicleStatus[], time: number, timeLimit: number): Outcome | null {
  if (vehicles.some((v) => v.fallen)) return { outcome: 'lose', reason: 'vehicle_fell' };
  if (vehicles.length > 0 && vehicles.every((v) => v.finished)) return { outcome: 'win', reason: 'reached_goal' };
  if (vehicles.some((v) => v.stalled)) return { outcome: 'lose', reason: 'stalled' };
  if (time >= timeLimit - 1e-9) return { outcome: 'lose', reason: 'timeout' };
  return null;
}
