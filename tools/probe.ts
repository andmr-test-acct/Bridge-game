// npm run probe -- <level-id> [--dir <folder> | --level-file <file>] [--design <file> | --wrong <id|file>]
//   [--heavier <factor>] [--margin] [--top n] [--json]
//
// A quick look at what the real physics does, before anyone writes a number into a criterion (docs/LESSONS.md, lesson 1).
// It loads a level, takes a design (the level's reference by default, a design file, or an M11 wrong-attempt fixture),
// and prints: the cost against the budget; a warning listing all over-length members; the static worst case
// (stable or not, slack cables, what governs and the
// most-used members); the simulation's outcome (reason, time, first failure, deflection, any vehicle off the road);
// on a failure, the diagnosis card (M9); and with --margin, the reference margin check (10% heavier, nudged runs).
// With --json, overLength is always present and contains unrounded lengths. --top only limits the static list.
// Read-only: it never writes a file. Exit codes: 0 done (whatever the outcome), 2 a usage error, 1 anything else.
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { parseDesign, type Design } from '../src/core/design';
import type { LevelSpec } from '../src/core/level';
import { loadLevel } from '../src/core/level-schema';
import { createSimulation, levelVehicles } from '../src/physics/dynamic/simulation';
import { analyseDesign } from '../src/physics/static/analyse';
import { diagnose } from '../src/learning/diagnosis';
import { checkReference, costOf, heavierVehicles } from '../src/validation/robustness';
import { wrongAttempt, wrongDesign, type WrongAttempt } from '../tests/support/wrong-attempts';
import { UsageError, loadEntries } from './lib/levels';
import { overLengthMembers } from './lib/over-length';

const USAGE =
  'Usage: npm run probe -- <level-id> [--dir <folder> | --level-file <file>] [--design <file> | --wrong <id|file>] [--heavier <factor>] [--margin] [--top n] [--json]';
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const pct = (u: number) => `${Math.round(u * 100)}%`;
const r2 = (n: number) => Math.round(n * 100) / 100;

function readJson(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new UsageError(`can't read ${file}: ${(e as Error).message}`);
  }
}

