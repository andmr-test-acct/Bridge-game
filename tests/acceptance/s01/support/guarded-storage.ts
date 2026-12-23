// S1 campaign-protection harness, written by Claude (docs/sandbox/decisions.md; the S1 criteria's "Written by Claude").
// The sandbox team uses it but doesn't change it.
//
// An in-memory storage with the shape the sandbox store takes (getItem, setItem, removeItem, length, key), plus clear(),
// seeded with campaign data the sandbox must never touch. It records every call, so a test can check afterwards that
// nothing outside `bridge-game.sandbox.` was written, removed or cleared, and that the campaign keys are byte for byte
// as they were.
import fs from 'node:fs';
import path from 'node:path';
import { GUIDE_KEY, PROGRESS_KEY } from '../../../../src/storage/progress';
import { REPO_ROOT } from '../../../support/repo';

export const SANDBOX_PREFIX = 'bridge-game.sandbox.';

/** A campaign save with stars on ten levels and a legacy sandbox bridge (the record `progress.last('sandbox')` reads). */
function campaignSave(): string {
  const doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress/m18-stars-1-to-8-and-two-stone.json'), 'utf8'));
  doc.levels.sandbox = {
    stars: 0,
    ownStars: 0,
    assistedStars: 0,
    hints: 0,
    best: null,
    last: { schemaVersion: 1, joints: [{ id: 'j1', x: 6, y: 1 }], members: [{ id: 'm1', a: 'A1', b: 'j1', material: 'wood' }] },
  };
  return JSON.stringify(doc);
}

/** The keys the sandbox must never change, with their seeded values. */
export function protectedSeed(): Record<string, string> {
  return {
    [PROGRESS_KEY]: campaignSave(),
    [`${PROGRESS_KEY}.corrupt`]: '{"version":1,"levels":{"first-crossing":', // a recovery copy, deliberately unreadable
    [GUIDE_KEY]: 'done',
    'another-site.settings': '{"theme":"dark"}', // a key that isn't the game's at all
  };
}

export type Call = { op: 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length' | 'clear'; key?: string };

export class GuardedStorage {
  readonly calls: Call[] = [];
  private readonly data = new Map<string, string>();
  readonly seed: Record<string, string>;

  constructor(extra: Record<string, string> = {}) {
    this.seed = protectedSeed();
    for (const [k, v] of Object.entries({ ...this.seed, ...extra })) this.data.set(k, v);
  }

  getItem(key: string): string | null {
    this.calls.push({ op: 'getItem', key });
    return this.data.has(key) ? this.data.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.calls.push({ op: 'setItem', key });
    this.data.set(key, String(value));
  }

  removeItem(key: string): void {
    this.calls.push({ op: 'removeItem', key });
    this.data.delete(key);
  }

  get length(): number {
    this.calls.push({ op: 'length' });
    return this.data.size;
  }

  key(i: number): string | null {
    this.calls.push({ op: 'key' });
    return [...this.data.keys()][i] ?? null;
  }

  /** Not part of the sandbox store's storage type; present so a call to it is caught rather than crashing. */
  clear(): void {
    this.calls.push({ op: 'clear' });
    this.data.clear();
  }

  /** Every write or removal outside `bridge-game.sandbox.`, and every clear(), as readable lines. */
  foreignCalls(): string[] {
    return this.calls
      .filter((c) => c.op === 'clear' || ((c.op === 'setItem' || c.op === 'removeItem') && !c.key!.startsWith(SANDBOX_PREFIX)))
      .map((c) => (c.op === 'clear' ? 'clear()' : `${c.op}(${JSON.stringify(c.key)})`));
  }

  /** Each protected key whose value differs from the seed, or that is gone. */
  changedProtectedKeys(): string[] {
    return Object.entries(this.seed)
      .filter(([k, v]) => this.data.get(k) !== v)
      .map(([k]) => k);
  }
}
