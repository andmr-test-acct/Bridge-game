// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. Heavy river's and River crossing's wrong attempts are today's recipes (tests/fixtures/m16/before-wrong/), so every frame and member ID in this file is unchanged.
// M14b acceptance, breaks and soil-anchor pull-outs (AC-M14-13): effectsAt on every level's wrong attempt (played out, with its
// play-on) and on made-up runs. Logic only; docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects".
//
// Contract (tests/support/hook-m14b.ts has the full list; tests/acceptance/m14/support/effects-run.ts assembles the `run` and `view`):
//   src/render/effects.ts  effectsAt(run, frame, view): Effect[]  (pure; an effect is alive while age < duration).
// Meanings the tests fix: the first frame a member is `broken` (a soil anchor `released`) in the frames is the effect's startFrame;
// `source` is the member or anchor ID; a break's `at` is the member's midpoint on that frame; the anchor puff's colours include its bank's
// `fill` (sceneryOf's banks). A roller that slides off its bearing is `released` too and gets no puff. Last crossing's wrong attempt has
// A1, A2 and M8 first shown on frame 1 (probed here again, 2026-12-07); frame 0 is before the first step.
import { describe, expect, it } from 'vitest';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { effectsAt } from '../../../../src/render/effects';
import { sceneryOf } from '../../../../src/render/scenery';
import type { Effect } from '../../../support/hook-m14b';
import { PUFF_COLOUR, SPLINTER_COLOUR } from '../../../support/hook-m14b';
import { effectRunOf, playOut, synthRun, viewFor, type Played } from '../../../acceptance/m14/support/effects-run';
import { byId } from '../../../support/level-ids';
import { wrongDesign } from '../../../support/wrong-attempts';
import { wrongAttemptBefore as wrongAttempt } from '../../../support/m16-frozen';

const lower = (cs: string[]) => cs.map((c) => c.toLowerCase());
const cache = new Map<string, Played>();
function wrong(id: string): Played {
  if (!cache.has(id)) {
    const level = byId(LEVELS, id);
    const p = playOut(level, wrongDesign(level, wrongAttempt(id)));
    expect(p.won, `fixture check: ${id}'s wrong attempt loses`).toBe(false);
    cache.set(id, p);
  }
  return cache.get(id)!;
}
const at = (id: string, frame: number): Effect[] => {
  const p = wrong(id);
  const v = viewFor(p.level);
  return effectsAt(effectRunOf(p, v), frame, v);
};
/** The first frame each member is broken and each support is released, read straight from the frames. */
function firstFlags(p: Played) {
  const run = effectRunOf(p, viewFor(p.level));
  const broken = new Map<string, number>();
  const released = new Map<string, number>();
  p.frames.forEach((f, k) => {
    f.broken.forEach((b, i) => b && !broken.has(run.members[i].id) && broken.set(run.members[i].id, k));
    f.released.forEach((b, i) => b && !released.has(run.supports[i].id) && released.set(run.supports[i].id, k));
  });
  return { run, broken, released };
}

