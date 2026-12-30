// Revised 2026-12-25 (M23, Clear and honest; the user agreed): Where's words with a slack cable, and when nothing broke.
// "Help me fix it": what each step says and marks, for every kind of failure (AC-M23-42, 43, 45, 46, 47). Logic only.
//
// CONTRACT for the build (docs/acceptance/M23-help-me-fix-it.md, "Conventions"):
//   src/learning/fix.ts (no DOM)   fixFor(input): Fix
//     input   what `diagnose` takes ({ level, design, result, vehicles }), with
//               line    the result's own sentence (AC-M23-30)
//               again   it's the second fall in a row, or a later one
//               hints   the level has hints
//     Fix     { rule, variant   the diagnosis behind it; both null when the bridge held and only cost too much
//               steps: { try, where, why, rewatch }, each { title, text, more }   `more` is the step's own button, or null; rewatch is null over budget
//               note: { title, text } | null    the card that goes to Build (AC-M23-48); null after a first fall
//               marks: Focus | null             what Where outlines
//               physics: { what, text } | null }   under "The physics": today's "What happened", and today's physics text
//   src/learning/diagnosis          a Card is { title, what, why, physics }: the titles are the new ones, and `fixes` goes
//   The game's part is in fix-game.test.ts, and the page's in support/fix-page.ts.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { diagnose, type Focus } from '../../../src/learning/diagnosis';
import { fixFor } from '../../../src/learning/fix';
import { ALL_LEVELS } from '../../../src/levels/packs';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { CARD_ROWS, cardInput, M9_CARDS, PLAIN, type CardInput } from '../../support/cards-m13';
import { playOut } from '../../support/diagnosis';
import { foldFixture } from '../../support/m18-stone-data';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { answersIn, FIX, listOf, triangles, type Row } from './support/fix';

const LINE = 'The top of your bridge was squeezed too hard and gave way.';
const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const played = (level: LevelSpec, design: unknown): CardInput => ({ level, design: design as Design, ...playOut(level, design as Design) });
const say = (input: CardInput, again: boolean, hints = true) => fixFor({ ...input, line: LINE, again, hints });

/** One of the wrong attempt's failures on Stone arch, with another first failure. */
function stoneFailure(memberId: string, mode: 'tension' | 'compression'): CardInput {
  const input = played(levelOf('stone-arch'), wrongDesign(levelOf('stone-arch'), wrongAttempt('stone-arch')));
  const failure = { ...input.result.failure!, memberId, material: 'masonry' as const, mode, utilisation: 1.2 };
  return { ...input, result: { ...input.result, failure } as SimResult };
}
const first = levelOf('first-crossing');
const whole = triangles(first, 1, 'wood');
const withoutTops = { ...whole, members: whole.members.filter((m) => m.material === 'road' || [m.a, m.b].some((id) => id.startsWith('A') || whole.members.some((r) => r.material === 'road' && [r.a, r.b].includes(id)))) };

