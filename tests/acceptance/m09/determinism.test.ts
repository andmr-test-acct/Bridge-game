// M9 acceptance: explanations need no network (AC-M9-12), the same failure always gets the same card (AC-M9-19), and
// it's quick (AC-M9-23).
//
// Contract (docs/acceptance/M09-explanations.md, Conventions):
//   src/learning/diagnosis (index.ts): diagnose(input: DiagnosisInput): Diagnosis — no randomness, no clock, no
//   network, and it never changes its input.
//   src/learning/why.ts: whyFacts(level: LevelSpec): WhyFacts | null.
//   src/learning/compare.ts: compareFigures(level, design, loadCase: 'self-weight' | 'vehicle' | 'envelope', frontX: number | null): CompareFigures.
//   M7: TestSession(level, design).replaySource.make() builds the test's simulation again (Replay fix revision, 2026-12-23: the replay
//   itself no longer re-runs the test, so this steps a fresh one); the re-run's SimResult equals
//   the live one (AC-M7-02), leftRoad included.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { diagnose } from '../../../src/learning/diagnosis';
import { whyFacts } from '../../../src/learning/why';
import { LEVELS } from '../../../src/levels';
import { TestSession } from '../../../src/ui/test-session';
import { anchorIdsOf, diagnosisFixture, DIAGNOSIS_FIXTURES, playOut, standingWarrenLevel } from '../../support/diagnosis';
import { median } from '../../support/trusses';
import { starterLevelsOf } from '../../support/level-ids';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const inputOf = (name: (typeof DIAGNOSIS_FIXTURES)[number]) => {
  const fx = diagnosisFixture(name);
  const played = playOut(fx.level, fx.design);
  return { level: fx.level, design: fx.design, result: played.result, vehicles: played.vehicles };
};
/** A starter level's reference design, parsed. */
const referenceOf = (level: (typeof LEVELS)[number]) => parseDesign(JSON.stringify(level.reference), { anchorIds: anchorIdsOf(level) });
/** The three starter levels, by ID (M11 decision 1). */
const STARTERS = starterLevelsOf(LEVELS);

// ---- AC-M9-19 ----

describe('AC-M9-19: the same failure always gets the same card', () => {
  for (const name of DIAGNOSIS_FIXTURES) {
    it(`AC-M9-19: ${name}: diagnose twice gives deep-equal results, byte for byte; it uses no randomness or clock, and doesn't change its input`, () => {
      const input = inputOf(name);
      const before = structuredClone(input);
      const random = vi.spyOn(Math, 'random');
      const now = vi.spyOn(Date, 'now');
      const perf = vi.spyOn(performance, 'now');
      const first = diagnose(input);
      const second = diagnose(input);
      expect(random, 'no randomness').not.toHaveBeenCalled();
      expect(now, 'no clock').not.toHaveBeenCalled();
      expect(perf, 'no clock').not.toHaveBeenCalled();
      expect(second).toEqual(first);
      expect(JSON.stringify(second)).toBe(JSON.stringify(first));
      expect(input, 'level, design and result are deep-equal before and after').toEqual(before);
    });
  }

  for (const name of ['long-wood-strut', 'soil-heavy', 'deck-gap', 'tilt', 'steep-road'] as const) {
    it(`AC-M9-19: ${name}: the diagnosis of a fresh re-run of the test equals the live run's`, () => {
      const fx = diagnosisFixture(name);
      const session = new TestSession(fx.level, fx.design);
      for (let i = 0; i < 2000 && !session.ended; i++) session.advance(0.25);
      expect(session.ended, 'fixture check: the run ends').toBe(true);
      const live = session.sim.result();
      // Replay fix revision: was a ReplayPlayer sought to the last frame.
      const again = session.replaySource.make();
      while (again.frameIndex < session.sim.frameIndex) again.step();
      const replayed = again.result();
      expect(replayed, 'fixture check: the re-run’s SimResult equals the live one (AC-M7-02), leftRoad included').toEqual(live);
      const states = (sim: { vehicles: { id: string; state: string }[] }) => sim.vehicles.map((v) => ({ id: v.id, state: v.state }));
      const a = diagnose({ level: fx.level, design: fx.design, result: live, vehicles: states(session.sim) });
      const b = diagnose({ level: fx.level, design: fx.design, result: replayed, vehicles: states(again) });
      expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    });
  }
});

// ---- AC-M9-12 ----

describe('AC-M9-12: explanations need no network connection', () => {
  it('AC-M9-12: no fetch or XMLHttpRequest calls during diagnosis, "Why this works" or the compare view', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', (...args: unknown[]) => {
      calls.push(`fetch ${String(args[0])}`);
      throw new Error('no network');
    });
    vi.stubGlobal(
      'XMLHttpRequest',
      class {
        open(...args: unknown[]) {
          calls.push(`xhr ${String(args[1])}`);
        }
        send() {
          calls.push('xhr send');
        }
      },
    );
    vi.resetModules();
    const diagnosis = await import('../../../src/learning/diagnosis');
    const why = await import('../../../src/learning/why');
    const cmp = await import('../../../src/learning/compare');
    for (const name of DIAGNOSIS_FIXTURES) diagnosis.diagnose(inputOf(name));
    for (const level of STARTERS) {
      why.whyFacts(level);
      const own = referenceOf(level);
      for (const loadCase of ['self-weight', 'vehicle', 'envelope'] as const) cmp.compareFigures(level, own, loadCase, loadCase === 'vehicle' ? 4 : null);
    }
    expect(calls).toEqual([]);
  });
});

// ---- AC-M9-23 ----

/** Median time (ms) of 5 runs. */
function medianMs(fn: () => void): number {
  const times: number[] = [];
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    fn();
    times.push(performance.now() - t0);
  }
  return median(times);
}

describe('AC-M9-23: it’s quick', () => {
  it('AC-M9-23: diagnose takes under 250 ms (median of 5) for each starter level’s reference run and each rule’s fixture', () => {
    for (const level of STARTERS) {
      const design = referenceOf(level);
      const played = playOut(level, design);
      const input = { level, design, result: played.result, vehicles: played.vehicles };
      const ms = medianMs(() => diagnose(input));
      expect(ms, `${level.id}: ${ms.toFixed(1)} ms`).toBeLessThan(250);
    }
    for (const name of DIAGNOSIS_FIXTURES) {
      const input = inputOf(name);
      const ms = medianMs(() => diagnose(input));
      expect(ms, `${name}: ${ms.toFixed(1)} ms`).toBeLessThan(250);
    }
  });

  it('AC-M9-23: whyFacts takes under 250 ms (median of 5) for each starter level', () => {
    for (const level of STARTERS) {
      const ms = medianMs(() => whyFacts(level));
      expect(ms, `${level.id}: ${ms.toFixed(1)} ms`).toBeLessThan(250);
    }
  });

  it('AC-M9-23: for the 200-member standingWarren() (AC-M7-14), diagnose and whyFacts each take under 1 s', () => {
    const { level, design } = standingWarrenLevel();
    expect(design.members.length, 'fixture check: about 200 members').toBeGreaterThanOrEqual(199);
    const played = playOut(level, design);
    const input = { level, design, result: played.result, vehicles: played.vehicles };
    const d = medianMs(() => diagnose(input));
    expect(d, `diagnose: ${d.toFixed(1)} ms`).toBeLessThan(1000);
    const w = medianMs(() => whyFacts(level));
    expect(w, `whyFacts: ${w.toFixed(1)} ms`).toBeLessThan(1000);
  });
});