function main(): number {
  const { values, positionals } = parseArgs({
    options: {
      dir: { type: 'string' },
      'level-file': { type: 'string' },
      design: { type: 'string' },
      wrong: { type: 'string' },
      heavier: { type: 'string' },
      margin: { type: 'boolean', default: false },
      top: { type: 'string', default: '5' },
      json: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: true,
  });
  if (values.design && values.wrong) throw new UsageError('give --design or --wrong, not both');
  const top = Number(values.top);
  if (!Number.isInteger(top) || top < 0) throw new UsageError(`--top must be a whole number (got "${values.top}")`);
  const factor = values.heavier === undefined ? null : Number(values.heavier);
  if (factor !== null && !(factor > 0)) throw new UsageError(`--heavier must be a number > 0, e.g. 1.1 (got "${values.heavier}")`);

  // ---- The level ----
  let raw: unknown;
  if (values['level-file']) {
    if (positionals.length) throw new UsageError('give a level id or --level-file, not both');
    raw = readJson(values['level-file']);
  } else {
    if (positionals.length !== 1) throw new UsageError('give one level id');
    const [entry] = loadEntries({ dir: values.dir, level: positionals[0] });
    if (entry.problem) throw new UsageError(entry.problem);
    raw = entry.raw;
  }
  const level: LevelSpec = loadLevel(raw);
  const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);

  // ---- The design ----
  let design: Design;
  let source: string;
  if (values.design) {
    design = parseDesign(JSON.stringify(readJson(values.design)), { anchorIds });
    source = values.design;
  } else if (values.wrong) {
    const fx: WrongAttempt = values.wrong.endsWith('.json') ? (readJson(values.wrong) as WrongAttempt) : wrongAttempt(values.wrong);
    design = wrongDesign(level, fx);
    source = `wrong attempt (${fx.description}; expected rule ${fx.rule}${fx.variant ? `/${fx.variant}` : ''})`;
  } else {
    if (level.reference === undefined) throw new UsageError(`${level.id} has no reference; give --design`);
    design = parseDesign(JSON.stringify(level.reference), { anchorIds });
    source = 'reference';
  }

  const t0 = performance.now();
  const cost = costOf(level, design);
  const overLength = overLengthMembers(level, design);

  // ---- Static worst case (what Force Analysis shows) ----
  const env = analyseDesign(level, design, { loadCase: 'envelope' });
  const members = Object.entries(env.members)
    .map(([id, m]) => ({ id, material: design.members.find((x) => x.id === id)?.material ?? '?', force: r2(m.force), state: m.state, utilisation: r2(m.utilisation) }))
    .sort((a, b) => b.utilisation - a.utilisation);

  // ---- Simulation ----
  const vehicles = factor === null ? levelVehicles(level) : heavierVehicles(level, factor);
  const sim = createSimulation(level, design, { vehicles: vehicles.map((vehicle) => ({ vehicle })) });
  const result = sim.runUntilDone();
  const vehicleStates = sim.vehicles.map((v) => ({ id: v.id, state: v.state }));
  const diagnosis = result.outcome === 'win' ? null : diagnose({ level, design, result, vehicles: vehicleStates });
  const margin = values.margin ? checkReference(level, design) : null;
  const seconds = r2((performance.now() - t0) / 1000);

  const out = {
    level: level.id,
    design: source,
    cost: Math.round(cost),
    budget: level.budget,
    overLength,
    static: {
      stable: env.stable,
      freeJoints: env.freeJoints,
      slack: env.slack,
      governing: env.critical && { ...env.critical, utilisation: r2(env.critical.utilisation) },
      worstCaseVehicleS: env.vehicleS === null ? null : r2(env.vehicleS),
      members: members.slice(0, top),
    },
    simulation: {
      vehicles: factor === null ? 'as the level' : `${factor}× heavier`,
      outcome: result.outcome,
      reason: result.reason,
      duration: r2(result.duration),
      maxDeflection: r2(result.maxDeflection),
      failure: result.failure && { ...result.failure, force: r2(result.failure.force), capacity: r2(result.failure.capacity), utilisation: r2(result.failure.utilisation), neighbourForces: undefined },
      broken: result.broken,
      leftRoad: result.leftRoad ?? null,
      vehicleStates,
    },
    diagnosis: diagnosis && { rule: diagnosis.rule, variant: diagnosis.variant, title: diagnosis.card.title },
    margin: margin && { passes: margin.passes, robust: margin.robust, message: margin.message, failures: margin.failures.map((f) => f.message) },
    seconds,
  };

  if (values.json) {
    console.log(JSON.stringify(out, null, 2));
    return 0;
  }
  const s = out.static;
  const m = out.simulation;
  const lines = [
    `Level ${out.level}, design: ${out.design}`,
    `Cost ${money(out.cost)} of budget ${money(out.budget)} (${pct(out.cost / out.budget)})`,
    ...(overLength.length ? [
      "Warning: A player can't build this design. These members are too long:",
      ...overLength.map(({ id, material, length, maxLength }) =>
        `  ${id} (${material}): ${length.toFixed(3)} m (limit ${maxLength.toFixed(3)} m)`),
    ] : []),
    '',
    `Static worst case: ${s.stable ? 'stable' : 'NOT stable (mechanism)'}${s.freeJoints.length ? `; free joints ${s.freeJoints.join(', ')}` : ''}${s.slack.length ? `; slack ${s.slack.join(', ')}` : ''}`,
    s.governing ? `  governs: ${s.governing.kind} ${s.governing.id} at ${pct(s.governing.utilisation)}, vehicle at s = ${s.worstCaseVehicleS === null ? '?' : r2(s.worstCaseVehicleS)}` : '  governs: (none)',
    ...s.members.map((x) => `  ${x.id.padEnd(6)} ${String(x.material).padEnd(6)} ${x.state.padEnd(11)} ${String(x.force).padStart(8)} kN  ${pct(x.utilisation)}`),
    '',
    `Simulation (vehicles ${m.vehicles}): ${m.outcome ?? 'no outcome'}${m.reason ? ` (${m.reason})` : ''} after ${m.duration} s; max deflection ${m.maxDeflection} m`,
    m.failure
      ? `  first failure: ${m.failure.memberId ?? m.failure.anchorId} (${m.failure.material ?? 'anchor'}) ${m.failure.mode} at ${pct(m.failure.utilisation)}, ${m.failure.force} of ${m.failure.capacity} kN, t = ${r2(m.failure.time)} s, ${m.failure.loadCase}`
      : '  no member or anchor failed',
    m.broken.length > 1 ? `  broke in order: ${m.broken.map((b) => `${b.member ?? b.anchor} ${b.mode} @${r2(b.time)}s`).join(', ')}` : '',
    m.leftRoad ? `  left the road: ${m.leftRoad.vehicleId} at x = ${r2(m.leftRoad.frontX)} m, t = ${r2(m.leftRoad.time)} s` : '',
    `  vehicles: ${m.vehicleStates.map((v) => `${v.id} ${v.state}`).join(', ')}`,
    out.diagnosis ? `\nDiagnosis: ${out.diagnosis.rule}${out.diagnosis.variant ? `/${out.diagnosis.variant}` : ''}: "${out.diagnosis.title}"` : '',
    out.margin
      ? `\nMargin: ${out.margin.passes ? 'passes' : `fails: ${out.margin.message}`}${out.margin.passes ? (out.margin.robust ? ', robust' : `, not robust:\n  ${out.margin.failures.join('\n  ')}`) : ''}`
      : '',
    `\n(${out.seconds} s)`,
  ];
  console.log(lines.filter((l) => l !== '').join('\n'));
  return 0;
}

try {
  process.exitCode = main();
} catch (e) {
  const usage = e instanceof UsageError || (e as { code?: string }).code?.startsWith('ERR_PARSE_ARGS');
  console.error(`probe: ${(e as Error).message}`);
  if (usage) console.error(USAGE);
  process.exitCode = usage ? 2 : 1;
}
