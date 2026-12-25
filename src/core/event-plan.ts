// A recorded shake can be played again by applying the same plan at the same frames.
export const QUAKE_STRENGTHS = ['Strong', 'Severe', 'Extreme'] as const;
export type QuakeStrength = typeof QUAKE_STRENGTHS[number];

export interface EarthquakeCommand {
  kind: 'earthquake';
  frame: number;
  strength: QuakeStrength;
}

export interface EventPlan {
  seed: number;
  commands: readonly EarthquakeCommand[];
}

export interface EventMoment {
  kind: 'earthquake';
  strength: QuakeStrength;
  acceleration: { x: number; y: number };
}
