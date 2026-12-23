// Pure logic for gating acceptance tests by milestone status (TESTING.md §3).

export type Status = 'planned' | 'in-progress' | 'done';
export type Outcome = 'passed' | 'failed' | 'no-tests';

const STATUSES: readonly Status[] = ['planned', 'in-progress', 'done'];
// Main milestones are M<number>; the sandbox team's are S<number> (docs/sandbox/decisions.md, 2026-12-23).
const ID = /^([MS])(\d+)$/;

/** Validate the contents of tests/milestones.json. */
export function parseMilestones(json: unknown): Record<string, Status> {
  const milestones = (json as { milestones?: unknown } | null)?.milestones;
  if (!milestones || typeof milestones !== 'object' || Array.isArray(milestones)) {
    throw new Error('milestones file must have a "milestones" object, e.g. {"milestones": {"M2": "in-progress"}}');
  }
  const out: Record<string, Status> = {};
  for (const [id, status] of Object.entries(milestones)) {
    if (!ID.test(id)) throw new Error(`Invalid milestone ID "${id}" (expected M<number> or S<number>, e.g. M2)`);
    if (!STATUSES.includes(status as Status)) {
      throw new Error(`Milestone ${id} has invalid status "${String(status)}" (expected ${STATUSES.join(', ')})`);
    }
    out[id] = status as Status;
  }
  return out;
}

const CRITERION = /^AC-([MS])(\d+)-\d+$/;

/** "AC-M13-02" → "M13", "AC-S9-02" → "S9"; undefined for anything that isn't a criterion ID. */
export function criterionMilestone(id: string): string | undefined {
  const m = CRITERION.exec(id);
  return m ? `${m[1]}${Number(m[2])}` : undefined;
}

/**
 * The top-level "built" object of tests/milestones.json: for an in-progress milestone, the criteria built so far
 * (only their tests run). Each key must be an in-progress milestone, each ID one of that milestone's own.
 */
export function parseBuilt(json: unknown, statuses: Record<string, Status>): Record<string, string[]> {
  const built = (json as { built?: unknown } | null)?.built;
  if (built === undefined) return {};
  if (!built || typeof built !== 'object' || Array.isArray(built)) {
    throw new Error('"built" must be an object, e.g. {"built": {"M13": ["AC-M13-19"]}}');
  }
  const out: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(built)) {
    if (!ID.test(id)) throw new Error(`Invalid milestone ID "${id}" in "built" (expected M<number> or S<number>, e.g. M13)`);
    if (!(id in statuses)) throw new Error(`"built" names ${id}, which isn't in "milestones"`);
    if (statuses[id] !== 'in-progress') {
      throw new Error(`"built" has an entry for ${id}, which is ${statuses[id]}: only an in-progress milestone may have one (remove it)`);
    }
    if (!Array.isArray(list) || !list.length) throw new Error(`"built" for ${id} must be a non-empty list of criterion IDs`);
    for (const c of list) {
      if (typeof c !== 'string' || criterionMilestone(c) !== id) throw new Error(`"built" for ${id} has "${String(c)}", which isn't one of ${id}'s criteria (expected AC-${id}-<number>)`);
    }
    out[id] = [...(list as string[])];
  }
  return out;
}

/**
 * The pattern selecting the built criteria's tests, for Playwright's --grep and Vitest's -t. A title starts with its ID
 * and a colon ("AC-M13-20: …"); the colon keeps AC-M13-2 from matching AC-M13-20, and the start-or-space before it
 * lets it match after a describe title or Playwright's project and file prefix.
 */
export function builtPattern(built: string[]): string {
  return String.raw`(?:^|\s)(?:${built.join('|')}):`;
}

/**
 * Whether a test file holds a test of one of these criteria: a quoted title that starts with an ID and a colon. With a
 * `built` list or `--ids`, only these files are listed and run, so a planned slice's files (which import code that isn't
 * built yet) can't stop the built slice's tests from being found.
 */
