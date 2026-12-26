// A disaster, as plain data (S3): what happens, how strong, when and with which seed. JSON-safe, so a level, a challenge
// or a saved session can hold one, and the same plan always gives the same run. DOM-free.
export type EventKind = 'quake' | 'monster';
export type EventStrength = 'strong' | 'severe' | 'extreme';

/** Rumble the ape or, at Extreme, Rift the reptile (S5). */
export type MonsterLook = 'rumble' | 'rift';

export interface EventPlan {
  version: 1;
  kind: EventKind;
  strength: EventStrength;
  /** The 1/60 s frame it starts at, counted from the start of the run. */
  startFrame: number;
  seed: number;
  /** Where the monster thumps (m along x): always there for 'monster', never for 'quake'. */
  aim?: number;
}

/** What the ground is doing on one frame: what a replay needs to show it, as it runs no simulation. */
export interface EventMoment {
  /** How far the ground is drawn from its place (m, y up). */
  offset: { x: number; y: number };
  /** m/s². */
  acceleration: { x: number; y: number };
  acting: boolean;
  /** Only while the monster is drawn (S5): seconds since the call, its spot (m) and which monster it is. */
  monster?: { since: number; aim: number; look: MonsterLook };
}

/** What a failure in a run with events carries. */
export interface EventCause {
  kind: EventKind;
  strength: EventStrength;
  /** Whether the ground was shaking, or the monster was there, at that moment. */
  acting: boolean;
  /** Only when no disaster had started yet; no key at all afterwards. */
  before?: true;
}

const whole = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;

/** Checks a plan from outside. It never throws. */
export function parseEventPlan(raw: unknown): { ok: true; plan: EventPlan } | { ok: false; reason: string } {
  const { version, kind, strength, startFrame, seed, aim } = (raw ?? {}) as Record<keyof EventPlan, unknown>;
  const no = (what: string) => ({ ok: false as const, reason: `Unknown or missing ${what}` });
  if (version !== 1) return no('version');
  if (kind !== 'quake' && kind !== 'monster') return no('kind');
  if (strength !== 'strong' && strength !== 'severe' && strength !== 'extreme') return no('strength');
  if (!whole(startFrame)) return no('start frame');
  if (!whole(seed)) return no('seed');
  const plan = { version, kind, strength, startFrame, seed } as const;
  if (kind === 'monster') return Number.isFinite(aim) ? { ok: true, plan: { ...plan, aim: aim as number } } : no('spot');
  if ('aim' in (raw as object)) return { ok: false, reason: 'An earthquake has no spot' };
  return { ok: true, plan };
}
