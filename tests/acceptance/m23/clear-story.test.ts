// One account of the crossing: the bar, the result, the replay and Help me fix it's four steps agree, for every kind of failure and every level's wrong
// attempt (AC-M23-53). Logic only. Contract: support/clear.ts.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { diagnose } from '../../../src/learning/diagnosis';
import { fixFor } from '../../../src/learning/fix';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { cardInput, NOT_ROAD_DESIGN, type CardInput } from '../../support/cards-m13';
import { DIAGNOSIS_FIXTURES, diagnosisFixture, playOut } from '../../support/diagnosis';
import { foldFixture } from '../../support/m18-stone-data';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { kept, RIVER, type DesignJson } from '../m17/support/engineer';
import { CLEAR, fill, type ClearGame } from './support/clear';
import { FIX, STEPS, triangles } from './support/fix';
import { gameOn, openOn } from './support/game';

const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const first = levelOf('first-crossing');
const whole = triangles(first, 1, 'wood');
const withoutTops = { ...whole, members: whole.members.filter((m) => m.material === 'road' || [m.a, m.b].some((id) => id.startsWith('A') || whole.members.some((r) => r.material === 'road' && [r.a, r.b].includes(id)))) };

/** Every failure that can be played: every diagnosis fixture, the ones made in M13, M18 and M23, and every level's wrong attempt. */
const PLAYED: Record<string, () => [LevelSpec, unknown]> = {
  ...Object.fromEntries(DIAGNOSIS_FIXTURES.map((n) => [n, () => [diagnosisFixture(n).level, diagnosisFixture(n).designJson] as [LevelSpec, unknown]])),
  'only a road': () => [first, { ...whole, joints: whole.joints.filter((j) => j.y === 0), members: whole.members.filter((m) => m.material === 'road') }],
  'loose tops': () => [first, withoutTops],
  'folded, stone': () => [levelOf('stone-arch'), foldFixture()],
  'not road': () => [first, NOT_ROAD_DESIGN],
  ...Object.fromEntries(ALL_LEVELS.map((l) => [`${l.id}: its wrong attempt`, () => [l as LevelSpec, wrongDesign(l as LevelSpec, wrongAttempt(l.id))] as [LevelSpec, unknown]])),
};

/** Test a bridge in a real game, noting what the bar says on the way and which vehicle was off the road first. */
function play(level: LevelSpec, design: unknown) {
  const { game } = gameOn() as unknown as { game: ClearGame };
  game.openCustom(level);
  game.editor.restore(structuredClone(design) as never);
  expect(game.outcomeLine, 'no test').toBe('');
  game.startTest();
  const { sim } = game.test!;
  const said = new Set<string>();
  let off = -1;
  for (let i = 0; i < 10_000 && !game.test!.ended; i++) {
    game.test!.advance(1 / 60);
    if (off < 0) off = sim.vehicles.findIndex((v) => v.fallen);
    if (!sim.outcome) expect(game.outcomeLine, 'while it runs').toBe('');
    else said.add(game.outcomeLine);
  }
  expect(said.size, 'the bar says one thing, from the outcome until the result').toBe(1);
  game.finishTest();
  expect(game.outcomeLine, 'and beside the result').toBe([...said][0]);
  return { game, bar: [...said][0], sim, off };
}
const NAMES: Record<string, string> = { car: 'car', truck: 'truck', 'heavy-truck': 'heavy truck', locomotive: 'train', wagon: 'train' };

describe('AC-M23-53: every kind of failure, and every level’s wrong attempt', () => {
  const seen = { hanging: 0, fell: 0, stuck: 0, timeout: 0, folded: 0, slack: 0, unbroken: 0 };

  for (const [name, make] of Object.entries(PLAYED))
    it(`AC-M23-53: ${name}: the bar, the result, the replay and all four steps say the same`, () => {
      const [level, design] = make();
      const { game, bar, sim, off } = play(level, design);
      const r = sim.result();
      expect(r.outcome, 'fixture check: it didn’t cross').toBe('lose');

      // The bar: the vehicle's own state, and the first one off the road.
      const v = off < 0 ? sim.vehicles.find((x) => !x.finished)! : sim.vehicles[off];
      const what = off >= 0 ? (v.state === 'hanging' ? 'hanging' : 'fell') : r.reason === 'stalled' ? 'stuck' : 'timeout';
      seen[what]++;
      expect(bar).toBe(fill(CLEAR.bar[what], { vehicle: NAMES[v.id] }));

      // The result: today's sentence, after "Your bridge folded." when it did and nothing broke.
      const { banner } = game.result!;
      const broke = !!(r.failure?.memberId || r.failure?.anchorId);
      const { rule } = game.fix!;
      const folded = rule === 'mechanism' && !broke;
      if (folded) seen.folded++;
      expect(banner!.startsWith(CLEAR.folded), `"${banner}"`).toBe(folded);
      if (!broke) expect(folded ? banner!.slice(CLEAR.folded.length) : banner).toBe({ hanging: `The ${NAMES[v.id]} was left hanging off the edge.`, fell: `The ${NAMES[v.id]} fell into the gap.`, stuck: `The ${NAMES[v.id]} got stuck.`, timeout: 'Time ran out before every vehicle crossed.' }[what]);

      // The replay: the result's own words.
      game.openReplay();
      expect(game.replay!.banner).toBe(banner);
      game.closeReplay();

      // Where: the slack cable first; "Nothing gave way" when nothing did and there's no place to show.
      const { steps, marks } = game.fix!;
      if (rule === 'cable-slack-collapse') {
        seen.slack++;
        expect(steps.where.title).toBe(CLEAR.where.slack);
        expect(marks, 'the outline stays on the piece that broke').toEqual({ kind: 'member', ids: [r.failure!.memberId] });
      }
      if (!broke && !marks) {
        seen.unbroken++;
        expect([steps.where.title, steps.where.text]).toEqual(CLEAR.where.none);
      }

      // Nobody says "fell" of a vehicle that's hanging, or that a piece broke when none did.
      const said = [bar, banner!, ...STEPS.flatMap((s) => (steps[s] ? [steps[s]!.title, steps[s]!.text] : []))].join(' | ');
      if (sim.vehicles.every((x) => x.state !== 'falling')) expect(said, 'nothing fell').not.toMatch(/\bfell\b|\bfalls?\b/i);
      if (sim.vehicles.every((x) => x.state !== 'hanging')) expect(said, 'nothing hangs').not.toMatch(/\bhanging\b/i);
      if (!broke) expect([bar, banner, steps.try.title, steps.where.title, steps.where.text, steps.rewatch!.title].join(' | ').replace(CLEAR.where.none[0], ''), 'nothing broke').not.toMatch(/\b(broke|snapped|gave way|pulled out|carried too much|reddest)\b/i);
    });

  it('AC-M23-53: (fixture check) the bridges above include every ending, folds, a slack cable, and runs where nothing broke', () => {
    expect(Object.entries(seen).filter(([, n]) => !n).map(([k]) => k), JSON.stringify(seen)).toEqual([]);
    expect(seen.hanging, 'vehicles left hanging').toBeGreaterThan(8);
  });
});

