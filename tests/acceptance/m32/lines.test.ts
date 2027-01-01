// M32: the result's line about forces, Why's new sentence, and which Help entry each Why links to (AC-M32-01, 03, 04, 06, 07). Logic only.
//
// CONTRACT for the build (docs/acceptance/M32-result-lines.md):
//   src/learning/result-forces.ts (new, no DOM)
//     resultLine(level, design, { result, supportPeaks, passed }): { text: string; see: boolean } | null
//       result        the run's SimResult
//       supportPeaks  the run's Simulation.supportPeaks (M31)
//       passed        the game's own verdict: false when it cost too much, though the run was won
//       text          the line, without the link's words; `see` is true when "See which in Force Analysis" goes after it
//       null          no line
//   src/learning/fix.ts (changed)
//     fixFor(input).steps.why.text   the card's Why, then, when pieces are over in the estimate, a space and the new sentence
//     Fix gains  help: string | null   the title of the Help entry (FORCE_TIPS) that Why's "What does this mean?" opens; null for no link
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { diagnose } from '../../../src/learning/diagnosis';
import { fixFor } from '../../../src/learning/fix';
import { FORCE_TIPS } from '../../../src/learning/intros';
import { resultLine } from '../../../src/learning/result-forces';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { cardInput, type CardInput } from '../../support/cards-m13';
import { levelOf, onlyWeakSpot, reference, wrong } from './support/cases';
import { hardestPiece, hardestSupport, LINE } from './support/words';

interface Run extends CardInput {
  supportPeaks: Record<string, number>;
}
const cache = new Map<string, Run>();
function run(key: string, level: LevelSpec, design: () => Design): Run {
  let r = cache.get(key);
  if (!r) {
    const d = design();
    const sim = createSimulation(level, d);
    const result = sim.runUntilDone(70);
    r = { level, design: d, result, vehicles: sim.vehicles.map((v) => ({ id: v.id, state: v.state })), supportPeaks: sim.supportPeaks };
    cache.set(key, r);
  }
  return r;
}
const fell = (id: string) => run(`wrong ${id}`, levelOf(id), () => wrong(id));
const passed = (id: string) => run(`reference ${id}`, levelOf(id), () => reference(id));
const spot = () => run('only weak spot', levelOf('stronger-stuff'), onlyWeakSpot);
const card = (row: Parameters<typeof cardInput>[0]): Run => ({ ...cardInput(row), supportPeaks: {} });

const lineOf = (r: Run, won = r.result.outcome === 'win') => resultLine(r.level, r.design, { result: r.result, supportPeaks: r.supportPeaks, passed: won });

/** What the estimate shows: the pieces and supports over 100%, and whether the bridge holds still. */
function estimate(r: Run) {
  const a = analyseDesign(r.level, r.design, { loadCase: 'envelope' });
  const failure = r.result.failure;
  return {
    stable: a.stable,
    pieces: Object.entries(a.members).filter(([, m]) => m.utilisation > 1).map(([id]) => id),
    otherPieces: Object.entries(a.members).filter(([id, m]) => id !== failure?.memberId && m.utilisation > 1).length,
    otherSupports: Object.entries(a.reactions).filter(([id, q]) => id !== failure?.anchorId && (q.utilisation ?? 0) > 1).length,
  };
}

/** Every row of AC-M32-01's table but the last: the run, what gave way, and what else is over. */
const FAILURES = [
  { name: 'a piece broke, others are over', of: () => fell('wider-gap'), broke: 'piece', pieces: true, supports: false, text: LINE.otherPieces, see: true },
  { name: 'a support gave way, pieces are over', of: () => fell('last-crossing'), broke: 'support', pieces: true, supports: true, text: LINE.somePieces, see: true },
  { name: 'no piece is over, another support is', of: () => fell('tied-arch'), broke: 'support', pieces: false, supports: true, text: LINE.anotherSupport, see: false },
  { name: 'a piece broke, nothing else is over', of: spot, broke: 'piece', pieces: false, supports: false, text: LINE.onlyPiece, see: false },
  { name: 'a support gave way, nothing else is over', of: () => fell('soft-ground'), broke: 'support', pieces: false, supports: false, text: LINE.onlySupport, see: false },
] as const;