type Case = { row: Row; input: () => CardInput; rule: string; variant?: string; where: keyof typeof FIX.where };
const card = (row: Parameters<typeof cardInput>[0]) => () => cardInput(row);
/** Every kind of failure: its row of the table, its diagnosis, and what Where says. */
const CASES: Record<string, Case> = {
  buckling: { row: 'piece', input: card('buckling'), rule: 'buckling', where: 'piece' },
  pulled: { row: 'piece', input: card('generic-pulled'), rule: 'generic', where: 'piece' },
  crushed: { row: 'piece', input: card('generic-crushed'), rule: 'generic', where: 'piece' },
  'bottom chord': { row: 'road', input: card('bottom-chord-tension'), rule: 'bottom-chord-tension', where: 'piece' },
  road: { row: 'road', input: card('deck-overload'), rule: 'deck-overload', where: 'piece' },
  'soft support': { row: 'support', input: card('anchor-pullout'), rule: 'anchor-pullout', where: 'support' },
  'stone pulled': { row: 'stonePulled', input: () => stoneFailure('M13', 'tension'), rule: 'generic', variant: 'stone-pulled', where: 'piece' },
  'stone crushed': { row: 'stoneCrushed', input: () => stoneFailure('M14', 'compression'), rule: 'generic', variant: 'stone-crushed', where: 'piece' },
  'slack cable': { row: 'slack', input: card('cable-slack-collapse'), rule: 'cable-slack-collapse', where: 'slack' },
  'only a road': { row: 'bareRoad', input: () => played(first, { ...whole, joints: whole.joints.filter((j) => j.y === 0), members: whole.members.filter((m) => m.material === 'road') }), rule: 'mechanism', variant: 'bare-road', where: 'joints' },
  'loose tops': { row: 'looseTops', input: () => played(first, withoutTops), rule: 'mechanism', variant: 'loose-tops', where: 'joints' },
  folded: { row: 'folded', input: card('mechanism'), rule: 'mechanism', where: 'joints' },
  'folded, stone': { row: 'folded', input: () => played(levelOf('stone-arch'), foldFixture()), rule: 'mechanism', variant: 'stone', where: 'joints' },
  gap: { row: 'gap', input: card('left-road-gap'), rule: 'vehicle-left-road', variant: 'gap', where: 'place' },
  'road stops short': { row: 'roadEnd', input: card('left-road-end'), rule: 'vehicle-left-road', variant: 'road-end', where: 'place' },
  'not road': { row: 'notRoad', input: card('left-road-not-road'), rule: 'vehicle-left-road', variant: 'not-road', where: 'place' },
  tipped: { row: 'tilt', input: card('left-road-tilt'), rule: 'vehicle-left-road', variant: 'tilt', where: 'place' },
  steep: { row: 'slope', input: card('stalled-slope'), rule: 'vehicle-stalled', variant: 'slope', where: 'place' },
  step: { row: 'step', input: card('stalled-step'), rule: 'vehicle-stalled', variant: 'step', where: 'place' },
  stopped: { row: 'stuck', input: card('stalled-stuck'), rule: 'vehicle-stalled', variant: 'stuck', where: 'none' },
  'out of time': { row: 'timeout', input: card('generic-timeout'), rule: 'generic', where: 'none' },
  'anything else': { row: 'other', input: card('generic-other'), rule: 'generic', where: 'none' },
};
const cases = Object.entries(CASES);
/** Rows whose tip is a list of what's possible: checked in full in fix-tips.test.ts. */
const LISTED: readonly Row[] = ['piece', 'road'];

describe('AC-M23-42: Try this: a question, then a general tip', () => {
  it('AC-M23-42: (fixture check) there’s a failure for every row of the table, and each is diagnosed as that kind', () => {
    expect([...new Set(cases.map(([, c]) => c.row))].sort()).toEqual(Object.keys(FIX.rows).sort());
    for (const [name, c] of cases) {
      const d = diagnose(c.input());
      expect([d.rule, d.variant], name).toEqual([c.rule, c.variant ?? null]);
    }
  });

  for (const [name, c] of cases)
    it(`AC-M23-42: ${name}: the first fall’s question, and "Show me where"`, () => {
      const { steps, note } = say(c.input(), false);
      const [title, question] = FIX.rows[c.row];
      expect(steps.try).toEqual({ title: title.replace('{line}', LINE), text: question, more: FIX.more.where });
      expect(note, 'no card after a first fall').toBeNull();
    });

  for (const [name, c] of cases)
    it(`AC-M23-42: ${name}: the later falls’ tip, and "Show me a hint" where there are hints`, () => {
      const input = c.input();
      const { steps, note } = say(input, true);
      const [, , title, text] = FIX.rows[c.row];
      expect(steps.try).toMatchObject({ title, more: FIX.more.hint });
      if (LISTED.includes(c.row)) expect(steps.try.text).toMatch(/^Try .+\.$/);
      else expect([text, ...(c.row === 'support' ? [FIX.noSupport] : [])]).toContain(steps.try.text);
      expect(note, 'the same words go to Build').toEqual({ title: steps.try.title, text: steps.try.text });
      expect(say(input, true, false).steps.try, 'a level without hints').toEqual({ ...steps.try, more: null });
    });

  it('AC-M23-42: a soft support with no support left says "Try a lighter bridge."', () => {
    const input = CASES['soft support'].input();
    const joined = new Set(input.design.members.flatMap((m) => [m.a, m.b]));
    const more = { ...input, level: { ...input.level, anchors: [...input.level.anchors, { id: 'A9', x: 0, y: -2, type: 'soil' as const, capacity: 30 }] } };
    const none = { ...input, level: { ...input.level, anchors: input.level.anchors.filter((a) => joined.has(a.id)), pierSlots: [] } };
    expect(say(more, true).steps.try.text).toBe(FIX.rows.support[3]);
    expect(say(none, true).steps.try.text).toBe(FIX.noSupport);
  });

  it('AC-M23-42: after a piece or a support gave way, no text says how many metres, which pieces, what to change them to, or how many others work too hard', () => {
    // The check itself finds each kind of answer.
    for (const bad of ['Make it 0.5 m taller.', 'Swap these four pieces for steel.', 'Four pieces are working too hard', 'Three other pieces are close.', 'Change it to steel.', 'Look at M12.', 'Raise the top by one metre.', 'Use steel for those pieces.']) expect(answersIn(bad), bad).not.toEqual([]);
    const gaveWay = cases.filter(([, c]) => ['piece', 'road', 'support', 'stonePulled', 'stoneCrushed', 'slack'].includes(c.row));
    expect(gaveWay.length, 'fixture check').toBeGreaterThan(7);
    for (const [name, c] of gaveWay)
      for (const again of [false, true]) {
        const { steps, note } = say(c.input(), again);
        const texts = [steps.try, steps.where, steps.rewatch!, ...(note ? [note] : [])].flatMap((s) => [s.title, s.text]);
        expect(texts.flatMap(answersIn), name).toEqual([]);
        expect(answersIn(steps.why.title), name).toEqual([]);
        // Only a slack cable's tip names materials: what can push. A tip never says which to use.
        if (again && c.row !== 'slack') expect([steps.try.text, steps.where.text].join(' '), name).not.toMatch(/\b(steel|wood|cable)\b/i);
      }
  });
});

