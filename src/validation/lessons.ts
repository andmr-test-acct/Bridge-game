// The lesson check (M15, docs/acceptance/M15-lessons.md): does each level's lesson change the best answer? Each check
// compares the best known cost of two runs: the level itself, or one of its restricted runs (M11, AC-M11-14). The best
// known cost of a run is the lowest of its stored result and the known designs that keep to its restriction and pass the
// margin on its version of the level. DOM-free.
import type { Design } from '../core/design';
import type { LevelSpec, RestrictedRunId } from '../core/level';
import { checkReference, costOf } from './robustness';
import { runOptions } from './restricted';
import { WORLD_LESSONS } from '../levels/world/checks';

/** Ignoring a lesson must cost at least this much more (decision 2). */
export const MATTERS_LIMIT = 0.1;
/** A choice's two options must be within this of each other (decision 2). */
export const CHOICE_LIMIT = 0.15;

/** The level itself, or one of its restricted runs. */
export type RunRef = 'level' | RestrictedRunId;

export interface LessonCheck {
  /** The lesson, in a few words. */
  lesson: string;
  /** matters: ignoring the lesson must cost at least 10% more; choice: the two must be within 15%. */
  kind: 'matters' | 'choice';
  /** The run that has the lesson's tool or condition, and the one without it. */
  with: RunRef;
  without: RunRef;
  /** For matters: which side should be the dearer one (without a tool it's dearer; on soil it's the soil side). */
  dearer?: 'with' | 'without';
}

