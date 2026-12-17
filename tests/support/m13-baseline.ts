// M14d's "nothing else changes" capture (AC-M14-28): what the physics, the validation and the diagnosis give for every bundled level,
// worked out from the code under `root`. It imports `src/` (and tests/support/wrong-attempts.ts) by path under `root`, so it runs on
// M13's code unchanged. Node only. The fixture tests/fixtures/m14d/m13-baseline.json was written once, from a git worktree of commit
// 2eccf52 (the M13-done merge):
//   npx tsx tests/support/m13-baseline.ts --root <worktree> --write
// and the test (tests/acceptance/m14/nothing-else-changes.test.ts) runs captureBaseline(REPO_ROOT) against it.
//
// Per bundled level, for the reference and for the M11 wrong attempt (tests/fixtures/levels-wrong/<id>.json), an Entry:
//   cost, envelope (analyseDesign(..., { loadCase: 'envelope' })), result (the whole SimResult from runUntilDone), vehicles (end
//   states), frames (the frame count and a SHA-256 of every frame's joint and wheel positions, stepping on through the play-on:
//   1 s after a win, 2 s after a loss, AC-M13-12), diagnosis (rule, variant, card and See it, for a loss).
// And validation: validateLevel(raw)'s errors, and validateLevelFully(raw)'s report without its `scenery` checks.
// Plus the report of each of tests/fixtures/validation/*.json, without its `scenery` checks.
// The stored fixture keeps a readable summary and a hash of each field (and of the whole entry), so it stays small; on a mismatch the
// test names the level, the design and the first field whose hash differs.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import type { Design as DesignT } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';
import type * as Simulation from '../../src/physics/dynamic/simulation';
import type * as Frame from '../../src/replay/frame';
import type * as Diagnosis from '../../src/learning/diagnosis';
import type * as Analyse from '../../src/physics/static/analyse';
import type * as Validate from '../../src/validation/validate';
import type * as Schema from '../../src/core/level-schema';
import type * as DesignMod from '../../src/core/design';
import type * as LevelMod from '../../src/core/level';
import type * as Robustness from '../../src/validation/robustness';
import type * as Session from '../../src/ui/test-session';
import type * as Levels from '../../src/levels';
import type * as Wrong from './wrong-attempts';

export const sha256 = (value: unknown): string => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export interface EntrySummary {
  cost: number;
  outcome: string;
  reason: string | null;
  duration: number;
  firstFailure: string | null;
  frames: number;
  diagnosis: string | null;
}
export interface Entry {
  summary: EntrySummary;
  /** SHA-256 of each field's JSON: cost, envelope, result, vehicles, frames, diagnosis. */
  fields: Record<string, string>;
  hash: string;
}
export interface LevelBaseline {
  validation: { errors: string[]; reportHash: string; status: string };
  reference: Entry | null;
  wrong: Entry | null;
}
export interface Baseline {
  levels: Record<string, LevelBaseline>;
  fixtures: Record<string, { status: string; hash: string }>;
}
export interface BaselineFile extends Baseline {
  commit: string;
  command: string;
  captured: string;
}

const load = async <T>(root: string, rel: string): Promise<T> => (await import(pathToFileURL(path.join(root, rel)).href)) as T;

const withoutScenery = <R extends { checks: { name: string }[] }>(report: R): R => ({ ...report, checks: report.checks.filter((c) => c.name !== 'scenery') });

