// M16a acceptance: designs saved before M16 still load (AC-M16-07), and the words match the new rivers (AC-M16-08).
//
// Contract (docs/acceptance/M16-pier-placement.md): P1 keeps its ID and place on both levels. A saved design that buys P1
// (tests/fixtures/m16/designs/<id>-old-reference.json, today's references) loads, is priced at P1's new price ($3,400 on
// both rivers: River crossing $7,042, Heavy river $9,819, probed), wins and passes the margin, and is under ★★. A joint
// at a new slot's top (the old references' J2 at (4, 0) and LJ3 at (6, 0)) stays a free joint until you buy that slot.
// The texts are loose (check in play-test): the description, hints and why mention no old price or "halves the span", every dollar amount in
// them is one of the level's slot prices, and each `why` names the number of piers in the reference. The wrong attempts
// (AC-M11-13) are explicit designs in tests/fixtures/m16/wrong/<id>.json: River crossing's gets `buckling`, Heavy river's (a no-pier wood
// box truss, Q2 (a)) `bottom-chord-tension`; both fail on the level first.
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import type { LevelSpec, PierSlot } from '../../../src/core/level';
import { diagnose } from '../../../src/learning/diagnosis';
import { LEVELS } from '../../../src/levels';
import { checkReference, costOf } from '../../../src/validation/robustness';
import { playOut } from '../../support/diagnosis';
import { byId } from '../../support/level-ids';
import { designFixture, readFixture, type RiverId } from './support/m16';

const level = (id: RiverId) => byId(LEVELS, id) as LevelSpec;
const OLD_COST: Record<RiverId, number> = { 'river-crossing': 7042, 'heavy-river': 9819 };
const FREE_JOINT: Record<RiverId, [string, string, number]> = { 'river-crossing': ['J2', 'P2', 4], 'heavy-river': ['LJ3', 'P2', 6] };

describe('AC-M16-07: designs saved before M16 still load', () => {
  for (const id of ['river-crossing', 'heavy-river'] as const) {
    it(`AC-M16-07: ${id}: the old reference loads, is priced at P1's new price ($${OLD_COST[id].toLocaleString('en-US')}), wins, passes the margin, and is under ★★`, () => {
      const l = level(id);
      const p1 = (l.pierSlots as PierSlot[]).find((s) => s.id === 'P1')!;
      expect(p1.cost, 'fixture check: P1 is the deep slot').toBe(3400);
      const d = designFixture(l, `designs/${id}-old-reference.json`);
      expect(d.piers).toEqual(['P1']);
      expect(costOf(l, d)).toBe(OLD_COST[id]);
      const rep = checkReference(l, d);
      expect(rep.passes, `wins: ${rep.message ?? ''}`).toBe(true);
      expect(rep.robust, 'passes the margin').toBe(true);
      expect(costOf(l, d)).toBeLessThanOrEqual(l.stars!.two);
      expect(costOf(l, d)).toBeLessThanOrEqual(l.budget);
    }, 60_000);

    it(`AC-M16-07: ${id}: opening it in the editor keeps P1 bought and charges P1's new price`, () => {
      const l = level(id);
      const e = new Editor(l);
      e.loadDesign(JSON.stringify(readFixture(`designs/${id}-old-reference.json`)));
      expect(e.isPierBought('P1')).toBe(true);
      expect(e.cost()).toBe(OLD_COST[id]);
    });

    it(`AC-M16-07: ${id}: a joint at a new slot's top stays a free joint until you buy that slot, then attaches to it`, () => {
      const [joint, slotId, x] = FREE_JOINT[id];
      const e = new Editor(level(id));
      e.loadDesign(JSON.stringify(readFixture(`designs/${id}-old-reference.json`)));
      expect(e.design.joints.find((j) => j.id === joint), 'fixture check: the joint is in the design').toMatchObject({ x, y: 0 });
      expect(e.isPierBought(slotId)).toBe(false);
      expect(e.jointsAtPierTop(slotId)).toContain(joint);
      expect(e.buyPier(slotId)).toMatchObject({ ok: true });
      expect(e.design.joints.some((j) => j.id === joint), 'attached to the pier when you buy it').toBe(false);
    });
  }
});

describe('AC-M16-08: the words match the new rivers', () => {
  const OLD_PHRASES = ['$1,500', '$3,000', 'halves the span'];
  const textsOf = (l: LevelSpec) => [l.description ?? '', ...(l.hints?.text ?? []), l.why ?? ''];

  for (const id of ['river-crossing', 'heavy-river'] as const) {
    it(`AC-M16-08: ${id}: the texts are there, say nothing of the old prices, and every dollar amount is a slot's price`, () => {
      const l = level(id);
      const texts = textsOf(l);
      expect(texts.every((t) => t.length > 0), 'a description, two hints and a why').toBe(true);
      expect(l.hints?.text).toHaveLength(2);
      for (const t of texts) for (const old of OLD_PHRASES) expect(t, `"${old}"`).not.toContain(old);
      const prices = new Set((l.pierSlots as PierSlot[]).map((s) => `$${s.cost.toLocaleString('en-US')}`));
      // Revised 2026-12-16 (M16a build; the user agreed): an amount ends on a digit, so a comma after it ("costs $2,150, not $3,400") isn't part of it.
      const amounts = texts.flatMap((t) => t.match(/\$\d(?:[\d,]*\d)?/g) ?? []);
      for (const a of amounts) expect(prices.has(a), `${a} is a slot price (${[...prices].join(', ')})`).toBe(true);
      expect(texts.join(' '), 'the description or a hint mentions depth').toMatch(/deep|shallow/i);
    });
  }

  it('AC-M16-08: each "why" names the reference\'s number of piers: "The pier" on River crossing, "Two piers" on Heavy river', () => {
    expect(level('river-crossing').why).toContain('The pier');
    expect(level('heavy-river').why).toContain('Two piers');
  });

  it('AC-M16-08: River crossing\'s why names the side of the reference\'s pier (P2: the left bank)', () => {
    const w = level('river-crossing').why!;
    expect(w).toMatch(/left bank/);
    expect(w).not.toMatch(/right bank/);
  });
});

describe('AC-M16-08: the wrong first attempts (AC-M11-13), as explicit designs', () => {
  const CASES: [RiverId, string][] = [
    ['river-crossing', 'buckling'],
    ['heavy-river', 'bottom-chord-tension'],
  ];
  for (const [id, rule] of CASES) {
    it(`AC-M16-08: ${id}: the fixture buys no pier, fails on the level, and gets the ${rule} card`, () => {
      const l = level(id);
      const fx = readFixture<{ level: string; rule: string; design?: unknown }>(`wrong/${id}.json`);
      expect([fx.level, fx.rule, fx.design !== undefined]).toEqual([id, rule, true]);
      const design = parseDesign(JSON.stringify(fx.design), { anchorIds: [...l.anchors, ...(l.pierSlots ?? [])].map((a) => a.id) });
      expect(design.members.length, 'fixture check: the attempt has members').toBeGreaterThan(0);
      expect(design.piers ?? [], 'no pier').toEqual([]);
      const played = playOut(l, design);
      expect(played.result.outcome, 'fixture check: the attempt fails on the real level').toBe('lose');
      const d = diagnose({ level: l, design, result: played.result, vehicles: played.vehicles });
      expect(d.rule, JSON.stringify(played.result.failure ?? played.result.reason)).toBe(rule);
    });
  }
});