/** The checks for each level (levels 1 and 2 have none). */
export const LESSONS: Record<string, LessonCheck[]> = {
  'stronger-stuff': [{ lesson: 'Put steel where the force is', kind: 'matters', with: 'level', without: 'no-steel', dearer: 'without' }],
  'soft-ground': [{ lesson: 'Spread the load (soil against rock)', kind: 'matters', with: 'level', without: 'rock-anchors', dearer: 'with' }],
  'river-crossing': [
    { lesson: 'A pier, or a longer span?', kind: 'choice', with: 'one-pier', without: 'pier-without' },
    { lesson: 'Where to put the pier', kind: 'matters', with: 'one-pier', without: 'deep-pier', dearer: 'without' },
  ],
  'cable-stays': [{ lesson: 'Cables only pull', kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' }],
  marsh: [{ lesson: 'Back to firm ground (soil against rock)', kind: 'matters', with: 'level', without: 'rock-anchors', dearer: 'with' }],
  'heavy-river': [
    { lesson: 'No pier, or one?', kind: 'choice', with: 'one-pier', without: 'pier-without' },
    { lesson: 'One pier, or two?', kind: 'choice', with: 'two-piers', without: 'one-pier' },
    { lesson: 'No pier, or two?', kind: 'choice', with: 'two-piers', without: 'pier-without' },
    { lesson: 'Where to put the pier', kind: 'matters', with: 'one-pier', without: 'deep-pier', dearer: 'without' },
    { lesson: 'Without a pier, the heavy truck needs steel', kind: 'matters', with: 'pier-without', without: 'no-pier-no-steel', dearer: 'without' },
  ],
  'the-canyon': [{ lesson: 'Hang the deck from above', kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' }],
  'last-crossing': [
    { lesson: 'Little load on the soil (soil against rock)', kind: 'matters', with: 'level', without: 'rock-anchors', dearer: 'with' },
    { lesson: 'Cables to the high rock', kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' },
  ],
};

/** A level's lesson checks, from its pack's table (M18a1: the main table, then the world pack's). */
export const lessonsFor = (levelId: string): LessonCheck[] => LESSONS[levelId] ?? WORLD_LESSONS[levelId] ?? [];

export interface Verdict {
  verdict: 'passes' | 'fails';
  /** Whole per cent: how much dearer the expected-dearer side is (matters), or how far apart the two are (choice). */
  difference: number | null;
}

// Floating-point noise must not tip a value that is exactly on the threshold.
const EPS = 1e-9;

/**
 * matters: `cheaper` and `dearer` are the costs of the side expected to be cheaper and the side expected to be dearer.
 * No design on the dearer side passes; no design on the cheaper side fails. choice: the order doesn't matter.
 */
export function lessonVerdict(kind: 'matters' | 'choice', cheaper: number | null, dearer: number | null): Verdict {
  if (kind === 'choice') {
    if (cheaper === null || dearer === null) return { verdict: 'fails', difference: null };
    const [lo, hi] = [Math.min(cheaper, dearer), Math.max(cheaper, dearer)];
    const ratio = hi / lo - 1;
    return { verdict: ratio <= CHOICE_LIMIT + EPS ? 'passes' : 'fails', difference: Math.round(ratio * 100) };
  }
  if (cheaper === null) return { verdict: 'fails', difference: null };
  if (dearer === null) return { verdict: 'passes', difference: null };
  const ratio = dearer / cheaper - 1;
  return { verdict: ratio >= MATTERS_LIMIT - EPS ? 'passes' : 'fails', difference: Math.round(ratio * 100) };
}

/** The level as a run sees it: every soil anchor made rock for `rock-anchors`. */
export function versionFor(level: LevelSpec, ref: RunRef): LevelSpec {
  if (ref !== 'rock-anchors') return level;
  return { ...level, anchors: level.anchors.map((a) => ({ ...a, type: 'rock' as const, capacity: undefined })) };
}

/** Does a design keep to a run's restriction (its materials and pier rule)? */
export function keepsTo(level: LevelSpec, ref: RunRef, design: Design): boolean {
  if (ref === 'level' || ref === 'rock-anchors') return design.members.every((m) => level.materials.includes(m.material));
  const opts = runOptions(level, ref);
  if (opts.materials && !design.members.every((m) => opts.materials!.includes(m.material))) return false;
  const piers = design.piers ?? [];
  // M16: an exact set, or a number of piers.
  if (opts.piers && !(opts.piers.length === piers.length && opts.piers.every((p) => piers.includes(p)))) return false;
  if (opts.pierCount !== undefined && piers.length !== opts.pierCount) return false;
  if (opts.pier === 'without' && piers.length) return false;
  if (opts.pier === 'with' && !piers.length) return false;
  return design.members.every((m) => level.materials.includes(m.material));
}

/** A known design's cost on a run, if it keeps to the run's restriction and passes the margin there; else null. */
export function knownDesignCost(level: LevelSpec, ref: RunRef, design: Design): number | null {
  if (!keepsTo(level, ref, design)) return null;
  const version = versionFor(level, ref);
  const r = checkReference(version, design);
  return r.passes && r.robust ? costOf(version, design) : null;
}

/** The stored best cost of a run, or null (not found, or not stored). */
export function storedCost(level: LevelSpec, ref: RunRef): number | null {
  const cal = level.calibration;
  if (!cal) return null;
  if (ref === 'level') return cal.bestCost;
  return cal.restricted?.[ref]?.bestCost ?? null;
}

/** The lowest of the stored result, any extra costs (a fresh run), and the known designs that count for this run. */
export function bestKnown(level: LevelSpec, ref: RunRef, known: Design[], extra: (number | null)[] = []): number | null {
  const costs = [storedCost(level, ref), ...extra, ...known.map((d) => knownDesignCost(level, ref, d))].filter((c): c is number => c !== null);
  return costs.length ? Math.min(...costs) : null;
}

export interface LessonRow {
  n: number;
  name: string;
  lesson: string;
  with: number | null;
  without: number | null;
  /** The check's kind, or null for a level with no lesson to check. */
  kind: 'matters' | 'choice' | null;
  verdict: Verdict | null;
}

/** One row per check of a level (one row saying there's nothing to check for a level without checks). */
export function lessonRows(n: number, level: LevelSpec, known: Design[], fresh: Partial<Record<RunRef, number | null>> = {}): LessonRow[] {
  const checks = lessonsFor(level.id);
  const name = level.name ?? level.id;
  if (!checks.length) return [{ n, name, lesson: 'no lesson to check', with: null, without: null, kind: null, verdict: null }];
  return checks.map((c) => {
    const best = (ref: RunRef) => bestKnown(level, ref, known, ref in fresh ? [fresh[ref]!] : []);
    const w = best(c.with);
    const wo = best(c.without);
    const verdict = c.kind === 'choice' ? lessonVerdict('choice', w, wo) : c.dearer === 'with' ? lessonVerdict('matters', wo, w) : lessonVerdict('matters', w, wo);
    return { n, name, lesson: c.lesson, with: w, without: wo, kind: c.kind, verdict };
  });
}

const money = (n: number | null) => (n === null ? 'no design' : `$${Math.round(n).toLocaleString('en-US')}`);
const diff = (r: LessonRow) => {
  if (!r.verdict || r.verdict.difference === null) return '–';
  const d = r.verdict.difference;
  return r.kind === 'choice' ? `${d}% apart` : `${d >= 0 ? '+' : ''}${d}%`;
};

/** The table: a header, then one line per row, in padded columns. Never a design. */
export function formatLessonTable(rows: LessonRow[]): string {
  const head = ['Level', 'Lesson', 'With', 'Without', 'Difference', 'Verdict'];
  const cells = rows.map((r) => [`${String(r.n).padStart(2)} ${r.name}`, r.lesson, r.kind ? money(r.with) : '', r.kind ? money(r.without) : '', r.kind ? diff(r) : '', r.verdict?.verdict ?? '']);
  const widths = head.map((h, i) => Math.max(h.length, ...cells.map((c) => c[i].length)));
  const line = (c: string[]) => c.map((x, i) => x.padEnd(widths[i])).join('  ').trimEnd();
  return [line(head), ...cells.map(line)].join('\n');
}
