// Saved progress (REQUIREMENTS §2; AC-M6-07, 15 to 18; AC-M8-03, 15, 17): stars, unlocked levels, hints revealed and
// each level's last and best design, in localStorage. Works without storage too (nothing is saved, but the session
// still plays). Nothing unreadable is dropped without a copy, and a newer version's save is left alone (M21).
// DOM-free: the storage is passed in.
import { isReadableDesign, type Design } from '../core/design';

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
  lastPass?: Design;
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
/** What's new that you've met (M23): the level of each card you've closed, and 'discovery'. Also outside the progress. */
export const SEEN_KEY = 'bridge-game.seen';
/** Force Analysis's view that you used last (M23, AC-M23-64). */
export const FORCES_KEY = 'bridge-game.forces';

/**
 * The last bridge you changed, which Continue goes back to (M24). Also outside the progress, as "{turn}|{bridge}" under one of
 * two keys, the later turn winning: a sandbox save's edits write only the sandbox's keys (AC-M22-03).
 */
export const CONTINUE_KEY = 'bridge-game.continue';
export const SANDBOX_CONTINUE_KEY = 'bridge-game.sandbox.continue';
export type LastBridge = { kind: 'level'; id: string } | { kind: 'free'; site?: string } | { kind: 'save'; id: string };

export class Progress {
  /** The storage can be read. */
  readonly available: boolean;
  /** A newer version's save is there: it is never written to (AC-M21-05). */
  newer = false;
  /** The last write of the progress, or of its copy, failed (AC-M21-06). */
  failed = false;
  /** What loading found, until a level is opened (AC-M21-07). */
  note: '' | 'records' | 'whole' = '';
  /** Unreadable text still to be copied to `.corrupt`, before anything overwrites it (AC-M21-04). */
  private toCopy: string | null = null;
  /** Levels whose saved bridge couldn't be read. */
  private readonly lost = new Set<string>();
  private data: SavedData = { version: PROGRESS_VERSION, levels: {} };
  /** What this page remembers of the guide, for when storage refuses. */
  private guideSkipped = false;

  /** The guided First crossing has been finished or skipped (AC-M19-19). */
  get guideDone(): boolean {
    return this.guideSkipped || this.read(GUIDE_KEY) === 'done';
  }

  set guideDone(done: boolean) {
    this.guideSkipped = done;
    try {
      this.storage?.setItem(GUIDE_KEY, done ? 'done' : '');
    } catch {
      // full or refused: this page still remembers
    }
  }

  get forcesView(): string | null {
    return this.read(FORCES_KEY);
  }

  set forcesView(view: string) {
    try {
      this.storage?.setItem(FORCES_KEY, view);
    } catch {
      // full or refused: this page still remembers
    }
  }

  /** What this page remembers of the two records, for when storage refuses. */
  private readonly resume: Record<string, string> = {};

  private newestBridge(): { turn: number; bridge: string } {
    const all = [CONTINUE_KEY, SANDBOX_CONTINUE_KEY].map((key) => {
      const [, turn, bridge] = /^(?:(\d+)\|)?(.*)$/.exec(this.resume[key] ?? this.read(key) ?? '')!;
      return { turn: Number(turn ?? 0), bridge };
    });
    return all[1].turn > all[0].turn || !all[0].bridge && !all[0].turn ? all[1] : all[0];
  }

  get lastBridge(): LastBridge | null {
    const [kind, ...rest] = this.newestBridge().bridge.split(':');
    const id = rest.join(':');
    // A version before S14 reads only the word before the colon, so it still finds the free build.
    if (kind === 'free') return id ? { kind, site: id } : { kind };
    return (kind === 'level' || kind === 'save') && id ? { kind, id } : null;
  }

  set lastBridge(last: LastBridge | null) {
    const of = last?.kind === 'free' ? last.site : last?.id;
    const bridge = !last ? '' : of ? `${last.kind}:${of}` : last.kind;
    const newest = this.newestBridge();
    if (bridge === newest.bridge) return;
    const key = last?.kind === 'save' ? SANDBOX_CONTINUE_KEY : CONTINUE_KEY;
    this.resume[key] = `${newest.turn + 1}|${bridge}`;
    if (this.newer && key === CONTINUE_KEY) return; // a newer version's progress is left alone (AC-M21-05)
    try {
      this.storage?.setItem(key, this.resume[key]);
    } catch {
      // full or refused: this page still remembers
    }
  }

  /** What this page remembers of the two lists of words below, for when storage refuses. */
  private readonly lists: Record<string, string> = {};

  private list(key: string): Set<string> {
    return new Set(`${this.lists[key] ?? ''},${this.read(key) ?? ''}`.split(',').filter(Boolean));
  }

  private addTo(key: string, word: string): void {
    this.lists[key] = [...this.list(key).add(word)].join();
    try {
      this.storage?.setItem(key, this.lists[key]);
    } catch {
      // full or refused: this page still remembers
    }
  }

  /** What's new that you've met (AC-M23-02, AC-M23-09). */
  hasSeen(what: string): boolean {
    return this.list(SEEN_KEY).has(what);
  }

  see(what: string): void {
    this.addTo(SEEN_KEY, what);
  }

  /** The message a level that opens on 0.25 m has now: the full one first, a reminder at each other level, once each (AC-M20-24). */
  seeGrid(id: string): '' | 'first' | 'again' {
    const seen = this.list(GRID_KEY);
    if (seen.has(id)) return '';
    this.addTo(GRID_KEY, id);
    return seen.size ? 'again' : 'first';
  }

  constructor(
    private readonly storage: StorageLike | null,
    private readonly levelIds: readonly string[],
  ) {
    this.available = !!storage && this.load();
  }

