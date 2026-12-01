// Pure logic for gating acceptance tests by milestone status (TESTING.md §3).

export type Status = 'planned' | 'in-progress' | 'done';
export type Outcome = 'passed' | 'failed' | 'no-tests';

const STATUSES: readonly Status[] = ['planned', 'in-progress', 'done'];
const ID = /^M(\d+)$/;

export interface MilestoneEntry {
  status: Status;
  /** Criterion IDs built so far: only an in-progress milestone may have them, and then only these tests run. */
  built?: string[];
}

const CRITERION = /^AC-M(\d+)-\d+$/;

function entry(id: string, value: unknown): MilestoneEntry {
  const bad = (what: string) => new Error(`Milestone ${id} ${what}`);
  const statusOf = (s: unknown): Status => {
    if (!STATUSES.includes(s as Status)) throw bad(`has invalid status "${String(s)}" (expected ${STATUSES.join(', ')})`);
    return s as Status;
  };
  if (typeof value === 'string') return { status: statusOf(value) };
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw bad(`has an invalid value (expected a status string, or {"status": "in-progress", "built": [...]})`);
  }
  const { status, built } = value as { status?: unknown; built?: unknown };
  const out: MilestoneEntry = { status: statusOf(status) };
  if (built !== undefined) {
    if (!Array.isArray(built)) throw bad('has "built" that is not a list of criterion IDs');
    for (const c of built) {
      const m = typeof c === 'string' ? CRITERION.exec(c) : null;
      if (!m || m[1] !== id.slice(1)) throw bad(`has built criterion "${String(c)}" (expected AC-${id}-<number>)`);
    }
    if (out.status !== 'in-progress') throw bad('has a "built" list, which only an in-progress milestone may have');
    out.built = [...(built as string[])];
  }
  return out;
}

/** Validate the contents of tests/milestones.json: each value is a status string or {status, built?}. */
export function parseMilestoneEntries(json: unknown): Record<string, MilestoneEntry> {
  const milestones = (json as { milestones?: unknown } | null)?.milestones;
  if (!milestones || typeof milestones !== 'object' || Array.isArray(milestones)) {
    throw new Error('milestones file must have a "milestones" object, e.g. {"milestones": {"M2": "in-progress"}}');
  }
  const out: Record<string, MilestoneEntry> = {};
  for (const [id, value] of Object.entries(milestones)) {
    if (!ID.test(id)) throw new Error(`Invalid milestone ID "${id}" (expected M<number>, e.g. M2)`);
    out[id] = entry(id, value);
  }
  return out;
}

/** Just the statuses, from either form. */
export function parseMilestones(json: unknown): Record<string, Status> {
  return Object.fromEntries(Object.entries(parseMilestoneEntries(json)).map(([id, e]) => [id, e.status]));
}

/**
 * The pattern selecting the built criteria's tests, for Playwright's --grep and Vitest's -t. A title starts with its ID
 * and a colon ("AC-M13-20: …"); the colon keeps AC-M13-2 from matching AC-M13-20, and the start-or-space before it
 * lets it match after a describe title or Playwright's project and file prefix.
 */
export function builtPattern(built: string[]): string {
  return String.raw`(?:^|\s)(?:${built.join('|')}):`;
}

const num = (id: string) => Number(ID.exec(id)?.[1] ?? NaN);

/** "M2" → "m02": the folder holding that milestone's acceptance tests. */
export function milestoneDir(id: string): string {
  return `m${String(num(id)).padStart(2, '0')}`;
}

export function sortMilestoneIds(ids: string[]): string[] {
  return [...ids].sort((a, b) => num(a) - num(b));
}

/**
 * The milestones a run covers: all of them, or just those named in `only` ("M2,M3"), in order. CI splits the acceptance
 * tests over several jobs this way; each milestone keeps its own status, so the gating is the same.
 */
export function selectMilestones(all: string[], only: string | undefined): string[] {
  if (only === undefined) return sortMilestoneIds(all);
  const wanted = only.split(',').map((x) => x.trim()).filter(Boolean);
  if (!wanted.length) throw new Error('--only needs milestone IDs, e.g. --only M2,M3');
  for (const id of wanted) {
    if (!ID.test(id)) throw new Error(`Invalid milestone ID "${id}" in --only (expected M<number>, e.g. M2)`);
    if (!all.includes(id)) throw new Error(`--only names ${id}, which isn't in the milestones file`);
  }
  return sortMilestoneIds([...new Set(wanted)]);
}

export interface Classification {
  label: string;
  blocking: boolean;
}

export function classify(status: Status, outcome: Outcome | undefined): Classification {
  if (status === 'planned') return { label: 'skipped (planned)', blocking: false };
  if (outcome === 'passed') return { label: 'passed', blocking: false };
  const blocking = status === 'done';
  const base = blocking ? 'failed (blocking)' : 'failed (non-blocking)';
  return { label: outcome === 'no-tests' ? `${base}: no acceptance tests found` : base, blocking };
}

export function exitCode(results: Classification[]): 0 | 1 {
  return results.some((r) => r.blocking) ? 1 : 0;
}
