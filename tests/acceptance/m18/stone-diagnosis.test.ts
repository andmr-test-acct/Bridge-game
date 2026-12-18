// M18a2 acceptance: "Stone is weak when pulled", and stone's name in messages (AC-M18-12). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a2) "Material names in messages" and "Diagnosis"; AC-M18-12):
//   memberSentence (src/learning/diagnosis/shared.ts) and failureBanner (src/scoring/banner.ts) name a member's material by
//   MATERIALS[id].name: "Stone member M13 failed in tension …", never "Masonry". No new RuleId; the `generic` rule gains the
//   variants 'stone-pulled' (first failure a stone member in tension; title "Stone is weak when pulled") and 'stone-crushed'
//   (in compression; title "A stone piece was crushed"). bottom-chord-tension doesn't match a stone member.
//   Card text marked "(check in play-test)" is checked loosely here: that it speaks of stone, in everyday words, and never of
//   wood or steel. The wrong attempt is tests/fixtures/levels-wrong/stone-arch.json (expected generic / stone-pulled).
// The "unchanged for the main four" half is stone-cards-unchanged.test.ts.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { diagnose, RULES } from '../../../src/learning/diagnosis';
import { MATERIALS } from '../../../src/core/materials';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { playOut } from '../../support/diagnosis';
import { stoneArch, wrongDesign, referenceDesign } from '../../support/m18-stone';
import { wrongFixture } from '../../support/m18-stone-data';
import { runDesign } from '../../support/validation';

const textOf = (c: { title: string; what: string; why: string; physics: string; fixes: string[] }) => [c.title, c.what, c.why, c.physics, ...c.fixes].join('\n');

function diagnosed(level: LevelSpec, design: Design, result: SimResult, vehicles: { id: string; state: string }[]) {
  return diagnose({ level, design, result, vehicles });
}

/** The wrong attempt's real run, with its first failure replaced by another stone member's. */
function withFailure(member: string, mode: 'tension' | 'compression') {
  const level = stoneArch();
  const design = wrongDesign(level);
  const played = playOut(level, design);
  const f = played.result.failure!;
  const cap = mode === 'tension' ? MATERIALS.masonry.tensionCapacity : MATERIALS.masonry.compressionCapacity;
  const failure = { ...f, memberId: member, material: 'masonry' as const, mode, force: mode === 'tension' ? 1.2 * cap : -1.2 * cap, capacity: cap, utilisation: 1.2, loadCase: 'vehicle' as const, vehicleXRatio: 0.4, time: 2 };
  return { level, design, played, result: { ...played.result, failure } as SimResult };
}

