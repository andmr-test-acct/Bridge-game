// M13 acceptance: a shorter wait for the result (AC-M13-12, logic part), and nothing else changes (AC-M13-23).
//
// Contract (docs/acceptance/M13-usability.md, Conventions "Play-on"): src/ui/test-session.ts's PLAY_ON_SECONDS becomes
// playOnSeconds(outcome): 1 after a win (an over-budget pass included: its outcome is a win), 2 after a loss. The run
// stops (TestSession.ended) that long after the result, so the replay covers frames 0 to resultFrame + 60 after a win
// (frameCount === resultFrame + 61) and to resultFrame + 120 after a loss (frameCount === resultFrame + 121).
// AC-M7-14's longest run becomes 3,720 frames (a 60 s timeout plus 2 s). The simulation and SimResult don't change:
// frames 0 to resultFrame are bit-for-bit what createSimulation gives on its own (AC-M7-02).
// AC-M13-23: nothing new is saved in localStorage, and saved designs and progress load as before.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { LEVELS } from '../../../src/levels';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { ReplayPlayer } from '../../../src/replay/player';
import { Progress, PROGRESS_KEY, type StorageLike } from '../../../src/storage/progress';
import * as testSession from '../../../src/ui/test-session';
import { TestSession } from '../../../src/ui/test-session';
import { byId } from '../../support/level-ids';
import { REPO_ROOT } from '../../support/repo';

const MAX_FRAMES = 5000;
// playOnSeconds is new in M13; read it through the module so this file type-checks before it exists.
const playOnSeconds = (outcome: 'win' | 'lose'): number => (testSession as unknown as { playOnSeconds: (o: 'win' | 'lose') => number }).playOnSeconds(outcome);
const anchorIdsOf = (l: LevelSpec) => [...l.anchors, ...(l.pierSlots ?? [])].map((a) => a.id);
const referenceOf = (l: LevelSpec): Design => parseDesign(JSON.stringify(l.reference), { anchorIds: anchorIdsOf(l) });
const first = () => byId(LEVELS, 'first-crossing');
/** First crossing's reference with its top chord gone: the car still drives on, but the bridge folds and it loses. */
const losing = (): Design => {
  const d = referenceOf(first());
  return { ...d, members: d.members.filter((m) => !['M13', 'M14', 'M15'].includes(m.id)) };
};

function runToEnd(level: LevelSpec, design: Design) {
  const s = new TestSession(level, design);
  while (!s.ended) {
    if (s.sim.frameIndex >= MAX_FRAMES) throw new Error('the run never ended');
    s.advance(0.25);
  }
  const result = s.sim.result();
  return { s, result, resultFrame: Math.round(result.duration * 60) };
}

// ---- AC-M13-12 ----

