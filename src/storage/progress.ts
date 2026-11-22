// Saved progress (REQUIREMENTS §2; AC-M6-07, 15 to 18): stars, unlocked levels and
// each level's last and best design, in localStorage. Works without storage too
// (nothing is saved, but the session still plays). DOM-free: the storage is passed in.
import type { Design } from '../core/design';

export const PROGRESS_KEY = 'bridge-game.progress';
export const PROGRESS_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface BestDesign {
  stars: 0 | 1 | 2 | 3;
  cost: number;
  design: Design;
}

interface LevelRecord {
  stars: 0 | 1 | 2 | 3;
  best: BestDesign | null;
  last: Design | null;
}

interface SavedData {
  version: number;
  levels: Record<string, LevelRecord>;
}

/** Better = more stars, then lower cost. A failed attempt (0 stars) is never best. Ties keep the current. */
export function isBetter(candidate: { stars: number; cost: number }, current: { stars: number; cost: number } | null): boolean {
  if (candidate.stars <= 0) return false;
  if (!current) return true;
  return candidate.stars > current.stars || (candidate.stars === current.stars && candidate.cost < current.cost);
}

const clampStars = (n: unknown): 0 | 1 | 2 | 3 => (n === 1 || n === 2 || n === 3 ? n : 0);

export class Progress {
  readonly available: boolean;
  private data: SavedData = { version: PROGRESS_VERSION, levels: {} };

  constructor(
    private readonly storage: StorageLike | null,
    private readonly levelIds: readonly string[],
  ) {
    this.available = !!storage && this.load();
  }

  stars(id: string): 0 | 1 | 2 | 3 {
    return this.data.levels[id]?.stars ?? 0;
  }

  /** The first level, and any level after one with at least one star. */
  unlocked(id: string): boolean {
    const i = this.levelIds.indexOf(id);
    if (i <= 0) return i === 0 || !this.levelIds.length;
    return this.stars(this.levelIds[i - 1]) >= 1;
  }

  best(id: string): BestDesign | null {
    const b = this.data.levels[id]?.best;
    return b ? structuredClone(b) : null;
  }

  last(id: string): Design | null {
    const l = this.data.levels[id]?.last;
    return l ? structuredClone(l) : null;
  }

  recordResult(id: string, r: { stars: 0 | 1 | 2 | 3; cost: number; design: Design }): void {
    const rec = this.record(id);
    rec.stars = Math.max(rec.stars, r.stars) as 0 | 1 | 2 | 3;
    if (isBetter(r, rec.best)) rec.best = { stars: r.stars, cost: r.cost, design: structuredClone(r.design) };
    this.save();
  }

  saveLast(id: string, design: Design): void {
    this.record(id).last = structuredClone(design);
    this.save();
  }

  private record(id: string): LevelRecord {
    return (this.data.levels[id] ??= { stars: 0, best: null, last: null });
  }

  /** Read saved data; false if the storage can't be used. Corrupt data is put aside. */
  private load(): boolean {
    let text: string | null;
    try {
      text = this.storage!.getItem(PROGRESS_KEY);
    } catch {
      return false;
    }
    if (text === null) return true;
    const parsed = parse(text);
    if (parsed) {
      this.data = parsed;
      return true;
    }
    try {
      this.storage!.setItem(`${PROGRESS_KEY}.corrupt`, text);
      this.storage!.removeItem(PROGRESS_KEY);
    } catch {
      return false;
    }
    return true;
  }

  private save(): void {
    if (!this.available) return;
    try {
      this.storage!.setItem(PROGRESS_KEY, JSON.stringify(this.data));
    } catch {
      // Full or blocked mid-session: carry on without saving.
    }
  }
}

/** Saved data in the current shape, upgrading older versions; null if it can't be read. */
function parse(text: string): SavedData | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  // Version 0: { stars: { levelId: n } }.
  if (r.version === undefined && r.stars && typeof r.stars === 'object') {
    const levels: Record<string, LevelRecord> = {};
    for (const [id, n] of Object.entries(r.stars as Record<string, unknown>)) levels[id] = { stars: clampStars(n), best: null, last: null };
    return { version: PROGRESS_VERSION, levels };
  }
  if (r.version !== PROGRESS_VERSION || !r.levels || typeof r.levels !== 'object' || Array.isArray(r.levels)) return null;
  const levels: Record<string, LevelRecord> = {};
  for (const [id, rec] of Object.entries(r.levels as Record<string, Partial<LevelRecord>>)) {
    if (!rec || typeof rec !== 'object') return null;
    levels[id] = { stars: clampStars(rec.stars), best: rec.best ?? null, last: rec.last ?? null };
  }
  return { version: PROGRESS_VERSION, levels };
}