/** Everything AC-M14-28 compares, worked out from the code under `root`. */
export async function captureBaseline(root: string): Promise<Baseline> {
  const sim = await load<typeof Simulation>(root, 'src/physics/dynamic/simulation.ts');
  const frame = await load<typeof Frame>(root, 'src/replay/frame.ts');
  const diag = await load<typeof Diagnosis>(root, 'src/learning/diagnosis/index.ts');
  const analyse = await load<typeof Analyse>(root, 'src/physics/static/analyse.ts');
  const validate = await load<typeof Validate>(root, 'src/validation/validate.ts');
  const schema = await load<typeof Schema>(root, 'src/core/level-schema.ts');
  const designMod = await load<typeof DesignMod>(root, 'src/core/design.ts');
  const levelMod = await load<typeof LevelMod>(root, 'src/core/level.ts');
  const robust = await load<typeof Robustness>(root, 'src/validation/robustness.ts');
  const session = await load<typeof Session>(root, 'src/ui/test-session.ts');
  const levels = await load<typeof Levels>(root, 'src/levels/index.ts');
  const wrong = await load<typeof Wrong>(root, 'tests/support/wrong-attempts.ts');
  void levelMod;

  const idsOf = (level: LevelSpec) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);

  function entryOf(level: LevelSpec, design: DesignT): Entry {
    const cost = Math.round(robust.costOf(level, design));
    const envelope = analyse.analyseDesign(level, design, { loadCase: 'envelope' });
    const s = sim.createSimulation(level, design, { vehicles: sim.levelVehicles(level).map((vehicle) => ({ vehicle })) });
    const result = s.runUntilDone();
    const vehicles = s.vehicles.map((v) => ({ id: v.id, state: v.state }));
    const diagnosis = result.outcome === 'win' ? null : diag.diagnose({ level, design, result, vehicles });

    // A second run, frame by frame, on through the play-on (AC-M13-12), hashing joints and wheels.
    const f = sim.createSimulation(level, design, { vehicles: sim.levelVehicles(level).map((vehicle) => ({ vehicle })) });
    const h = createHash('sha256');
    const add = (fr: Frame.ReplayFrame) => {
      h.update(Buffer.from(fr.joints.buffer, fr.joints.byteOffset, fr.joints.byteLength));
      h.update(JSON.stringify(fr.vehicles.map((v) => v.wheels)));
    };
    add(frame.frameOf(f));
    let count = 1;
    let stopAt = Infinity;
    for (let guard = 0; guard < 60 * 120 && f.frameIndex < stopAt; guard++) {
      f.step();
      add(frame.frameOf(f));
      count++;
      if (f.outcome && stopAt === Infinity) stopAt = Math.round(f.result().duration * 60) + session.playOnSeconds(f.outcome.outcome) * 60;
    }
    const frames = { count, hash: h.digest('hex'), stoppedAt: f.frameIndex };

    const fields = { cost, envelope, result, vehicles, frames, diagnosis };
    const fieldHashes = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, sha256(v)]));
    return {
      summary: {
        cost,
        outcome: String(result.outcome),
        reason: result.reason ?? null,
        duration: result.duration,
        firstFailure: result.failure ? `${result.failure.memberId ?? JSON.stringify(result.failure)} at ${result.failure.time ?? '?'}` : null,
        frames: count,
        diagnosis: diagnosis ? `${diagnosis.rule}${diagnosis.variant ? '/' + diagnosis.variant : ''}: ${diagnosis.card.title}` : null,
      },
      fields: fieldHashes,
      hash: sha256(fieldHashes),
    };
  }

  const out: Baseline = { levels: {}, fixtures: {} };
  const raws = levels.BUNDLED_LEVEL_JSON as readonly Record<string, unknown>[];
  for (const raw of raws) {
    const errors = schema.validateLevel(raw);
    const report = withoutScenery(validate.validateLevelFully(raw));
    const level = schema.loadLevel(raw) as LevelSpec;
    const id = String(raw.id);
    const reference = level.reference === undefined ? null : entryOf(level, designMod.parseDesign(JSON.stringify(level.reference), { anchorIds: idsOf(level) }));
    const fx = wrong.wrongAttempt(id);
    out.levels[id] = {
      validation: { errors, reportHash: sha256(report), status: report.status },
      reference,
      wrong: entryOf(level, wrong.wrongDesign(level, fx)),
    };
  }
  const dir = path.join(root, 'tests/fixtures/validation');
  for (const file of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const report = withoutScenery(validate.validateLevelFully(JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))));
    out.fixtures[file.replace(/\.json$/, '')] = { status: report.status, hash: sha256(report) };
  }
  return out;
}

/** The first difference between two baselines, as words ("heavy-river, wrong attempt: result differs"), or null if equal. */
export function firstDifference(want: Baseline, got: Baseline): string | null {
  for (const id of Object.keys(want.levels)) {
    const w = want.levels[id];
    const g = got.levels[id];
    if (!g) return `${id}: no longer captured`;
    if (JSON.stringify(w.validation.errors) !== JSON.stringify(g.validation.errors)) return `${id}: validateLevel's errors differ`;
    if (w.validation.reportHash !== g.validation.reportHash) return `${id}: validateLevelFully's report (without scenery checks) differs`;
    for (const which of ['reference', 'wrong'] as const) {
      const we = w[which];
      const ge = g[which];
      const name = which === 'reference' ? 'reference' : 'M11 wrong attempt';
      if (!we || !ge) {
        if (!!we !== !!ge) return `${id}, ${name}: present in one capture only`;
        continue;
      }
      if (we.hash === ge.hash) continue;
      const field = Object.keys(we.fields).find((k) => we.fields[k] !== ge.fields[k]) ?? '(unknown)';
      return `${id}, ${name}: first differing field "${field}" (baseline: ${JSON.stringify(we.summary)}; now: ${JSON.stringify(ge.summary)})`;
    }
  }
  for (const id of Object.keys(got.levels)) if (!want.levels[id]) return `${id}: a level the baseline doesn't have`;
  for (const name of Object.keys(want.fixtures)) {
    if (!got.fixtures[name]) return `validation fixture ${name}: not captured`;
    if (want.fixtures[name].hash !== got.fixtures[name].hash) return `validation fixture ${name}: the report (without scenery checks) differs`;
  }
  return null;
}

// ---- Command line ----
const isMain = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const { values } = parseArgs({ options: { root: { type: 'string' }, write: { type: 'boolean' }, commit: { type: 'string' } } });
  if (!values.root) {
    console.error('usage: npx tsx tests/support/m13-baseline.ts --root <dir> [--commit <id the root holds>] [--write]');
    process.exit(2);
  }
  const root = path.resolve(values.root);
  const baseline = await captureBaseline(root);
  const file: BaselineFile = {
    // First written from 2eccf52 (M13). Re-recorded 2026-12-17 from the same-physics build (src/core/trig.ts), with the user's agreement.
    commit: values.commit ?? '2eccf52',
    command: `npx tsx tests/support/m13-baseline.ts --root <worktree of ${values.commit ?? '2eccf52'}> --commit ${values.commit ?? '2eccf52'} --write`,
    captured: new Date().toISOString().slice(0, 10),
    ...baseline,
  };
  const text = JSON.stringify(file, null, 2) + '\n';
  if (values.write) {
    const dest = path.join(path.dirname(new URL(import.meta.url).pathname), '../fixtures/m14d/m13-baseline.json');
    fs.writeFileSync(dest, text);
    console.log(`wrote ${dest}`);
  } else console.log(text);
}