  /** A saved key's text, or null where it can't be read. */
  private read(key: string): string | null {
    try {
      return this.available ? this.storage!.getItem(key) : null;
    } catch {
      return null;
    }
  }

  /** This level's saved bridge was there and couldn't be read. */
  isLost(id: string): boolean {
    return this.lost.has(id);
  }

  /** Copy the save as it is now before the next write: it holds a bridge that doesn't fit its level. */
  keep(): void {
    this.toCopy ??= this.read(PROGRESS_KEY);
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

  lastPass(id: string): Design | null {
    const design = this.data.levels[id]?.lastPass;
    return design ? structuredClone(design) : null;
  }

  /**
   * An assisted pass raises the stars earned with help; a pass of your own raises your own stars and can become the best
   * design. A run with 0 stars changes neither.
   */
  recordResult(id: string, r: { stars: Stars; cost: number; design: Design; assisted?: boolean }): void {
    const rec = this.record(id);
    if (r.stars > 0) {
      rec.lastPass = structuredClone(r.design);
      if (r.assisted) rec.assistedStars = maxStars(rec.assistedStars, r.stars);
      else rec.ownStars = maxStars(rec.ownStars, r.stars);
    }
    rec.stars = maxStars(rec.stars, rec.ownStars, rec.assistedStars);
    if (!r.assisted && isBetter(r, rec.best)) rec.best = { stars: r.stars, cost: r.cost, design: structuredClone(r.design) };
    if (r.stars > 0) this.lastBridge = null; // a pass: Continue moves on (M24)
    this.save();
  }

  saveLast(id: string, design: Design): void {
    this.lost.delete(id);
    this.record(id).last = structuredClone(design);
    this.save();
  }

  private record(id: string): LevelRecord {
    return (this.data.levels[id] ??= emptyRecord());
  }

  /** Read saved data; false if the storage can't be read. */
  private load(): boolean {
    let text: string | null;
    try {
      text = this.storage!.getItem(PROGRESS_KEY);
    } catch {
      return false;
    }
    if (text !== null) {
      const raw = json(text);
      if (isNewer(raw)) {
        this.newer = true;
        return true;
      }
      let dropped = false;
      const data = parse(raw, (id, part) => {
        dropped = true;
        if (part === 'record') this.note = 'records';
        if (part === 'last') this.lost.add(id);
      });
      if (data) {
        this.data = data;
        if (dropped) this.toCopy = text;
      } else {
        this.note = 'whole';
        this.toCopy = text;
        this.copy();
        if (!this.failed) this.io(() => this.storage!.removeItem(PROGRESS_KEY));
      }
    }
    return true;
  }

  /** The app's check at start-up, so that storage that is already full shows from the start (AC-M21-06). */
  probe(): void {
    if (!this.available || this.newer) return;
    this.io(() => {
      this.storage!.setItem(PROBE_KEY, '1');
      this.storage!.removeItem(PROBE_KEY);
    });
  }

  private io(action: () => void): void {
    try {
      action();
    } catch {
      this.failed = true;
    }
  }

  private copy(): void {
    this.io(() => {
      this.storage!.setItem(`${PROGRESS_KEY}.corrupt`, this.toCopy!);
      this.toCopy = null;
    });
  }

  private save(): void {
    if (!this.available || this.newer) return;
    this.failed = false;
    this.io(() => {
      // Another tab may have saved a newer version since this one started.
      const now = this.storage!.getItem(PROGRESS_KEY);
      if (now !== null && isNewer(json(now))) {
        this.newer = true;
        return;
      }
      if (this.toCopy !== null) this.copy();
      // No copy, no overwrite.
      if (this.toCopy === null) this.storage!.setItem(PROGRESS_KEY, JSON.stringify(this.data));
    });
  }
}

const PROBE_KEY = 'bridge-game.probe';

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** The parsed value, or null where the text isn't JSON. */
function json(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** A save from a newer version of the game, whatever else it holds. */
function isNewer(raw: unknown): boolean {
  return isObject(raw) && Number.isInteger(raw.version) && (raw.version as number) > PROGRESS_VERSION;
}

const readableBest = (b: unknown): b is BestDesign =>
  isObject(b) && b.stars !== 0 && isStars(b.stars) && Number.isFinite(b.cost) && (b.cost as number) >= 0 && isReadableDesign(b.design);

/** A saved level record in the current shape; malformed M8 fields are replaced (AC-M8-17), unreadable designs left out. */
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
    best: readableBest(rec.best) ? rec.best : null,
    last: isReadableDesign(rec.last) ? rec.last : null,
    ...(isReadableDesign(rec.lastPass) && { lastPass: rec.lastPass }),
  };
}

/** Saved data in the current shape, upgrading older versions; null if it can't be read. `drop` hears what is left out. */
function parse(raw: unknown, drop: (id: string, part: 'record' | 'last' | 'best') => void): SavedData | null {
  if (!isObject(raw)) return null;
  const out: SavedData = { version: PROGRESS_VERSION, levels: {} };
  const { levels } = out;
  // Version 0: { stars: { levelId: n } }. Every star is your own.
  if (raw.version === undefined && raw.stars && typeof raw.stars === 'object') {
    for (const [id, n] of Object.entries(raw.stars)) levels[id] = readRecord({ stars: n });
    return out;
  }
  if (raw.version !== PROGRESS_VERSION || !isObject(raw.levels)) return null;
  for (const [id, rec] of Object.entries(raw.levels)) {
    if (!isObject(rec)) {
      drop(id, 'record');
      continue;
    }
    levels[id] = readRecord(rec);
    if (rec.last != null && !levels[id].last) drop(id, 'last');
    if (rec.best != null && !levels[id].best) drop(id, 'best');
  }
  return out;
}
