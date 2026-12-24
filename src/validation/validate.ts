// validate-levels' engine (AC-M10-13, 18): every check on one level, as a report. A problem is reported against the
// level with its reason code, never thrown, so one bad level doesn't stop the others being checked. DOM-free.
import { parseDesign, type Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import { loadLevel, migrateLevel, validateLevel } from '../core/level-schema';
import { VEHICLES, isVehicleId } from '../core/vehicles';
import { checkFeasibility, type FeasibilityCheck } from './feasibility';
import { OPTIMISER_VERSION } from './optimiser';
import { floorOf, groundOf, lowestBankY, roadLevel } from '../core/ground';
import { MOODS, moodOf } from '../core/moods';
import { DEFAULT_SEEDS, checkReference, costOf, type RobustnessReport } from './robustness';

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';

export interface LevelCheck {
  name: string;
  status: CheckStatus;
  /** The reason code of a failure or warning; null on a pass. */
  code: string | null;
  /** The line shown after ✓, !, ✗ or ·; a failure starts with its code. */
  message: string;
}

export interface LevelReport {
  /** The file the level came from, when it came from one. */
  file: string | null;
  /** Its position in the run, from 1. */
  index: number | null;
  id: string | null;
  name: string | null;
  status: 'pass' | 'warn' | 'fail';
  checks: LevelCheck[];
}

export interface ValidateOptions {
  /** The level's place in the run, from 1 ("Level 2 (soft-ground): …"). */
  index?: number;
  file?: string | null;
  /** A level of the game's own collections, which needs an engineer's cost (AC-M17-34). */
  shipped?: boolean;
}

/** The budget must be at least this multiple of the best known cost (AC-M10-13). */
export const BUDGET_MARGIN = 1.2;
/** The stored best design's cost may differ from its recorded cost by this much (AC-M10-12). */
export const DRIFT_TOLERANCE = 0.1;

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const check = (name: string, status: CheckStatus, code: string | null, message: string): LevelCheck => ({ name, status, code, message });
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function statusOf(checks: readonly LevelCheck[]): LevelReport['status'] {
  if (checks.some((c) => c.status === 'fail')) return 'fail';
  return checks.some((c) => c.status === 'warn') ? 'warn' : 'pass';
}

/** A report for a file that couldn't even be read as a level (not valid JSON, say). */
export function failedFileReport(file: string | null, code: string, message: string, index: number | null = null): LevelReport {
  return { file, index, id: null, name: null, status: 'fail', checks: [check('schema', 'fail', code, `${code}: ${message}`)] };
}

function describeFeasibility(level: LevelSpec, checks: readonly FeasibilityCheck[]): LevelCheck[] {
  const out: LevelCheck[] = [];
  const parts: string[] = [];
  const suffix = (c: FeasibilityCheck) => (c.variant === 'with-pier' ? ' (with every pier bought)' : c.variant === 'no-pier' ? ' (without a pier)' : '');
  for (const code of ['reach', 'supports', 'cost-lower-bound'] as const) {
    const all = checks.filter((c) => c.code === code);
    const failed = all.filter((c) => !c.passed);
    if (!failed.length) {
      parts.push(code === 'cost-lower-bound' ? `cost lower bound (${money(Math.max(...all.map((c) => c.lowerBound ?? 0)))} ≤ ${money(level.budget)})` : code);
    } else if (failed.length === all.length) {
      for (const c of failed) out.push(check('feasibility', 'fail', code, `${c.message}${suffix(c)}`));
    } else {
      // One variant works, so the level passes this check (AC-M10-05); say which doesn't.
      parts.push(code === 'cost-lower-bound' ? 'cost lower bound' : code);
      for (const c of failed) out.push(check('feasibility', 'info', null, `${c.message}${suffix(c)}: the other variant works, so this passes`));
    }
  }
  const strength = checks.find((c) => c.code === 'strength-heuristic');
  if (strength) {
    if (strength.passed) parts.push(`strength (worst case ${Math.round((strength.worstCase ?? 0) * 100)}%)`);
    else out.push(check('feasibility', 'warn', 'strength-heuristic', strength.message));
  }
  if (!out.some((c) => c.status === 'fail')) out.unshift(check('feasibility', 'pass', null, `feasibility: ${parts.join(', ')}`));
  return out;
}

/** The text a drift or robustness message has after its reason code. */
const afterCode = (message: string) => message.replace(/^[a-z-]+: /, '');

/** Every check on one level (AC-M10-13). `raw` is the level's JSON, as parsed. */
const plain = (n: number): string => String(Math.round(n * 1e6) / 1e6);

/** The scenery note (AC-M14-19) and, for a floor drawn lower than the banks end, its warning (AC-M14-20). */
function sceneryChecks(level: LevelSpec): LevelCheck[] {
  const m = moodOf(level);
  const mood = MOODS[m.id];
  const floor = floorOf(level, mood);
  const road = roadLevel(level);
  const water = floor.riverbed
    ? `a riverbed with up to ${plain(Math.round(floor.depth * 100) / 100)} m of water`
    : mood.floor.depth > 0 && mood.floor.water
      ? `${plain(mood.floor.depth)} m of water`
      : 'no water';
  const banks = groundOf(level).map((g, i) => {
    const what = g.ground === 'high-rock' ? 'high rock' : g.ground;
    const anchors = g.soilAnchors.length ? ` (anchor${g.soilAnchors.length > 1 ? 's' : ''} ${g.soilAnchors.join(', ')})` : '';
    return `bank ${i + 1}: ${what}${anchors}`;
  });
  const message = [`scenery: mood ${m.id}${m.source === 'default' ? ' (default)' : ''}`, `floor ${plain(road - floor.y)} m below the road (${mood.floor.kind}, ${water})`, ...banks].join('; ');
  const out = [check('scenery', 'info', null, message)];
  const low = lowestBankY(level);
  if (floor.lowered && low !== null) {
    out.push(check('scenery', 'warn', 'floor-lowered', `floor-lowered: the floor is drawn ${plain(road - floor.y)} m below the road, not at the banks' bottom (${plain(road - low)} m), so the water stays below where you can build`));
  }
  return out;
}

export function validateLevelFully(raw: unknown, opts: ValidateOptions = {}): LevelReport {
  const file = opts.file ?? null;
  const index = opts.index ?? null;
  const id = isObj(raw) && typeof raw.id === 'string' ? raw.id : null;
  const rawName = isObj(raw) && typeof raw.name === 'string' ? raw.name : id;
  const checks: LevelCheck[] = [];
  const done = (name: string | null = rawName): LevelReport => ({ file, index, id, name, status: statusOf(checks), checks });

  // ---- The schema, which includes M8's hints and reference rules, M9's why and M10's calibration ----
  let errors: string[];
  try {
    errors = validateLevel(migrateLevel(raw));
  } catch (e) {
    errors = [`level: ${(e as Error).message}`];
  }
  const needsAboutPicture = (): boolean => {
    const c = isObj(raw) && raw.pack === 'world' && isObj(raw.card) ? raw.card : null;
    return c !== null && (!c.about || !c.picture);
  };
  const worldMessage = 'card: every level in the Bridges of the world pack needs about and picture';
  if (errors.length) {
    if (needsAboutPicture()) checks.push(check('card', 'fail', 'card', worldMessage));
    const group = (re: RegExp) => errors.filter((e) => re.test(e));
    const hints = group(/^hints[.[:]/);
    const why = group(/^why[.[:]/);
    const cal = group(/^calibration[.[:]/);
    const rest = errors.filter((e) => !hints.includes(e) && !why.includes(e) && !cal.includes(e));
    if (rest.length) checks.push(check('schema', 'fail', 'schema', `schema: ${rest.join('; ')}`));
    else checks.push(check('schema', 'pass', null, 'schema'));
    if (hints.length) checks.push(check('hints', 'fail', 'hints', `hints: ${hints.map((e) => e.replace(/^hints[.[\]\w]*: /, '')).join('; ')}`));
    if (why.length) checks.push(check('why', 'fail', 'why', `why: ${why.map((e) => e.replace(/^why: /, '')).join('; ')}`));
    if (cal.length) checks.push(check('calibration', 'fail', 'calibration-invalid', `calibration-invalid: ${cal.join('; ')}`));
    return done();
  }
  checks.push(check('schema', 'pass', null, 'schema'));
  // Every level of the world pack shows a real bridge on a card (M18b1, AC-M18-16); the main pack has none.
  if (isObj(raw) && raw.pack === 'world') {
    if (raw.card === undefined) checks.push(check('card', 'fail', 'card', 'card: every level in the Bridges of the world pack needs a card'));
    else if (needsAboutPicture()) checks.push(check('card', 'fail', 'card', worldMessage));
    else checks.push(check('card', 'pass', null, 'card'));
  }

  const level = loadLevel(raw) as LevelSpec;
  checks.push(...sceneryChecks(level));
  const fail = (name: string, code: string, message: string) => checks.push(check(name, 'fail', code, `${code}: ${message}`));
  // The engineer's cost (M17a). A right one adds no line, so that a good level's report stays as it was (AC-M14-28). Checked here and
  // not in the schema: a level with a wrong figure can still be played.
  const cost = (raw as Record<string, unknown>).engineerCost;
  if (cost === undefined) {
    if (opts.shipped) fail('engineer', 'engineer-cost', "the level has no engineer's cost: add engineerCost, a whole number below stars.three");
  } else if (!(Number.isInteger(cost) && (cost as number) > 0 && (cost as number) < level.stars!.three)) {
    fail('engineer', 'engineer-cost', `engineerCost must be a whole number above 0 and below stars.three (got ${JSON.stringify(cost)})`);
  }
  const designOf = (json: unknown): Design => parseDesign(JSON.stringify(json), { anchorIds: [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id) });

  // ---- Feasibility (step 1) ----
  try {
    checks.push(...describeFeasibility(level, checkFeasibility(level).checks));
  } catch (e) {
    fail('feasibility', 'schema', `couldn't check feasibility: ${(e as Error).message}`);
  }

  // ---- The reference and its margin (step 2) ----
  const verified: number[] = [];
  let referenceCost: number | null = null;
  const vehicles = (level.vehicles?.length ? level.vehicles : ['car']).map((v) => (isVehicleId(v) ? VEHICLES[v].name.toLowerCase() : v));
  const checkDesign = (json: unknown): { cost: number; report: RobustnessReport } | { error: string } => {
    try {
      const design = designOf(json);
      return { cost: costOf(level, design), report: checkReference(level, design, { seeds: DEFAULT_SEEDS }) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };
  if (level.reference === undefined) {
    fail('reference', 'reference-missing', 'the level has no reference design');
  } else {
    const r = checkDesign(level.reference);
    if ('error' in r) fail('reference', 'reference-fails', `the reference crashed the simulation (${r.error})`);
    else if (!r.report.passes) fail('reference', 'reference-fails', afterCode(r.report.message ?? 'the reference does not pass'));
    else {
      referenceCost = r.cost;
      checks.push(check('reference', 'pass', null, `reference passes: ${[...new Set(vehicles)].join(', ')}, ${money(r.cost)}`));
      if (r.report.robust) {
        verified.push(r.cost);
        checks.push(check('margin', 'pass', null, `margin: vehicles 10% heavier; ${DEFAULT_SEEDS.length} nudged trials (seeds ${DEFAULT_SEEDS[0]}–${DEFAULT_SEEDS[DEFAULT_SEEDS.length - 1]})`));
      } else for (const f of r.report.failures) checks.push(check('margin', 'fail', 'not-robust', f.message));
    }
  }

  // ---- The stored calibration: the quick drift check (AC-M10-12) ----
  const label = `Level ${index ?? '?'} (${level.id})`;
  const recalibrate = `Recalibrate with \`npm run optimize-level -- ${level.id} --write\``;
  const cal = level.calibration;
  if (cal) {
    const r = checkDesign(cal.design);
    if ('error' in r) fail('calibration', 'calibration-drift', `the stored best design crashed the simulation (${r.error}). ${recalibrate}`);
    else if (!r.report.passes || !r.report.robust) {
      const failure = r.report.failures[0];
      const why = (!r.report.passes ? r.report.banner : failure?.banner) ?? afterCode(!r.report.passes ? (r.report.message ?? '') : failure.message);
      fail('calibration', 'calibration-drift', `${label}: the stored best design no longer passes: ${why.replace(/\.$/, '')}. ${recalibrate}`);
    } else {
      verified.push(r.cost);
      const change = cal.bestCost > 0 ? (r.cost - cal.bestCost) / cal.bestCost : r.cost === 0 ? 0 : Infinity;
      if (Math.abs(change) > DRIFT_TOLERANCE + 1e-9) {
        const pct = Math.round(Math.abs(change) * 100);
        fail('calibration', 'calibration-drift', `${label}: the stored best design now costs ${money(r.cost)}, ${pct}% ${change > 0 ? 'more' : 'less'} than its recorded ${money(cal.bestCost)}. ${recalibrate}`);
      } else checks.push(check('calibration', 'pass', null, `calibration: the stored best design still passes, at ${money(r.cost)} (recorded ${money(cal.bestCost)})`));
    }
    if (cal.optimiser < OPTIMISER_VERSION) {
      checks.push(check('calibration', 'warn', 'calibration-drift', `calibration-drift: stored by optimiser version ${cal.optimiser}, the current one is ${OPTIMISER_VERSION}; ${recalibrate.charAt(0).toLowerCase()}${recalibrate.slice(1)} when convenient`));
    }
  }

  // ---- The budget and the stars, against the best known cost ----
  const best = verified.length ? Math.min(...verified) : null;
  if (best !== null) {
    const need = best * BUDGET_MARGIN;
    if (level.budget + 1e-9 < need) fail('budget', 'budget-margin', `the budget ${money(level.budget)} is under ${BUDGET_MARGIN} × the best known cost ${money(best)} (${money(Math.ceil(need))})`);
    else checks.push(check('budget', 'pass', null, `budget ${money(level.budget)} ≥ ${BUDGET_MARGIN} × best known ${money(best)} (${money(Math.ceil(need))})`));
    const three = level.stars?.three ?? 0;
    if (three < best) fail('stars', 'three-star-unreachable', `★★★ is ${money(three)}, under the best known cost ${money(best)}`);
    else checks.push(check('stars', 'pass', null, `★★★ reachable: best known ${money(best)} ≤ ${money(three)}`));
  } else if (referenceCost !== null) {
    checks.push(check('budget', 'info', null, 'budget and ★★★: not checked, because no verified design to compare with'));
  }

  // ---- Hints and "Why this works" ----
  // Without a reference, a missing hints or why is only a knock-on of that (hints 3 and 4 and the explanation are about
  // the reference), and reference-missing above already says so.
  if (level.reference !== undefined) {
    const missing: string[] = [];
    if (!level.hints) {
      fail('hints', 'hints', 'the level has no hints: add hints.text with two texts (hints 3 and 4 come from the reference)');
      missing.push('hints');
    }
    if (!level.why) {
      fail('why', 'why', 'the level has no "Why this works" text: add why');
      missing.push('why');
    }
    if (!missing.length) checks.push(check('hints', 'pass', null, 'hints and "Why this works"'));
  }

  checks.push(cal ? check('calibration', 'info', null, `calibrated: best checked design ${money(cal.bestCost)}, difficulty ${level.difficulty ?? '–'}`) : check('calibration', 'info', null, 'not calibrated yet'));
  return done(level.name);
}
