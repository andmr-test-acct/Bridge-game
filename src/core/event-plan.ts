// S3 stub (tests phase): just enough for the S3 acceptance tests to load and reach their assertions. The build replaces it.
export type EventKind = 'quake';
export type EventStrength = 'strong' | 'severe' | 'extreme';

export interface EventPlan {
  version: 1;
  kind: EventKind;
  strength: EventStrength;
  startFrame: number;
  seed: number;
}

export interface EventCause {
  kind: EventKind;
  strength: EventStrength;
  acting: boolean;
}

export function parseEventPlan(_raw: unknown): { ok: true; plan: EventPlan } | { ok: false; reason: string } {
  return { ok: false, reason: '' };
}
