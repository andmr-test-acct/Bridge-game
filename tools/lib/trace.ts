// Pure logic for tracing acceptance criteria to tests (TESTING.md §4).
import { compareMilestones, type Status } from './gate';

export interface Criterion {
  id: string;
  milestone: string;
  level: string;
  file: string;
}

export interface TraceRow {
  milestone: string;
  status: Status | 'unlisted';
  automated: number;
  manual: number;
  covered: number;
  missing: string[];
}

const CRITERION = /\*\*(AC-([MS])(\d+)-\d+)\*\*\s*`\[(\w+)\]`/g;
const REFERENCE = /\bAC-[MS]\d+-\d+\b/g;

/** Criteria defined in an acceptance markdown file: **AC-M<n>-<nn>** (or AC-S…) followed by `[Level]`. */
export function parseCriteria(markdown: string, file: string): Criterion[] {
  return [...markdown.matchAll(CRITERION)].map((m) => ({ id: m[1], milestone: `${m[2]}${Number(m[3])}`, level: m[4], file }));
}

/** Every criterion ID mentioned in a test source file. */
export function findReferencedIds(source: string): Set<string> {
  return new Set(source.match(REFERENCE) ?? []);
}

export function traceReport(
  criteria: Criterion[],
  covered: Set<string>,
  statuses: Record<string, Status>,
  built: Record<string, string[]> = {},
): { rows: TraceRow[]; missing: Criterion[]; warnings: Criterion[] } {
  const byMilestone = new Map<string, Criterion[]>();
  for (const c of criteria) byMilestone.set(c.milestone, [...(byMilestone.get(c.milestone) ?? []), c]);

  const rows: TraceRow[] = [];
  const missing: Criterion[] = [];
  const warnings: Criterion[] = [];
  const ids = [...byMilestone.keys()].sort(compareMilestones);
  for (const milestone of ids) {
    const list = byMilestone.get(milestone)!;
    const status = statuses[milestone] ?? 'unlisted';
    const automated = list.filter((c) => c.level !== 'Manual');
    const uncovered = automated.filter((c) => !covered.has(c.id));
    const active = status === 'in-progress' || status === 'done';
    // An in-progress milestone with a `built` list must cover what's built; its other gaps are warned about until it's done
    // (revised 2026-12-08). A done milestone, or one with no `built` list, keeps the strict rule.
    const builtList = status === 'in-progress' ? built[milestone] : undefined;
    if (builtList?.length) {
      missing.push(...uncovered.filter((c) => builtList.includes(c.id)));
      warnings.push(...uncovered.filter((c) => !builtList.includes(c.id)));
    } else if (active) missing.push(...uncovered);
    rows.push({
      milestone,
      status,
      automated: automated.length,
      manual: list.length - automated.length,
      covered: automated.length - uncovered.length,
      missing: active ? uncovered.map((c) => c.id) : [],
    });
  }
  return { rows, missing, warnings };
}