describe('AC-M14-13: a member break throws splinters', () => {
  it('AC-M14-13: Heavy river’s wrong attempt: at frame 141 a break from M18 (6 to 10 splinters in #8d6e63, a cream puff), at the member’s midpoint, gone by frame 177', () => {
    const p = wrong('heavy-river');
    const v = viewFor(p.level);
    const run = effectRunOf(p, v);
    expect(effectsAt(run, 140, v).filter((e) => e.kind === 'break'), 'nothing before the first break').toEqual([]);
    const e = effectsAt(run, 141, v).find((q) => q.kind === 'break' && q.source === 'M18');
    expect(e, 'a break from M18').toBeDefined();
    expect(e!.startFrame).toBe(141);
    expect(e!.age).toBeCloseTo(0, 9);
    expect(e!.duration).toBeCloseTo(0.6, 9);
    expect(e!.particles, 'splinters').toBeGreaterThanOrEqual(6);
    expect(e!.particles).toBeLessThanOrEqual(10);
    expect(lower(e!.colours)).toEqual(expect.arrayContaining([SPLINTER_COLOUR, PUFF_COLOUR]));
    const m = run.members.find((q) => q.id === 'M18')!;
    const pos = (id: string) => {
      const i = run.nodes.indexOf(id);
      return { x: p.frames[141].joints[2 * i], y: p.frames[141].joints[2 * i + 1] };
    };
    const mid = { x: (pos(m.a).x + pos(m.b).x) / 2, y: (pos(m.a).y + pos(m.b).y) / 2 };
    expect(Math.hypot(e!.at.x - mid.x, e!.at.y - mid.y), 'at the member’s midpoint').toBeLessThanOrEqual(0.01);
    expect(effectsAt(run, 141 + 35, v).some((q) => q.kind === 'break' && q.source === 'M18'), 'still alive at 0.58 s').toBe(true);
    expect(effectsAt(run, 141 + 36, v).some((q) => q.kind === 'break' && q.source === 'M18'), 'gone at 0.6 s').toBe(false);
    // Frame 144: M1, M2 and M5 break together, and M18's is still alive: none is dropped.
    const at144 = effectsAt(run, 144, v).filter((q) => q.kind === 'break');
    expect(at144.map((q) => q.source).sort()).toEqual(['M1', 'M18', 'M2', 'M5']);
  });

  it('AC-M14-13: on every wrong attempt each member’s first broken frame has exactly one break effect with 6 to 10 splinters, and no other break effect ever starts', () => {
    let total = 0;
    for (const level of LEVELS) {
      const p = wrong(level.id);
      const { run, broken } = firstFlags(p);
      const v = viewFor(level);
      const seen = new Map<string, number>();
      for (let f = 0; f <= p.lastFrame; f += 1) {
        for (const e of effectsAt(run, f, v)) {
          if (e.kind !== 'break') continue;
          expect(e.startFrame, `${level.id}: ${e.source} is alive on frame ${f}, so it has started`).toBeLessThanOrEqual(f);
          if (e.startFrame === f) {
            expect(seen.has(e.source), `${level.id}: ${e.source} starts once`).toBe(false);
            seen.set(e.source, f);
            expect(e.particles, `${level.id}: ${e.source} splinters`).toBeGreaterThanOrEqual(6); // no bundled level reaches 16 alive (probed: most 14)
            expect(e.particles, `${level.id}: ${e.source} splinters`).toBeLessThanOrEqual(10);
          }
        }
      }
      expect([...seen.entries()].sort(), `${level.id}: breaks start on the frame the member is first broken (never dropped)`).toEqual([...broken.entries()].sort());
      total += broken.size;
    }
    expect(total, 'fixture check: the wrong attempts between them break many members (probed: 61)').toBeGreaterThan(40);
  }, 30_000);

  it('AC-M14-13: with 16 or more break and anchor effects alive a new break draws 3 splinters, and is not dropped', () => {
    const ids = Array.from({ length: 16 }, (_, i) => `M${i + 1}`);
    const nodes: Record<string, { x: number; y: number }> = {};
    const members = [...ids, 'LATE', 'EARLY'].map((id, i) => {
      nodes[`${id}a`] = { x: i * 2, y: 0 };
      nodes[`${id}b`] = { x: i * 2 + 1, y: 0 };
      return { id, a: `${id}a`, b: `${id}b`, brokenAt: id === 'LATE' ? 20 : id === 'EARLY' ? 5 : 10 };
    });
    const run = synthRun({ frameCount: 60, nodes, members });
    const p = byId(LEVELS, 'first-crossing');
    const v = viewFor(p);
    const at10 = effectsAt(run, 10, v).filter((e) => e.kind === 'break');
    expect(at10.length, 'every break on frame 10 has its effect (plus the one from frame 5)').toBe(17);
    const at20 = effectsAt(run, 20, v).filter((e) => e.kind === 'break');
    const late = at20.find((e) => e.source === 'LATE');
    expect(late, 'the 18th break is drawn').toBeDefined();
    expect(late!.particles, '17 are alive already: 3 splinters').toBe(3);
    expect(at20.length, 'none dropped: 17 earlier + 1').toBe(18);
    // Control: with few alive, the same break is a full one.
    const few = synthRun({ frameCount: 60, nodes, members: members.filter((m) => m.id === 'LATE') });
    const alone = effectsAt(few, 20, v).find((e) => e.source === 'LATE')!;
    expect(alone.particles).toBeGreaterThanOrEqual(6);
    expect(alone.particles).toBeLessThanOrEqual(10);
  });
});

