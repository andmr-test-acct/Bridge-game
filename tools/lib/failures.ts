// Failing tests named in a test log (decided 2026-12-07, docs/test-speed-measurements.md). Used by `npm run failures`
// locally and by CI, which writes the list to the job summary so one look shows every failing test.

// ANSI colour codes (ESC [ … m), built from a string so the pattern holds no control character.
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

/** Each failing test once, in the order the log first names it: "file › title" (Playwright) or "file > title" (Vitest). */
export function failingTests(log: string): string[] {
  const out = new Set<string>();
  for (const raw of log.split('\n')) {
    // ANSI colour codes, then Playwright's numbered failure headings: "  1) [acceptance] › tests/…/x.spec.ts:56:1 › AC-…"
    const line = raw.replace(ANSI, '');
    const pw = /^\s*\d+\) \[[^\]]+\] › (\S+?):\d+:\d+ › (.+?)\s*$/.exec(line);
    if (pw) {
      out.add(`${pw[1]} › ${pw[2]}`);
      continue;
    }
    // Vitest: " FAIL  tests/…/x.test.ts > describe > AC-…"
    const vt = /^\s*FAIL\s+(\S+\.test\.ts) > (.+?)\s*$/.exec(line);
    if (vt) out.add(`${vt[1]} > ${vt[2]}`);
  }
  return [...out];
}

/** The milestone lines of the acceptance runner's summary that didn't pass, e.g. "M7: failed (blocking)". */
export function failedMilestones(log: string): string[] {
  return log
    .split('\n')
    .map((l) => l.replace(ANSI, '').trim())
    .filter((l) => /^[MS]\d+: failed/.test(l));
}

/** Markdown for a job summary or a chat message. */
export function failureReport(log: string, title = 'Failing tests'): string {
  const tests = failingTests(log);
  const milestones = failedMilestones(log);
  if (!tests.length && !milestones.length) return `### ${title}\n\nNone found in the log.\n`;
  const lines = [`### ${title} (${tests.length})`, ''];
  for (const m of milestones) lines.push(`- **${m}**`);
  for (const t of tests) lines.push(`- ${t}`);
  return lines.join('\n') + '\n';
}