export function mentionsCriteria(source: string, ids: string[]): boolean {
  return new RegExp(String.raw`['"\x60](?:${ids.join('|')}):`).test(source);
}

const num = (id: string) => Number(ID.exec(id)?.[2] ?? NaN);
const prefix = (id: string) => ID.exec(id)?.[1] ?? '';

/** "M2" → "m02", "S1" → "s01": the folder holding that milestone's acceptance tests. */
export function milestoneDir(id: string): string {
  return `${prefix(id).toLowerCase()}${String(num(id)).padStart(2, '0')}`;
}

/** M milestones first, then S, each by number. */
export function compareMilestones(a: string, b: string): number {
  return prefix(a).localeCompare(prefix(b)) || num(a) - num(b);
}

export function sortMilestoneIds(ids: string[]): string[] {
  return [...ids].sort(compareMilestones);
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
    if (!ID.test(id)) throw new Error(`Invalid milestone ID "${id}" in --only (expected M<number> or S<number>, e.g. M2)`);
    if (!all.includes(id)) throw new Error(`--only names ${id}, which isn't in the milestones file`);
  }
  return sortMilestoneIds([...new Set(wanted)]);
}

export interface Classification {
  label: string;
  blocking: boolean;
}

/**
 * `built`: an in-progress milestone has a built list, so only finished criteria ran, and a failure blocks as it does for
 * a done one (AC-M2-12, revised 2026-12-22). Without a list its tests may still be waiting for their code: reported only.
 */
export function classify(status: Status, outcome: Outcome | undefined, built = false): Classification {
  if (status === 'planned') return { label: 'skipped (planned)', blocking: false };
  if (outcome === 'passed') return { label: 'passed', blocking: false };
  const blocking = status === 'done' || built;
  const base = blocking ? 'failed (blocking)' : 'failed (non-blocking)';
  return { label: outcome === 'no-tests' ? `${base}: no acceptance tests found` : base, blocking };
}

export function exitCode(results: Classification[]): 0 | 1 {
  return results.some((r) => r.blocking) ? 1 : 0;
}


export interface IdSelection {
  /** The IDs to run, by milestone, in milestone order. */
  byMilestone: Record<string, string[]>;
  /** IDs the gate leaves out, with the reason (planned, or not yet built). */
  skipped: { id: string; reason: string }[];
}

/**
 * --ids "AC-M13-01,AC-M9-13": just those criteria's tests, still gated. A planned milestone's IDs are skipped, and so
 * is an in-progress milestone's ID that isn't on its built list (when it has one). Each milestone keeps its status, so a
 * failure blocks only for a done milestone.
 */
export function selectIds(ids: string, statuses: Record<string, Status>, built: Record<string, string[]>): IdSelection {
  const wanted = [...new Set(ids.split(',').map((x) => x.trim()).filter(Boolean))];
  if (!wanted.length) throw new Error('--ids needs criterion IDs, e.g. --ids AC-M13-01,AC-M9-13');
  const byMilestone: Record<string, string[]> = {};
  const skipped: IdSelection['skipped'] = [];
  for (const id of wanted) {
    const m = criterionMilestone(id);
    if (!m) throw new Error(`Invalid criterion ID "${id}" in --ids (expected AC-M<number>-<number> or AC-S<number>-<number>, e.g. AC-M13-01)`);
    const status = statuses[m];
    if (!status) throw new Error(`--ids names ${id}, but ${m} isn't in the milestones file`);
    if (status === 'planned') skipped.push({ id, reason: `${m} is planned` });
    else if (built[m]?.length && !built[m].includes(id)) skipped.push({ id, reason: `${m} is in progress and ${id} isn't on its built list` });
    else (byMilestone[m] ??= []).push(id);
  }
  const ordered: Record<string, string[]> = {};
  for (const m of sortMilestoneIds(Object.keys(byMilestone))) ordered[m] = byMilestone[m];
  return { byMilestone: ordered, skipped };
}
