// Pure logic for gating acceptance tests by milestone status (TESTING.md §3).

export type Status = 'planned' | 'in-progress' | 'done';
export type Outcome = 'passed' | 'failed' | 'no-tests';

const STATUSES: readonly Status[] = ['planned', 'in-progress', 'done'];
const ID = /^M(\d+)$/;

/** Validate the contents of tests/milestones.json. */
export function parseMilestones(json: unknown): Record<string, Status> {
  const milestones = (json as { milestones?: unknown } | null)?.milestones;
  if (!milestones || typeof milestones !== 'object' || Array.isArray(milestones)) {
    throw new Error('milestones file must have a "milestones" object, e.g. {"milestones": {"M2": "in-progress"}}');
  }
  const out: Record<string, Status> = {};
  for (const [id, status] of Object.entries(milestones)) {
    if (!ID.test(id)) throw new Error(`Invalid milestone ID "${id}" (expected M<number>, e.g. M2)`);
    if (!STATUSES.includes(status as Status)) {
      throw new Error(`Milestone ${id} has invalid status "${String(status)}" (expected ${STATUSES.join(', ')})`);
    }
    out[id] = status as Status;
  }
  return out;
}

const num = (id: string) => Number(ID.exec(id)?.[1] ?? NaN);

/** "M2" → "m02": the folder holding that milestone's acceptance tests. */
export function milestoneDir(id: string): string {
  return `m${String(num(id)).padStart(2, '0')}`;
}

export function sortMilestoneIds(ids: string[]): string[] {
  return [...ids].sort((a, b) => num(a) - num(b));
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