describe('AC-M23-43: what it reads', () => {
  it('AC-M23-43: never the level’s solution, its hints or its prices for stars: with others in their place it says the same', () => {
    for (const l of ALL_LEVELS as readonly LevelSpec[]) {
      const input = played(l, wrongDesign(l, wrongAttempt(l.id)));
      const other = { ...l, reference: levelOf('first-crossing').reference, calibration: undefined, hints: undefined, why: undefined, engineerCost: 1, stars: { two: 2, three: 1 } } as unknown as LevelSpec;
      expect(l.reference, 'fixture check').toBeTruthy();
      for (const again of [false, true]) expect(say({ ...input, level: other }, again), l.id).toEqual(say(input, again));
    }
  });
});

describe('AC-M23-43: more support', () => {
  it('AC-M23-43: a lower support counts until a piece is joined to it; a high one only where there’s cable; a pier until it’s bought', () => {
    const l = levelOf('wider-gap');
    const low = played(l, triangles(l, 0.5, 'wood'));
    const tip = (input: CardInput) => say(input, true).steps.try.text;
    const both = `Try ${listOf('taller', 'support')}.`;
    const taller = `Try ${listOf('taller')}.`;
    /** The same fall, with a piece from each of these supports to the first road joint, or on a level changed so. */
    const joined = (...ids: string[]) => ({ ...low, design: { ...low.design, members: [...low.design.members, ...ids.map((id, i) => ({ id: `X${i}`, a: id, b: 'J1', material: 'wood' as const }))] } });
    expect([tip(low), tip(joined('A3')), tip(joined('A3', 'A4'))], 'both free, one, none').toEqual([both, both, taller]);
    const bare = { ...low, level: { ...l, anchors: l.anchors.filter((a) => a.y === 0) } };
    const high = (materials: LevelSpec['materials']) => ({ ...bare, level: { ...bare.level, materials, anchors: [...bare.level.anchors, { id: 'H1', x: 0, y: 3, type: 'rock' as const }] } });
    expect([tip(bare), tip(high(['road', 'wood'])), tip(high(['road', 'wood', 'cable']))], 'none, a high one without cable, and with it').toEqual([taller, taller, both]);
    const pier = { ...bare, level: { ...bare.level, pierSlots: [{ id: 'P1', x: 6, y: 0, bottomY: -4, cost: 100 }] } };
    expect([tip(pier), tip({ ...pier, design: { ...pier.design, piers: ['P1'] } })]).toEqual([both, taller]);
  });
});

