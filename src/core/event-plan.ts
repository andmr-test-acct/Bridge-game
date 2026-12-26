// A disaster, as plain data (S3): what happens, how strong, when and with which seed. JSON-safe, so a level, a challenge
// or a saved session can hold one, and the same plan always gives the same run. DOM-free.
export type EventKind = 'quake';
export type EventStrength = 'strong' | 'severe' | 'extreme';

export interface EventPlan {
  version: 1;
  kind: EventKind;
  strength: EventStrength;
  /** The 1/60 s frame it starts at, counted from the start of the run. */
  startFrame: number;
  seed: number;
}

/** What the ground is doing on one frame: what a replay needs to show it, as it runs no simulation. */
export interface EventMoment {
  /** How far the ground is drawn from its place (m, y up). */
  offset: { x: number; y: number };
  /** m/s². */
  acceleration: { x: number; y: number };
  acting: boolean;
}

/** What a failure in a run with events carries. */
export interface EventCause {
  kind: EventKind;
  strength: EventStrength;
  /** Whether the ground was shaking at that moment. */
  acting: boolean;
  /** Only when no shake had started yet; no key at all afterwards. */
  before?: true;
}

const whole = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;

/** Checks a plan from outside. It never throws. */
export function parseEventPlan(raw: unknown): { ok: true; plan: EventPlan } | { ok: false; reason: string } {
  const { version, kind, strength, startFrame, seed } = (raw ?? {}) as Record<keyof EventPlan, unknown>;
  const no = (what: string) => ({ ok: false as const, reason: `Unknown or missing ${what}` });
  if (version !== 1) return no('version');
  if (kind !== 'quake') return no('kind');
  if (strength !== 'strong' && strength !== 'severe' && strength !== 'extreme') return no('strength');
  if (!whole(startFrame)) return no('start frame');
  if (!whole(seed)) return no('seed');
  return { ok: true, plan: { version, kind, strength, startFrame, seed } };
}
