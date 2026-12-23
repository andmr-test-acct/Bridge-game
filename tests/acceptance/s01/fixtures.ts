import { assert, expect } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { SandboxStore, type Result, type Rules, type SandboxStorage } from '../../../src/sandbox/store';

export const INDEX = 'bridge-game.sandbox.index';
export const BACKUP = INDEX + '.corrupt';
export const key = (id: string) => 'bridge-game.sandbox.save.' + id;
export const CREATED = '2026-12-23T12:34:56.789Z';
export const LATER = '2026-12-24T01:02:03.456Z';

// A made-up level, absent from every pack. Both the left anchor and the pier are outside the box.
export function scenario() {
  return {
    schemaVersion: 2, name: 'Pont d’été 🌉', gridSpacing: 1,
    terrain: { banks: [{ polygon: [{ x: -2, y: 0 }, { x: -1, y: 0 }, { x: -2, y: -5 }] }] },
    anchors: [
      { id: 'left', x: -1, y: 0, type: 'rock', support: 'pin' },
      { id: 'right', x: 11, y: 0, type: 'soil', capacity: 90, support: 'roller' },
    ],
    buildArea: { minX: 0, minY: -2, maxX: 12, maxY: 4 }, mirrorAxisX: 5,
    budget: 1, vehicles: ['truck', 'truck'], stallSeconds: 4, timeLimit: 32,
    road: { start: { x: -1, y: 0 }, end: { x: 11, y: 0 } }, goal: { x: 12 },
    pierSlots: [{ id: 'pier', x: 6, y: -3, bottomY: -5, cost: 2500 }],
    riverbed: { points: [{ x: -1, y: -5 }, { x: 11, y: -5 }] }, mood: 'river-dusk',
  } satisfies Omit<LevelSpec, 'id' | 'materials'>;
}

export function level(): LevelSpec {
  return { ...scenario(), id: 'bend', materials: ['steel', 'road'], description: 'Not part of the copy' };
}

export function design(x = 1): Design {
  return {
    schemaVersion: 1, joints: [{ id: 'j1', x, y: 0 }],
    members: [{ id: 'm12', a: 'left', b: 'j1', material: 'road' }],
  };
}

export function remix(): Parameters<SandboxStore['create']>[0] {
  return { name: 'Arch', packId: 'local', level: level(), start: 'best', design: design() };
}

export function rules(): Rules {
  return { spending: 'unlimited', materials: ['road', 'wood', 'steel', 'cable'], vehicles: 'choice' };
}

// Independent vectors from Python json.dumps(sort_keys=True, ensure_ascii=False, separators=(',', ':'))
// on this literal (all keys ASCII), then bytewise FNV-1a with arbitrary precision integers modulo 2^32.
export const HASH = '767471d5';
export function save(id = 's1') {
  return {
    version: 1, id, name: 'Arch', source: { packId: 'local', levelId: 'bend', levelHash: HASH },
    start: 'best', scenario: scenario(), rules: rules(), design: design(), createdAt: CREATED, updatedAt: CREATED,
  };
}

export type Save = ReturnType<typeof save>;
export function entry(s: Save, raw = JSON.stringify(s)) {
  return { id: s.id, name: s.name, sourceLevelId: s.source.levelId, updatedAt: s.updatedAt, chars: key(s.id).length + raw.length };
}
export function short(id: string, status: 'unreadable' | 'newer', raw: string) {
  return { id, status, chars: key(id).length + raw.length };
}
type Entry = ReturnType<typeof entry> | ReturnType<typeof short>;
export function index(nextId: number, ...saves: Entry[]) {
  return { version: 1, nextId, saves };
}

export class Memory implements SandboxStorage {
  readonly data = new Map<string, string>();
  readonly calls: string[] = [];
  readonly totals: number[] = [];
  blocked = new Map<string, 'SecurityError' | 'QuotaExceededError'>();
  get length() { return this.data.size; }
  key(i: number) { return [...this.data.keys()][i] ?? null; }
  getItem(k: string) { return this.data.get(k) ?? null; }
  private attempt(action: string) {
    this.calls.push(action);
    const error = this.blocked.get(action);
    if (error) throw new DOMException('Storage refused the operation', error);
  }
  setItem(k: string, value: string) {
    this.attempt('set ' + k);
    this.data.set(k, value);
    this.totals.push(this.total());
  }
  removeItem(k: string) {
    this.attempt('remove ' + k);
    this.data.delete(k);
  }
  total() {
    let chars = 0;
    for (const [k, v] of this.data) if (k.startsWith('bridge-game.sandbox.')) chars += k.length + v.length;
    return chars;
  }
  json(k: string, value: unknown) { this.data.set(k, JSON.stringify(value)); }
  read(id = 's1'): Save { return JSON.parse(this.data.get(key(id))!); }
  index(): ReturnType<typeof index> { return JSON.parse(this.data.get(INDEX)!); }
}

// Seed directly so a read or failure test never depends on a successful create.
export function fixture(...saves: Save[]) {
  const memory = new Memory();
  for (const s of saves) memory.json(key(s.id), s);
  memory.json(INDEX, index(saves.length + 1, ...saves.map(s => entry(s))));
  let time = CREATED;
  const reload = () => new SandboxStore(memory, () => new Date(time));
  return { memory, store: reload(), reload, advance: () => { time = LATER; } };
}

export function success<T>(result: Result<T> | undefined) {
  assert(result?.ok, result && !result.ok ? result.reason : 'Expected a successful result');
  return result;
}

export function refused(result: Result | undefined, why: RegExp) {
  assert(result?.ok === false, 'Expected a refusal');
  expect(result.reason).toMatch(/\p{L}+.*\s+.*\p{L}+/u);
  expect(result.reason).toMatch(why);
}

export function load(store: SandboxStore) {
  const list = store.load();
  assert(list, 'Expected a save list');
  return list;
}

export function unchanged(memory: Memory, before: Map<string, string>) {
  expect(memory.calls).toEqual([]);
  expect(memory.data).toEqual(before);
}