describe('AC-M23-45: Where', () => {
  const sorted = (f: Focus | null) => f && { ...f, ids: [...f.ids].sort() };

  for (const [name, c] of cases)
    it(`AC-M23-45: ${name}: the words, what’s marked, and the way into Force Analysis`, () => {
      const input = c.input();
      const { steps, marks } = say(input, false);
      const [title, text] = FIX.where[c.where];
      const { seeIt } = diagnose(input);
      expect(steps.where).toEqual({ title, text, more: seeIt.kind === 'analysis' ? FIX.more.forces : null });
      const broke = input.result.failure?.memberId;
      if (c.where === 'none') expect(marks, 'nothing to show').toBeNull();
      // A piece broke: that one and no other. Otherwise what shows the problem: the support, the joints, the gap, the step.
      else if (c.where === 'piece' || c.where === 'slack') expect(marks).toEqual({ kind: 'member', ids: [broke] });
      else expect(sorted(marks)).toEqual(sorted(seeIt.focus));
      expect(say(input, true), 'the same after a second fall').toMatchObject({ marks, steps: { where: steps.where } });
    });

  it('AC-M23-45: only the piece that broke, however many others work hard: all-wood level 3, where four are at 90% or more', () => {
    const l = levelOf('stronger-stuff');
    const input = played(l, triangles(l, 1, 'wood'));
    const { marks } = say(input, true);
    expect(marks).toEqual({ kind: 'member', ids: [input.result.failure!.memberId] });
    expect(marks!.ids).toHaveLength(1);
  });
});

describe('AC-M23-46: Why', () => {
  it('AC-M23-46: the new titles, and none uses a technical word', () => {
    for (const [name, c] of cases.filter(([, x]) => x.row !== 'other')) {
      const key = c.row === 'timeout' ? 'timeout' : c.variant ? `${c.rule}/${c.variant}` : c.rule;
      const { title } = say(c.input(), false).steps.why;
      expect(title, name).toBe(FIX.why[key]);
      expect(title, name).not.toMatch(/\b(member|chord|deck|anchor|truss)s?\b/i);
    }
  });

  it('AC-M23-46: today’s plain text, and under "The physics" today’s What happened and physics, all unchanged', () => {
    const recorded = M9_CARDS();
    for (const row of CARD_ROWS) {
      const { steps, physics } = say(cardInput(row), false);
      // M32 revision (AC-M32-03): Why may go on to say how many pieces are over in the estimate (m32/lines.test.ts).
      expect({ ...steps.why, text: steps.why.text.replace(/ By our estimate, [^.]*\.$/, '') }, row).toMatchObject({ text: PLAIN[row].why, more: FIX.more.physics });
      if (recorded[row]) expect(physics, row).toEqual({ what: recorded[row]!.what, text: recorded[row]!.why });
    }
    for (const name of ['stone pulled', 'stone crushed', 'only a road', 'loose tops', 'folded, stone']) {
      const input = CASES[name].input();
      const { why, what, physics } = diagnose(input).card;
      const said = say(input, false);
      expect(said, name).toMatchObject({ physics: { what, text: physics } });
      expect(said.steps.why.text.replace(/ By our estimate, [^.]*\.$/, ''), name).toBe(why); // M32 revision (AC-M32-03)
      expect(why.length * what.length * physics.length, `${name}: fixture check`).toBeGreaterThan(0);
    }
  });
});

describe('AC-M23-47: Rewatch’s words', () => {
  it('AC-M23-47: "the moment it broke" when a piece or a support did, "what happened" when nothing did', () => {
    const seen = new Set<string>();
    for (const [name, c] of cases) {
      const input = c.input();
      const f = input.result.failure;
      const title = f?.memberId || f?.anchorId ? FIX.rewatch.broke : FIX.rewatch.happened;
      seen.add(title);
      expect(say(input, false).steps.rewatch, name).toEqual({ title, text: FIX.rewatch.text, more: FIX.more.again });
    }
    expect(seen.size, 'fixture check: both').toBe(2);
  });
});

