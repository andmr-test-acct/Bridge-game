// The acceptance runner's record of finished milestones (decided 2026-12-07, docs/test-speed-measurements.md).
// One JSON line per milestone run, appended to .test-cache/runs.jsonl (or $BRIDGE_RUN_RECORD). It is the timing data
// for later reviews, and it lets --resume skip a milestone that already passed on the same commit after a run died.

export interface RunRecord {
  /** ISO time the milestone finished. */
  at: string;
  commit: string;
  /** False if the working tree had uncommitted changes; such records never count for --resume. */
  clean: boolean;
  milestone: string;
  /** What was selected: "all", "built:<ids>" or "ids:<ids>". */
  selection: string;
  runners: string;
  outcome: 'passed' | 'failed' | 'no-tests';
  seconds: number;
}

export function parseRecords(text: string): RunRecord[] {
  const out: RunRecord[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line) as RunRecord);
    } catch {
      // A line cut short by a restart: ignore it.
    }
  }
  return out;
}

/** Whether --resume may skip this milestone: its latest matching record, on a clean tree at this commit, passed. */
export function alreadyPassed(records: RunRecord[], key: Pick<RunRecord, 'commit' | 'milestone' | 'selection' | 'runners'>): boolean {
  const same = records.filter(
    (r) => r.clean && r.commit === key.commit && r.milestone === key.milestone && r.selection === key.selection && r.runners === key.runners,
  );
  return same.length > 0 && same[same.length - 1].outcome === 'passed';
}

/** 154.2 → "2m 34s"; 9.6 → "10s". */
export function duration(seconds: number): string {
  const s = Math.round(seconds);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

/** "13:04:05" (UTC). */
export const clock = (d: Date = new Date()): string => d.toISOString().slice(11, 19);