describe('AC-M18-12: the wrong attempt gets "Stone is weak when pulled"', () => {
  it('AC-M18-12: fixture check: the wrong attempt is 35 members (12 road, 23 stone), loses, and its first failure is stone member M13 in tension under its own weight', () => {
    const level = stoneArch();
    const design = wrongDesign(level);
    expect(design.members.length).toBe(35);
    expect(design.members.filter((m) => m.material === 'road').length).toBe(12);
    expect(design.members.filter((m) => m.material === 'masonry').length).toBe(23);
    const { result } = playOut(level, design);
    expect(result.outcome).toBe('lose');
    expect(result.failure).toMatchObject({ memberId: 'M13', material: 'masonry', mode: 'tension', loadCase: 'self-weight' });
    expect(wrongFixture()).toMatchObject({ level: 'stone-arch', rule: 'generic', variant: 'stone-pulled' });
  });

  it('AC-M18-12: the card is generic / stone-pulled, titled "Stone is weak when pulled"; no new rule joins the list or moves in it', () => {
    const level = stoneArch();
    const { result, vehicles } = playOut(level, wrongDesign(level));
    const d = diagnosed(level, wrongDesign(level), result, vehicles);
    expect(d.rule).toBe('generic');
    expect(d.variant).toBe('stone-pulled');
    expect(d.card.title).toBe('Stone is weak when pulled');
    expect(RULES.map((r) => r.id)).toEqual(['mechanism', 'vehicle-left-road', 'anchor-pullout', 'cable-slack-collapse', 'buckling', 'bottom-chord-tension', 'deck-overload', 'vehicle-stalled', 'generic']);
  });

  it('AC-M18-12: "what happened" is today’s sentence with "Stone member", never "Masonry"; the banner says it too', () => {
    const level = stoneArch();
    const { result, vehicles } = playOut(level, wrongDesign(level));
    const d = diagnosed(level, wrongDesign(level), result, vehicles);
    expect(d.card.what).toMatch(/^Stone member M13 failed in tension at \d+% of its capacity \(\d+(\.\d)? kN against \d+(\.\d)? kN\) under the bridge's own weight, before the [a-z -]+ reached the bridge\./);
    expect(d.card.what).toContain(`against ${MATERIALS.masonry.tensionCapacity.toFixed(1)} kN`);
    const banner = runDesign(level, wrongDesign(level)).banner;
    expect(banner, 'fixture check: a banner').not.toBeNull();
    expect(banner).toMatch(/^Stone member M13 failed in tension at \d+% of capacity/);
    for (const t of [d.card.what, banner!]) expect(t).not.toMatch(/masonry/i);
  });

  it('AC-M18-12: the card’s why, physics and fixes speak of stone and an arch; none mentions wood or steel; See it is the failed member, as for generic today', () => {
    const level = stoneArch();
    const { result, vehicles } = playOut(level, wrongDesign(level));
    const d = diagnosed(level, wrongDesign(level), result, vehicles);
    expect(d.card.why.toLowerCase()).toContain('stone');
    expect(d.card.physics.toLowerCase()).toMatch(/compression/);
    expect(d.card.physics.toLowerCase()).toMatch(/tension/);
    expect(d.card.fixes.length).toBeGreaterThanOrEqual(2);
    expect(d.card.fixes.join(' ').toLowerCase()).toContain('arch');
    expect(textOf(d.card), 'no wood or steel anywhere on a stone card').not.toMatch(/\b(wood|wooden|steel)\b/i);
    expect(d.seeIt).toMatchObject({ kind: 'analysis', focus: { kind: 'member', ids: ['M13'] } });
  });

  it('AC-M18-12: a stone bottom chord (M33, the mid-span chord) gets "Stone is weak when pulled", not "make the truss deeper … use steel": bottom-chord-tension doesn’t match stone', () => {
    const { level, design, played, result } = withFailure('M33', 'tension');
    const rule = RULES.find((r) => r.id === 'bottom-chord-tension')!;
    expect(rule, 'the rule is still in the list').toBeDefined();
    const d = diagnosed(level, design, result, played.vehicles);
    expect(d.rule).toBe('generic');
    expect(d.variant).toBe('stone-pulled');
    expect(d.card.title).toBe('Stone is weak when pulled');
    expect(textOf(d.card)).not.toMatch(/\b(wood|wooden|steel)\b/i);
    expect(d.card.title).not.toBe('The bottom chord was pulled apart');
  });
});

describe('AC-M18-12: "A stone piece was crushed"', () => {
  it('AC-M18-12: a stone member crushed in compression gives generic / stone-crushed, titled "A stone piece was crushed", named "Stone member"; no wood or steel', () => {
    const { level, design, played, result } = withFailure('M14', 'compression');
    expect(result.failure).toMatchObject({ memberId: 'M14', material: 'masonry', mode: 'compression' });
    const d = diagnosed(level, design, result, played.vehicles);
    expect(d.rule).toBe('generic');
    expect(d.variant).toBe('stone-crushed');
    expect(d.card.title).toBe('A stone piece was crushed');
    expect(d.card.what).toMatch(/^Stone member M14 failed in compression at 120% of its capacity/);
    expect(d.card.what).not.toMatch(/masonry/i);
    expect(d.card.why.toLowerCase()).toContain('squeezed');
    expect(d.card.fixes.length).toBeGreaterThanOrEqual(2);
    expect(d.card.fixes.join(' ').toLowerCase()).toMatch(/deeper|share/);
    expect(textOf(d.card)).not.toMatch(/\b(wood|wooden|steel)\b/i);
  });

  it('AC-M18-12: a stone failure that isn’t the first failure (the reference passes) gives no stone card; a road failure on the arch keeps the road’s own card', () => {
    const level = stoneArch();
    const design = referenceDesign(level);
    const played = playOut(level, design);
    expect(played.result.outcome, 'fixture check: the reference passes').toBe('win');
    const failure = { ...(withFailure('M14', 'tension').result.failure!), memberId: 'M5', material: 'road' as const, mode: 'compression' as const, capacity: 100, force: -120, utilisation: 1.2 };
    const d = diagnosed(level, design, { ...played.result, outcome: 'lose', reason: 'vehicle_fell', failure } as SimResult, played.vehicles);
    expect(d.variant === 'stone-pulled' || d.variant === 'stone-crushed', 'only a stone member brings a stone variant').toBe(false);
    expect(d.card.what).toMatch(/^Road member M5/);
  });
});
