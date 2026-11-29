// M10 acceptance: Node only (AC-M10-14), and CI (AC-M10-15).
//
// Contract (docs/acceptance/M10-validation.md, Conventions):
//   tools/validate-levels.ts and tools/optimize-level.ts, run with tsx, import nothing (directly or through other
//   modules) from src/ui or src/render. src/validation/ is covered by the DOM-free lint rule (AC-M2-11).
//   package.json gains the scripts validate-levels, optimize-level and calibrate-check (which runs
//   optimize-level -- --all --check).
//   .github/workflows/ci.yml gains a "Validate levels" step after the unit and integration tests, running
//   npm run validate-levels; the job's 30-minute timeout stays.
//   .github/workflows/calibrate.yml runs npm run optimize-level -- --all --check on pull requests touching
//   src/core/materials.ts, src/core/vehicles.ts, src/physics/**, src/levels/** or src/validation/**, and on
//   workflow_dispatch; no schedule; a 90-minute timeout; each level held to its stored steps and a 300 s limit.
// The workflow files are read as text (no YAML parser is installed).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const exists = (rel: string) => fs.existsSync(path.join(REPO_ROOT, rel));

/** Every module a file reaches through relative imports (and `export … from`), resolved to repo-relative paths. */
function reachable(entry: string): Set<string> {
  const seen = new Set<string>();
  const visit = (rel: string) => {
    if (seen.has(rel)) return;
    seen.add(rel);
    const text = read(rel);
    for (const m of text.matchAll(/(?:import|export)\s[^'"]*?from\s+['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)) {
      const spec = m[1] ?? m[2];
      const base = path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec));
      const candidates = [base, `${base}.ts`, `${base}/index.ts`].filter((c) => !c.endsWith('.json') || exists(c));
      const hit = candidates.find((c) => exists(c) && fs.statSync(path.join(REPO_ROOT, c)).isFile());
      if (hit && hit.endsWith('.ts')) visit(hit);
    }
  };
  visit(entry);
  return seen;
}

/** The lines of one job's or trigger's YAML block, by indentation. */
function block(text: string, header: RegExp): string {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => header.test(l));
  if (i < 0) return '';
  const indent = /^\s*/.exec(lines[i])![0].length;
  const out = [lines[i]];
  for (const l of lines.slice(i + 1)) {
    if (l.trim() && /^\s*/.exec(l)![0].length <= indent) break;
    out.push(l);
  }
  return out.join('\n');
}

// ---- AC-M10-14 ----

describe('AC-M10-14: Node only', () => {
  it('AC-M10-14: the tools import nothing from src/ui or src/render, directly or through other modules', () => {
    for (const tool of ['tools/validate-levels.ts', 'tools/optimize-level.ts']) {
      expect(exists(tool), tool).toBe(true);
      const mods = [...reachable(tool)];
      expect(mods.some((m) => m.startsWith('src/validation/')), `${tool} uses src/validation`).toBe(true);
      for (const m of mods) expect(m.startsWith('src/ui/') || m.startsWith('src/render/'), `${tool} reaches ${m}`).toBe(false);
    }
  });

  it('AC-M10-14: src/validation/ holds the pipeline’s modules and is covered by the DOM-free lint rule', () => {
    for (const f of ['feasibility', 'robustness', 'random', 'optimiser', 'calibrate', 'validate', 'report']) expect(exists(`src/validation/${f}.ts`), f).toBe(true);
    expect(read('eslint.config.js')).toMatch(/BROWSER_FREE = \[[^\]]*'src\/validation\/\*\*'/);
    expect(typeof (globalThis as { window?: unknown }).window, 'these tests run in Node').toBe('undefined');
  });
});

// ---- AC-M10-15 ----

describe('AC-M10-15: CI', () => {
  it('AC-M10-15: package.json has validate-levels, optimize-level and calibrate-check', () => {
    const scripts = (JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts;
    expect(scripts['validate-levels']).toMatch(/tsx\s+tools\/validate-levels\.ts/);
    expect(scripts['optimize-level']).toMatch(/tsx\s+tools\/optimize-level\.ts/);
    expect(scripts['calibrate-check']).toMatch(/optimize-level(\s+--)?\s+--all\s+--check|tools\/optimize-level\.ts\s+--all\s+--check/);
  });

  it('AC-M10-15: ci.yml runs "Validate levels" (npm run validate-levels) after the unit and integration tests, and keeps the 30-minute timeout', () => {
    const ci = read('.github/workflows/ci.yml');
    const lines = ci.split('\n');
    const validate = lines.findIndex((l) => /^\s*- name:\s*Validate levels\s*$/.test(l));
    const unit = lines.findIndex((l) => /npm run test(:coverage)?\b/.test(l) && !/acceptance|e2e/.test(l));
    expect(validate, 'a "Validate levels" step').toBeGreaterThan(-1);
    expect(unit, 'fixture check: the unit and integration tests step').toBeGreaterThan(-1);
    expect(validate, 'after the unit and integration tests').toBeGreaterThan(unit);
    expect(block(ci, /^\s*- name:\s*Validate levels\s*$/)).toMatch(/run:\s*npm run validate-levels\s*$/m);
    expect(ci).toMatch(/^\s*timeout-minutes:\s*30\s*$/m);
    expect(ci).toMatch(/^\s{2}push:/m);
    expect(ci).toMatch(/^\s{2}pull_request:/m);
  });

  it('AC-M10-15: calibrate.yml runs the full check on matching pull requests and on demand, never on a schedule, with a 90-minute timeout', () => {
    expect(exists('.github/workflows/calibrate.yml')).toBe(true);
    const cal = read('.github/workflows/calibrate.yml');
    expect(cal, 'no schedule trigger (decision 5)').not.toMatch(/^\s*schedule\s*:/m);
    expect(cal).toMatch(/^\s*workflow_dispatch\s*:/m);
    const pr = block(cal, /^\s*pull_request\s*:/);
    expect(pr, 'a pull_request trigger').not.toBe('');
    for (const p of ['src/core/materials.ts', 'src/core/vehicles.ts', 'src/physics/**', 'src/levels/**', 'src/validation/**']) expect(pr, `paths: ${p}`).toContain(p);
    expect(cal).not.toMatch(/^\s{2}push\s*:/m);
    expect(cal).toMatch(/npm run (optimize-level -- --all --check|calibrate-check)/);
    expect(cal).toMatch(/^\s*timeout-minutes:\s*90\s*$/m);
    // Each level is held to its stored steps; a time limit, if given, is the 300 s safety stop.
    const limit = /--time-limit\s+(\d+)/.exec(cal);
    if (limit) expect(Number(limit[1])).toBe(300);
    expect(cal).not.toMatch(/--steps\s+\d+/);
  });
});
