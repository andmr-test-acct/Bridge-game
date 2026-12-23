// Saved progress (REQUIREMENTS §2; AC-M6-07, 15 to 18; AC-M8-03, 15, 17): stars, unlocked levels, hints revealed and
// each level's last and best design, in localStorage. Works without storage too (nothing is saved, but the session
// still plays). DOM-free: the storage is passed in.
import type { Design } from '../core/design';

export const PROGRESS_KEY = 'bridge-game.progress';
export const PROGRESS_VERSION = 1;
/** The most hints a level has (M8). */
export const MAX_HINTS = 4;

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

type Stars = 0 | 1 | 2 | 3;

interface LevelRecord {
  /** The most stars ever earned, with or without help. Unlocking uses it, and so do builds from before M8. */
  stars: Stars;
  /** The most stars earned without help (M8). */
  ownStars: Stars;
  /** The most stars earned with help (M8). */
  assistedStars: Stars;
  /** Hints revealed, 0 to 4 (M8). */
  hints: number;
  /** The best of your own passes. */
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

const isStars = (n: unknown): n is Stars => n === 0 || n === 1 || n === 2 || n === 3;
const clampStars = (n: unknown): Stars => (n === 1 || n === 2 || n === 3 ? n : 0);
const maxStars = (...n: Stars[]): Stars => Math.max(...n) as Stars;

const emptyRecord = (): LevelRecord => ({ stars: 0, ownStars: 0, assistedStars: 0, hints: 0, best: null, last: null });

/** The guided First crossing's own key (M19b2): the progress keeps its format. */
export const GUIDE_KEY = 'bridge-game.guide';

/** The levels whose 0.25 m grid you've been told about (M20a), also outside the progress. */
export const GRID_KEY = 'bridge-game.grid';

export class Progress {
  readonly available: boolean;
  private data: SavedData = { version: PROGRESS_VERSION, levels: {} };
  /** What this page remembers of the guide, for when storage refuses. */
  private guideSkipped = false;

  /** The guided First crossing has been finished or skipped (AC-M19-19). */
  get guideDone(): boolean {
    return this.guideSkipped || (this.available && this.storage!.getItem(GUIDE_KEY) === 'done');
  }

  set guideDone(done: boolean) {
    this.guideSkipped = done;
    try {
      this.storage?.setItem(GUIDE_KEY, done ? 'done' : '');
    } catch {
      // full or refused: this page still remembers
    }
  }

  /** What this page remembers of the grid's message, for when storage refuses. */
  private gridSeen = '';

  /** The message a level that opens on 0.25 m has now: the full one first, a reminder at each other level, once each (AC-M20-24). */
  seeGrid(id: string): '' | 'first' | 'again' {
    const seen = new Set(`${this.gridSeen},${(this.available && this.storage!.getItem(GRID_KEY)) || ''}`.split(',').filter(Boolean));
    if (seen.has(id)) return '';
    const kind = seen.size ? 'again' : 'first';
    this.gridSeen = [...seen, id].join();
    try {
      this.storage?.setItem(GRID_KEY, this.gridSeen);
    } catch {
      // full or refused: this page still remembers
    }
    return kind;
  }

  constructor(
    private readonly storage: StorageLike | null,
    private readonly levelIds: readonly string[],
  ) {
    this.available = !!storage && this.load();
  }

  /** The most stars earned, with or without help. */
  stars(id: string): Stars {
    return this.data.levels[id]?.stars ?? 0;
  }

  /** The most stars earned on your own. */
  ownStars(id: string): Stars {
    return this.data.levels[id]?.ownStars ?? 0;
  }

  /** The most stars earned with help. */
  assistedStars(id: string): Stars {
    return this.data.levels[id]?.assistedStars ?? 0;
  }

  /** Hints revealed on the level, 0 to 4. */
  hintsRevealed(id: string): number {
    return this.data.levels[id]?.hints ?? 0;
  }

  /** Reveal the next hint (never past 4) and save it straight away. */
  revealHint(id: string): void {
    const rec = this.record(id);
    if (rec.hints >= MAX_HINTS) return;
    rec.hints += 1;
    this.save();
  }

  /**
   * The first level, any level after one with at least one star (M6), and any level with saved stars of its own, earned
   * with or without help (M11, AC-M11-15), so that levels stay open when the order changes.
   */
  unlocked(id: string): boolean {
    return this.unlockedIn(this.levelIds, id);
  }

  /** The same rule over any ordered list: a pack's own order (M18, AC-M18-02). */
  unlockedIn(order: readonly string[], id: string): boolean {
    const i = order.indexOf(id);
    if (i <= 0) return i === 0 || !order.length;
    return this.stars(order[i - 1]) >= 1 || this.stars(id) >= 1;
  }

  best(id: string): BestDesign | null {
    const b = this.data.levels[id]?.best;
    return b ? structuredClone(b) : null;
  }

  last(id: string): Design | null {
    const l = this.data.levels[id]?.last;
    return l ? structuredClone(l) : null;
  }

  /**
   * An assisted pass raises the stars earned with help; a pass of your own raises your own stars and can become the best
   * design. A run with 0 stars changes neither.
   */
  recordResult(id: string, r: { stars: Stars; cost: number; design: Design; assisted?: boolean }): void {
    const rec = this.record(id);
    if (r.stars > 0) {
      if (r.assisted) rec.assistedStars = maxStars(rec.assistedStars, r.stars);
      else rec.ownStars = maxStars(rec.ownStars, r.stars);
    }
    rec.stars = maxStars(rec.stars, rec.ownStars, rec.assistedStars);
    if (!r.assisted && isBetter(r, rec.best)) rec.best = { stars: r.stars, cost: r.cost, design: structuredClone(r.design) };
    this.save();
  }

  saveLast(id: string, design: Design): void {
    this.record(id).last = structuredClone(design);
    this.save();
  }

  private record(id: string): LevelRecord {
    return (this.data.levels[id] ??= emptyRecord());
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

/** A saved level record in the current shape; malformed M8 fields are replaced (AC-M8-17). */
function readRecord(rec: Record<string, unknown>): LevelRecord {
  const stars = clampStars(rec.stars);
  const ownStars = isStars(rec.ownStars) ? rec.ownStars : stars;
  const assistedStars = isStars(rec.assistedStars) ? rec.assistedStars : 0;
  const hints = typeof rec.hints === 'number' && Number.isInteger(rec.hints) && rec.hints >= 0 && rec.hints <= MAX_HINTS ? rec.hints : 0;
  return {
    stars: maxStars(stars, ownStars, assistedStars),
    ownStars,
    assistedStars,
    hints,
    best: (rec.best as BestDesign | null | undefined) ?? null,
    last: (rec.last as Design | null | undefined) ?? null,
  };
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
  // Version 0: { stars: { levelId: n } }. Every star is your own.
  if (r.version === undefined && r.stars && typeof r.stars === 'object') {
    const levels: Record<string, LevelRecord> = {};
    for (const [id, n] of Object.entries(r.stars as Record<string, unknown>)) levels[id] = readRecord({ stars: n });
    return { version: PROGRESS_VERSION, levels };
  }
  if (r.version !== PROGRESS_VERSION || !r.levels || typeof r.levels !== 'object' || Array.isArray(r.levels)) return null;
  const levels: Record<string, LevelRecord> = {};
  for (const [id, rec] of Object.entries(r.levels as Record<string, unknown>)) {
    if (!rec || typeof rec !== 'object') return null;
    levels[id] = readRecord(rec as Record<string, unknown>);
  }
  return { version: PROGRESS_VERSION, levels };
}