describe('AC-M32-01: after a failure, one line', () => {
  for (const f of FAILURES)
    it(`AC-M32-01: ${f.name}`, () => {
      const r = f.of();
      expect(f.broke === 'piece' ? r.result.failure?.memberId : r.result.failure?.anchorId, 'fixture check: what gave way').toBeTruthy();
      const e = estimate(r);
      expect([e.stable, e.otherPieces > 0, e.otherSupports > 0], 'fixture check: the estimate').toEqual([true, f.pieces, f.supports]);
      expect(lineOf(r)).toEqual({ text: f.text, see: f.see });
    });

  it('AC-M32-01: no line when the bridge can move, broken piece or not', () => {
    for (const id of ['cable-stays', 'first-crossing']) {
      const r = fell(id);
      expect([r.result.outcome, estimate(r).stable], `${id}: fixture check`).toEqual(['lose', false]);
      expect(lineOf(r), id).toBeNull();
    }
    expect(fell('cable-stays').result.failure?.memberId, 'fixture check: one broke').toBeTruthy();
  });

  it('AC-M32-01: no line when nothing broke', () => {
    const r = card('stalled-slope');
    expect([r.result.outcome, r.result.failure, estimate(r).stable], 'fixture check').toEqual(['lose', null, true]);
    expect(lineOf(r)).toBeNull();
  });
});

describe('AC-M32-03: Why counts the pieces over their limit', () => {
  const why = (r: Run) => fixFor({ ...r, line: 'It fell.', again: false, hints: true }).steps.why.text;
  const COUNTS = [
    { name: 'a piece broke: it counts too', of: () => fell('wider-gap'), over: 5, all: 23 },
    { name: 'a support gave way', of: () => fell('last-crossing'), over: 10, all: 55 },
    { name: 'one piece over', of: spot, over: 1, all: onlyWeakSpot().members.length },
  ];

  for (const c of COUNTS)
    it(`AC-M32-03: ${c.name}`, () => {
      const r = c.of();
      expect([estimate(r).pieces.length, r.design.members.length], 'fixture check').toEqual([c.over, c.all]);
      const count = c.over === 1 ? `1 of your ${c.all} pieces goes over its limit` : `${c.over} of your ${c.all} pieces go over their limit`;
      expect(why(r)).toBe(`${diagnose(r).card.why} Estimate: ${count} during the crossing.`);
    });

  it('AC-M32-03: no sentence with none over, or a bridge that can move', () => {
    for (const id of ['soft-ground', 'tied-arch', 'cable-stays', 'first-crossing']) {
      const r = fell(id);
      const e = estimate(r);
      expect(!e.stable || e.pieces.length === 0, `${id}: fixture check`).toBe(true);
      expect(why(r), id).toBe(diagnose(r).card.why);
    }
  });
});

describe('AC-M32-04: after a pass, the hardest-working piece or support', () => {
  /** The figures, probed 2026-12-30: the hardest piece and the hardest soft support, in whole percent. */
  const PASSES = [
    { id: 'river-crossing', piece: 74, support: null },
    { id: 'soft-ground', piece: 39, support: 89 },
    { id: 'marsh', piece: 56, support: 92 }, // B-035 revision: was 86, at 30 kN
    { id: 'last-crossing', piece: 89, support: 79 },
    { id: 'tied-arch', piece: 87, support: 86 },
  ] as const;
  const top = (of: Record<string, number>) => Math.round(Math.max(...Object.values(of)) * 100);

  for (const p of PASSES) {
    const bySupport = p.support !== null && p.support > p.piece;
    it(`AC-M32-04: ${p.id}: the ${bySupport ? 'support' : 'piece'}`, () => {
      const r = passed(p.id);
      expect([r.result.outcome, top(r.result.peakUtilisation), p.support === null ? null : top(r.supportPeaks)], 'fixture check').toEqual(['win', p.piece, p.support]);
      expect(lineOf(r)).toEqual({ text: bySupport ? hardestSupport(p.support!) : hardestPiece(p.piece), see: false });
    });
  }

  it('AC-M32-04: from the peaks as they stood, and on a tie, as rounded, it’s the piece', () => {
    const r = passed('river-crossing');
    const with_ = (support: number) => lineOf({ ...r, result: { ...r.result, peakUtilisation: { M1: 0.2, M2: 0.738 } }, supportPeaks: { A1: 0.1, A2: support } })!.text;
    expect(with_(0.744), 'both 74%, the support a little higher').toBe(hardestPiece(74));
    expect(with_(0.746), '75% against 74%').toBe(hardestSupport(75));
    expect(with_(0.3)).toBe(hardestPiece(74));
  });

  it('AC-M32-04: no line when it cost too much', () => {
    const r = passed('river-crossing');
    expect(lineOf(r, true), 'fixture check: a pass has one').not.toBeNull();
    expect(lineOf(r, false)).toBeNull();
  });
});