describe('AC-M13-12: a shorter wait for the result', () => {
  it('AC-M13-12: playOnSeconds is 1 after a win and 2 after a loss', () => {
    expect(playOnSeconds('win')).toBe(1);
    expect(playOnSeconds('lose')).toBe(2);
  });

  it('AC-M13-12: after a win the run stops 60 frames after the result, and the replay has resultFrame + 61 frames', () => {
    const { s, result, resultFrame } = runToEnd(first(), referenceOf(first()));
    expect(result.outcome, 'fixture check: the reference wins').toBe('win');
    expect(s.sim.frameIndex).toBe(resultFrame + 60);
    expect(s.replaySource.frameCount).toBe(resultFrame + 61);
    expect(s.replaySource.resultFrame).toBe(resultFrame);
    const player = new ReplayPlayer(s.replaySource);
    player.seek(resultFrame + 60);
    expect(player.current().index).toBe(resultFrame + 60);
    for (let i = 0; i < 8; i++) s.advance(0.25);
    expect(s.replaySource.frameCount, 'nothing more is logged').toBe(resultFrame + 61);
  });

  it('AC-M13-12: an over-budget pass is a win: 1 s', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')) as Record<string, unknown>;
    const tight = loadLevel({ ...raw, budget: 1000, stars: { two: 900, three: 800 } }) as LevelSpec;
    const { s, result, resultFrame } = runToEnd(tight, referenceOf(tight));
    expect(result.outcome, 'fixture check: it crosses (the budget is the scorer’s, not the simulation’s)').toBe('win');
    expect(s.sim.frameIndex).toBe(resultFrame + 60);
  });

  it('AC-M13-12: after a loss the run stops 120 frames after the result, and the replay has resultFrame + 121 frames', () => {
    const { s, result, resultFrame } = runToEnd(first(), losing());
    expect(result.outcome, 'fixture check: it loses').toBe('lose');
    expect(s.sim.frameIndex).toBe(resultFrame + 120);
    expect(s.replaySource.frameCount).toBe(resultFrame + 121);
  });

  it('AC-M13-12: the longest run is 3,720 frames: a 60 s timeout plus 2 s', () => {
    // First crossing with its goal 400 m away along a long far bank: the car is still driving at the 60 s limit.
    const l = first();
    const far = { ...l, timeLimit: 60, goal: { ...l.goal!, x: 400 }, terrain: { banks: [l.terrain.banks[0], { polygon: [{ x: 8, y: 0 }, { x: 500, y: 0 }, { x: 500, y: -6 }, { x: 8, y: -6 }] }] } } as LevelSpec;
    const { s, result, resultFrame } = runToEnd(far, referenceOf(l));
    expect([result.outcome, result.reason], 'fixture check: a timeout').toEqual(['lose', 'timeout']);
    expect(resultFrame).toBe(3600);
    expect(s.sim.frameIndex, 'the last frame').toBe(3720);
    expect(s.replaySource.frameCount).toBe(3721);
  });

  it('AC-M13-12: breaks during the shorter play-on are still marked, and frames 0 to resultFrame are bit-for-bit the simulation’s own', () => {
    const { s, resultFrame } = runToEnd(first(), losing());
    const marks = s.replaySource.marks;
    expect(marks.some((m) => m.kind === 'result' && m.frame === resultFrame)).toBe(true);
    for (const m of marks) expect(m.frame).toBeLessThanOrEqual(resultFrame + 120);
    const alone = createSimulation(first(), losing());
    while (!alone.outcome) alone.step();
    expect(alone.frameIndex, 'the result comes at the same frame').toBe(resultFrame);
    expect(JSON.stringify(s.sim.result())).toBe(JSON.stringify(alone.result()));
  });
});

// ---- AC-M13-23 ----

describe('AC-M13-23: nothing else changes', () => {
  const memory = (init: Record<string, string> = {}): StorageLike & { keys: () => string[] } => {
    const data = new Map(Object.entries(init));
    return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k), keys: () => [...data.keys()] };
  };

  it('AC-M13-23: a run’s SimResult is the same as before M13 (recorded on the M11 build)', () => {
    const recorded = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m13/m11-results.json'), 'utf8')) as Record<string, unknown>;
    expect(JSON.parse(JSON.stringify(createSimulation(first(), referenceOf(first())).runUntilDone(70)))).toEqual(recorded['first-crossing-reference']);
    expect(JSON.parse(JSON.stringify(createSimulation(first(), losing()).runUntilDone(70)))).toEqual(recorded['first-crossing-no-top-chord']);
  });

  it('AC-M13-23: saved progress from before M13 loads as before, and only the progress key is ever written', () => {
    const before = fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress/m11-before-m11.json'), 'utf8');
    const store = memory({ [PROGRESS_KEY]: before });
    const p = new Progress(store, LEVELS.map((l) => l.id));
    expect(p.stars('first-crossing')).toBe(3);
    p.recordResult('first-crossing', { design: referenceOf(first()), stars: 3, cost: 1821, assisted: false });
    expect(store.keys()).toEqual([PROGRESS_KEY]);
  });
});