describe('AC-M23-53: the first one off the road', () => {
  it('AC-M23-53: two trucks: the second falls, then the first is left hanging: the bar says one fell, and doesn’t change', () => {
    const fx = diagnosisFixture('convoy-pullout');
    const { bar, sim, off } = play(fx.level, fx.designJson);
    expect([off, sim.vehicles.map((v) => v.state)], 'fixture check').toEqual([1, ['hanging', 'falling']]);
    expect(bar).toBe(fill(CLEAR.bar.fell, { vehicle: 'truck' }));
  });
});

describe('AC-M23-53: a bridge that holds', () => {
  const run = (game: ClearGame, design: DesignJson) => {
    if (game.result) game.leaveResult('back');
    game.editor.restore(structuredClone(design) as never);
    game.startTest();
    for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    return game.result!;
  };
  const steel = triangles(levelOf('stronger-stuff'), 1, 'steel');

  it('AC-M23-53: over budget the bar says everyone made it across but it cost too much; a pass says what it says today', () => {
    const { game } = openOn('stronger-stuff') as unknown as { game: ClearGame };
    expect(run(game, steel), 'fixture check').toMatchObject({ outcome: 'win', passed: false });
    expect(game.outcomeLine).toBe(CLEAR.bar.dear);
    expect(game.result!.banner).toBeNull();
    const pass = openOn(RIVER).game as unknown as ClearGame;
    expect(run(pass, kept(RIVER)).passed, 'fixture check').toBe(true);
    expect([pass.outcomeLine, pass.result!.banner]).toEqual([CLEAR.bar.passed, null]);
    pass.leaveResult('back');
    expect(pass.outcomeLine, 'back in Build').toBe('');
  });

  it('AC-M23-53: the sandbox has no budget, so there it’s a success', () => {
    const { game } = gameOn() as unknown as { game: ClearGame };
    game.openSandbox();
    const dear = triangles({ road: { start: { x: 0, y: 0 }, end: { x: 12 } }, anchors: game.level.anchors }, 1.5, 'steel', [], true);
    expect(run(game, dear).passed, 'fixture check').toBe(true);
    expect(game.editor.cost(), 'fixture check: more than its level’s own figure').toBeGreaterThan(game.level.budget);
    expect(game.outcomeLine).toBe(CLEAR.bar.passed);
  });
});

describe('AC-M23-53: Where, when nothing broke', () => {
  const say = (input: CardInput, again = false) => fixFor({ ...input, line: 'The car got stuck.', again, hints: true });

  it('AC-M23-53: stuck, out of time and anything else: "Nothing gave way", the first time and later', () => {
    for (const row of ['stalled-stuck', 'generic-timeout', 'generic-other'] as const)
      for (const again of [false, true]) {
        const { title, text } = say(cardInput(row), again).steps.where;
        expect([title, text], row).toEqual(CLEAR.where.none);
      }
  });

  it('AC-M23-53: a slack cable with nothing broken doesn’t say a piece gave way', () => {
    const input = cardInput('cable-slack-collapse');
    const unbroken = { ...input, result: { ...input.result, broken: [], failure: null } };
    // Without a break the run has no position, so the cable is judged under the bridge's own weight: only then is it still that diagnosis.
    const { rule } = diagnose(unbroken);
    const { where } = say(unbroken).steps;
    expect(where.title, rule).not.toMatch(/(this|a) piece gave way/i);
    expect(say(input).steps.where.title, 'fixture check: with one').toBe(CLEAR.where.slack);
  });

  it('AC-M23-53: a gap, a step, a slope or a tilt still says where it went wrong, and shows it', () => {
    for (const row of ['left-road-gap', 'left-road-end', 'left-road-tilt', 'left-road-not-road', 'stalled-slope', 'stalled-step'] as const) {
      const { steps, marks } = say(cardInput(row));
      expect([steps.where.title, !!marks], row).toEqual([FIX.where.place[0], true]);
    }
  });

  it('AC-M23-53: the tools’ own banner doesn’t change', async () => {
    const { failureBanner } = await import('../../../src/scoring/banner');
    const { level, designJson } = diagnosisFixture('square-unbraced');
    const { result, vehicles } = playOut(level, designJson as unknown as Design);
    expect(failureBanner(result, vehicles, (id) => id)).toBe('The car was left hanging off the edge.');
  });
});