describe('AC-M14-13: a soil anchor pulling out puffs; a roller sliding off does not', () => {
  it('AC-M14-13: on every wrong attempt each soil anchor’s first released frame has one anchor puff in its bank’s fill (at most 60% alpha), and rock anchors and rollers never puff', () => {
    let soilPuffs = 0;
    let rollers = 0;
    for (const level of LEVELS) {
      const p = wrong(level.id);
      const { run, released } = firstFlags(p);
      const v = viewFor(level);
      const banks = sceneryOf(level, v.camera, { look: 'replay', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false }).banks;
      const soil = new Map<string, string>();
      for (const b of banks) for (const id of b.soilAnchors) soil.set(id, b.fill);
      const started = new Map<string, number>();
      for (let f = 0; f <= p.lastFrame; f++) {
        for (const e of effectsAt(run, f, v)) {
          if (e.kind !== 'anchor-puff') continue;
          expect(soil.has(e.source), `${level.id}: ${e.source} is a soil anchor (a roller sliding off is not a pull-out)`).toBe(true);
          expect(e.alpha, `${level.id}: ${e.source} alpha`).toBeLessThanOrEqual(0.6);
          if (e.startFrame === f) {
            started.set(e.source, f);
            expect(lower(e.colours), `${level.id}: ${e.source} in its bank's fill`).toContain(soil.get(e.source)!.toLowerCase());
          }
        }
      }
      const want = [...released.entries()].filter(([id]) => soil.has(id)).sort();
      expect([...started.entries()].sort(), `${level.id}: soil anchors puff on the frame they are first released`).toEqual(want);
      soilPuffs += want.length;
      rollers += [...released.keys()].filter((id) => !soil.has(id)).length;
    }
    expect(soilPuffs, 'fixture check: Soft ground, Marsh and Last crossing pull out soil anchors (probed: 6)').toBeGreaterThanOrEqual(6);
    expect(rollers, 'fixture check: some rollers are released too (probed: First crossing, Wider gap … A2)').toBeGreaterThan(0);
  }, 30_000);

  it('AC-M14-13: Last crossing’s wrong attempt: nothing on frame 0; on frame 1 a puff from A1 and from A2 and a break from M8; M6 on frame 2 and M1 on frame 11', () => {
    expect(at('last-crossing', 0).filter((e) => e.kind === 'break' || e.kind === 'anchor-puff'), 'frame 0 is before the first step').toEqual([]);
    const f1 = at('last-crossing', 1);
    expect(f1.filter((e) => e.kind === 'anchor-puff').map((e) => e.source).sort()).toEqual(['A1', 'A2']);
    expect(f1.filter((e) => e.kind === 'break').map((e) => [e.source, e.startFrame])).toEqual([['M8', 1]]);
    expect(at('last-crossing', 2).some((e) => e.kind === 'break' && e.source === 'M6' && e.startFrame === 2)).toBe(true);
    expect(at('last-crossing', 11).some((e) => e.kind === 'break' && e.source === 'M1' && e.startFrame === 11)).toBe(true);
  });

  it('AC-M14-13: Wider gap’s wrong attempt at frame 40: the rock roller A2 is released (fixture check) and there is no anchor puff', () => {
    const p = wrong('wider-gap');
    const { run } = firstFlags(p);
    const i = run.supports.findIndex((s) => s.id === 'A2');
    expect(p.frames[40].released[i], 'fixture check: A2 is released on frame 40').toBe(1);
    expect(run.supports[i].soil, 'fixture check: it is not a soil anchor').toBe(false);
    expect(at('wider-gap', 40).filter((e) => e.kind === 'anchor-puff')).toEqual([]);
    expect(at('wider-gap', 1).some((e) => e.kind === 'break' && e.source === 'M21'), 'and Wider gap’s M21 breaks on frame 1').toBe(true);
  });

  it('AC-M14-13: the references break nothing and pull nothing out, so they have no break or anchor puff', () => {
    for (const level of LEVELS) {
      const p = playOut(level, level.reference);
      expect(p.won, `fixture check: ${level.id}'s reference wins`).toBe(true);
      const v = viewFor(level);
      const run = effectRunOf(p, v);
      for (let f = 0; f <= p.lastFrame; f += 20) {
        expect(effectsAt(run, f, v).filter((e) => e.kind === 'break' || e.kind === 'anchor-puff'), `${level.id} frame ${f}`).toEqual([]);
      }
    }
  }, 30_000);
});
