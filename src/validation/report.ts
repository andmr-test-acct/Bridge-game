// The validate-levels report as text and as JSON (AC-M10-13). DOM-free.
import type { CheckStatus, LevelReport } from './validate';

const MARK: Record<CheckStatus, string> = { pass: '✓', warn: '!', fail: '✗', info: '·' };

export interface ReportSummary {
  levels: LevelReport[];
  passed: number;
  failed: number;
  warnings: number;
  seconds: number;
}

export function summarise(levels: LevelReport[], seconds: number): ReportSummary {
  return {
    levels,
    passed: levels.filter((l) => l.status !== 'fail').length,
    failed: levels.filter((l) => l.status === 'fail').length,
    warnings: levels.reduce((n, l) => n + l.checks.filter((c) => c.status === 'warn').length, 0),
    seconds,
  };
}

function header(l: LevelReport): string {
  if (l.id) return `Level ${l.index ?? '?'}, ${l.name ?? l.id} (${l.id})`;
  return `Level ${l.index ?? '?'}${l.file ? `, ${l.file}` : ''}`;
}

/** One block per level, one line per check (✓ passed, ! warning, ✗ failed, · note), then the summary. */
export function formatReport(summary: ReportSummary): string {
  const lines: string[] = [];
  for (const l of summary.levels) {
    lines.push(header(l));
    for (const c of l.checks) lines.push(`  ${MARK[c.status]} ${c.message}`);
  }
  const n = summary.levels.length;
  lines.push(`${n} ${n === 1 ? 'level' : 'levels'}: ${summary.passed} passed, ${summary.failed} failed, ${summary.warnings} ${summary.warnings === 1 ? 'warning' : 'warnings'} (${summary.seconds} s)`);
  return lines.join('\n');
}

export const formatJson = (summary: ReportSummary): string => JSON.stringify(summary, null, 2);
