// Helpers for M10 tests (the level validation pipeline): the validation fixtures (tests/fixtures/validation/*.json),
// running the command-line tools, temporary level folders, and independent versions of what the pipeline must do
// (mulberry32, the nudged and heavier trials, a design's cost and banner), worked out here from the M10 criteria's
// definitions. Imports only modules that exist before M10.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { designCost, parseDesign, type Design } from '../../src/core/design';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../../src/core/level';
import { loadLevel } from '../../src/core/level-schema';
import { VEHICLES, isVehicleId, type Vehicle } from '../../src/core/vehicles';
import { failureBanner } from '../../src/scoring/banner';
import { createSimulation, levelVehicles, type SimResult } from '../../src/physics/dynamic/simulation';
import { REPO_ROOT } from './repo';

export type Raw = Record<string, unknown>;

export const VALIDATION_FIXTURES = ['imp-reach', 'imp-supports', 'imp-budget', 'imp-strength', 'fragile', 'fragile-nudged', 'fx-easy', 'fx-medium', 'ref-fails'] as const;
export type ValidationFixture = (typeof VALIDATION_FIXTURES)[number];

export const fixturePath = (name: ValidationFixture) => path.join(REPO_ROOT, 'tests/fixtures/validation', `${name}.json`);
/** A fixture's raw JSON (a fresh copy each time). */
export const rawFixture = (name: ValidationFixture): Raw => JSON.parse(fs.readFileSync(fixturePath(name), 'utf8'));
/** A bundled starter level's raw JSON, read at test time. */
export const starterRaw = (n: 1 | 2 | 3): Raw => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `src/levels/l0${n}.json`), 'utf8'));

export const anchorIdsOf = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
export const designOf = (level: LevelSpec, json: unknown): Design => parseDesign(JSON.stringify(json), { anchorIds: anchorIdsOf(level) });

/** A level and its reference, loaded through the schema. */
export function loaded(raw: Raw): { level: LevelSpec; reference: Design | null } {
  const level = loadLevel(raw) as LevelSpec;
  return { level, reference: level.reference ? designOf(level, level.reference) : null };
}

/** Cost of a design: members plus bought piers. */
export const costOf = (level: LevelSpec, d: Design) => designCost(d, anchorsWithPiers(level, d.piers)) + pierCost(level, d.piers);

/** "$1,821". */
export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

// ---- Running a design, as the criteria define it ----

export interface Run {
  result: SimResult;
  vehicles: { id: string; state: string }[];
  banner: string | null;
}

export function runDesign(level: LevelSpec, design: Design, vehicles?: Vehicle[]): Run {
  const sim = createSimulation(level, design, { vehicles: (vehicles ?? levelVehicles(level)).map((vehicle) => ({ vehicle })) });
  const result = sim.runUntilDone();
  const vs = sim.vehicles.map((v) => ({ id: v.id, state: v.state }));
  const name = (id: string) => (isVehicleId(id) ? VEHICLES[id].name.toLowerCase() : id);
  return { result, vehicles: vs, banner: failureBanner(result, sim.vehicles, name) };
}

/** "Survives": the vehicles crossed. "Passes": they crossed and the cost is within the budget. */
export const survives = (r: Run) => r.result.outcome === 'win';
export const passes = (level: LevelSpec, d: Design) => survives(runDesign(level, d)) && costOf(level, d) <= level.budget;

/** Every vehicle's mass × factor, with the axle shares unchanged (AC-M10-07). */
export const heavier = (level: LevelSpec, factor = 1.1): Vehicle[] => levelVehicles(level).map((v) => ({ ...v, mass: v.mass * factor }));

/** mulberry32, as published (the reference implementation), for checking the build's. */
export function mulberry32Reference(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Nudged trial k: each free joint, in the design's order, gets an x then a y offset, uniform in ±0.02 × grid. */
export function nudgedReference(design: Design, seed: number, gridSpacing: number): Design {
  const r = mulberry32Reference(seed);
  const span = 0.02 * gridSpacing;
  return {
    ...structuredClone(design),
    joints: design.joints.map((j) => {
      const dx = (2 * r() - 1) * span;
      const dy = (2 * r() - 1) * span;
      return { ...j, x: j.x + dx, y: j.y + dy };
    }),
  };
}

/** Which margin trials a design fails, worked out here: 'heavier' and 'nudged k'. */
export function failingTrials(level: LevelSpec, design: Design): string[] {
  const out: string[] = [];
  if (!survives(runDesign(level, design, heavier(level)))) out.push('heavier');
  for (let k = 1; k <= 5; k++) if (!survives(runDesign(level, nudgedReference(design, k, level.gridSpacing)))) out.push(`nudged ${k}`);
  return out;
}

// ---- Command-line tools ----

export interface CliResult {
  status: number | null;
  stdout: string;
  stderr: string;
  ms: number;
}

/** Run an npm script quietly (`npm run --silent <script> -- …args`) from the repo root. */
export function npmScript(script: string, args: string[], timeoutMs = 120_000): CliResult {
  const t0 = Date.now();
  const r = spawnSync('npm', ['run', '--silent', script, '--', ...args], { cwd: REPO_ROOT, encoding: 'utf8', timeout: timeoutMs, env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', ms: Date.now() - t0 };
}

/** A new, empty temporary folder. */
export const tempDir = (prefix = 'm10-') => fs.mkdtempSync(path.join(os.tmpdir(), prefix));

/** Write level files into a folder: name → JSON (an object) or raw text. */
export function writeLevels(dir: string, files: Record<string, Raw | string>): string {
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`);
  return dir;
}

/** JSON written as JSON.stringify(_, null, 2): the text of each top-level key's block, in order. */
export function topLevelBlocks(text: string): { key: string; text: string }[] {
  const lines = text.split('\n');
  const blocks: { key: string; text: string }[] = [];
  for (const line of lines) {
    const m = /^ {2}"([^"]+)":/.exec(line);
    if (m) blocks.push({ key: m[1], text: line });
    else if (blocks.length && line !== '}' && line !== '') blocks[blocks.length - 1].text += `\n${line}`;
  }
  // Normalise the trailing comma, which depends on what follows.
  return blocks.map((b) => ({ key: b.key, text: b.text.replace(/,$/, '') }));
}
