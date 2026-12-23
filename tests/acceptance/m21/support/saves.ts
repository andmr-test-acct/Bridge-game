// M21 fixtures (docs/acceptance/M21-save-resilience.md, Conventions): saved data, good and damaged, and a storage that can
// record what is done to it and be made to fail. Imports nothing that M21 adds.
import { PROGRESS_KEY } from '../../../../src/storage/progress';

export const KEY = 'bridge-game.progress';
export const COPY = 'bridge-game.progress.corrupt';
export { PROGRESS_KEY };

export type Json = Record<string, unknown>;

/** One road piece from the left anchor: readable, and it fits every bundled level. */
export const GOOD = { schemaVersion: 1 as const, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' as const }] };
/** The same with a second piece, so that two designs can be told apart. */
export const GOOD2 = { ...GOOD, joints: [...GOOD.joints, { id: 'J2', x: 4, y: 0 }], members: [...GOOD.members, { id: 'M2', a: 'J1', b: 'J2', material: 'road' as const }] };
/** Readable, but it ends on a joint that no level has: it doesn't fit (AC-M21-02, 04). */
export const UNKNOWN_JOINT = { schemaVersion: 1, joints: [], members: [{ id: 'M1', a: 'A1', b: 'Z9', material: 'road' }] };

const piece = GOOD.members[0];
const joint = GOOD.joints[0];

/** AC-M21-01's designs that can't be read, each with the words for its test's title. */
export const DAMAGED: readonly (readonly [string, unknown])[] = [
  ['{}', {}],
  ['the number 5', 5],
  ['the text "x"', 'x'],
  ['a list', []],
  ['members: null', { ...GOOD, members: null }],
  ['no joints', { schemaVersion: 1, members: [piece] }],
  ['a joint at x: null', { ...GOOD, joints: [{ ...joint, x: null }] }],
  ['two joints with one ID', { ...GOOD, joints: [joint, { ...joint, x: 4 }] }],
  ['two pieces with one ID', { ...GOOD, members: [piece, { ...piece }] }],
  ['an unknown material', { ...GOOD, members: [{ ...piece, material: 'jelly' }] }],
  ['a piece joined to itself', { ...GOOD, members: [{ ...piece, a: 'J1', b: 'J1' }] }],
  ['piers: 5', { ...GOOD, piers: 5 }],
  ['design schemaVersion 2', { ...GOOD, schemaVersion: 2 }],
];

/** A level's record as the game writes it. */
export const record = (stars: 0 | 1 | 2 | 3, last: unknown = null, best: unknown = null, hints = 0): Json => ({ stars, ownStars: stars, assistedStars: 0, hints, best, last });
export const save = (levels: Json, version: unknown = 1): string => JSON.stringify({ version, levels });
export const bestOf = (design: unknown, stars: unknown = 3, cost: unknown = 500): Json => ({ stars, cost, design });

export interface Store {
  data: Map<string, string>;
  /** Every write and removal that was tried, in order, as "set <key>" or "remove <key>". */
  ops: string[];
  /** A key for which the call throws. Null: nothing fails. */
  failSet: null | ((key: string) => boolean);
  failGet: null | ((key: string) => boolean);
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const quota = (): Error => Object.assign(new Error('The quota has been exceeded.'), { name: 'QuotaExceededError' });
export const security = (): Error => Object.assign(new Error('The operation is insecure.'), { name: 'SecurityError' });

export function store(progressText: string | null = null, error: () => Error = quota): Store {
  const data = new Map<string, string>(progressText === null ? [] : [[KEY, progressText]]);
  const s: Store = {
    data,
    ops: [],
    failSet: null,
    failGet: null,
    getItem(key) {
      if (s.failGet?.(key)) throw security();
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      s.ops.push(`set ${key}`);
      if (s.failSet?.(key)) throw error();
      data.set(key, value);
    },
    removeItem(key) {
      s.ops.push(`remove ${key}`);
      data.delete(key);
    },
  };
  return s;
}

export const levelsIn = (s: Store): Record<string, Json> => (JSON.parse(s.data.get(KEY)!) as { levels: Record<string, Json> }).levels;