const helpOf = (r: CardInput) => fixFor({ ...r, line: 'It fell.', again: false, hints: true }).help;
/** A stone failure: the card for stone's own two rows (as in m23/fix-words). */
function stone(mode: 'tension' | 'compression'): CardInput {
  const r = fell('stone-arch');
  return { ...r, result: { ...r.result, failure: { ...r.result.failure!, memberId: mode === 'tension' ? 'M13' : 'M14', material: 'masonry', mode, utilisation: 1.2 } } };
}

describe('AC-M32-06: the Help entry behind Why', () => {
  const LINKS = [
    { name: 'a squeezed piece that bent', of: () => fell('wider-gap') as CardInput, mode: 'buckling', entry: 'Long pieces bend' },
    { name: 'a stretched piece', of: () => fell('heavy-river') as CardInput, mode: 'tension', entry: 'Stretched or squeezed?' },
    { name: 'a stretched road', of: () => fell('the-canyon') as CardInput, mode: 'tension', entry: 'Stretched or squeezed?' },
    { name: 'a bridge that folded', of: () => cardInput('mechanism'), mode: null, entry: 'This bridge can move' },
  ];
  for (const l of LINKS)
    it(`AC-M32-06: ${l.name} opens "${l.entry}"`, () => {
      const r = l.of();
      if (l.mode) expect(r.result.failure?.mode, 'fixture check').toBe(l.mode);
      else expect(diagnose(r).rule, 'fixture check').toBe('mechanism');
      expect(FORCE_TIPS.map((t) => t.title), 'fixture check: Help has it').toContain(l.entry);
      expect(helpOf(r)).toBe(l.entry);
    });

  it('AC-M32-06: no link for a piece that was crushed', () => {
    const r = fell('covered-truss');
    expect([r.result.failure?.mode, r.result.failure?.material], 'fixture check').toEqual(['compression', 'wood']);
    expect(helpOf(r)).toBeNull();
  });
});

describe('AC-M32-07: no link where Help has no entry', () => {
  const NONE = [
    { name: 'a hole in the road', of: () => cardInput('left-road-gap'), diagnosis: ['vehicle-left-road', 'gap'] },
    { name: 'a steep road', of: () => cardInput('stalled-slope'), diagnosis: ['vehicle-stalled', 'slope'] },
    { name: 'a slack cable', of: () => cardInput('cable-slack-collapse'), diagnosis: ['cable-slack-collapse', null] },
    { name: 'soft ground', of: () => cardInput('anchor-pullout'), diagnosis: ['anchor-pullout', null] },
    { name: 'stone pulled', of: () => stone('tension'), diagnosis: ['generic', 'stone-pulled'] },
    { name: 'stone crushed', of: () => stone('compression'), diagnosis: ['generic', 'stone-crushed'] },
  ] as const;
  for (const n of NONE)
    it(`AC-M32-07: ${n.name}`, () => {
      const r = n.of();
      const d = diagnose(r);
      expect([d.rule, d.variant], 'fixture check').toEqual(n.diagnosis);
      expect(helpOf(r)).toBeNull();
    });
});
