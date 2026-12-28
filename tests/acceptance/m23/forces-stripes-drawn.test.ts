// Stripes mean near its limit (AC-M23-66), as data: which pieces have them in the test, the replay, the result's scene, Help me fix it and Force
// Analysis, and that they can be seen. As drawn: forces-stripes-scene.spec.ts. Contract: support/forces.ts, slice A. It needs nothing of slice B.
import { describe, expect, it, vi } from 'vitest';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { analysisColour } from '../../../src/render/analysis-colours';
import { contrastRatio } from '../../../src/render/looks';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { at, drawn, HUNG, HUNG_LEVEL, LEVELS, levelOf, STEEL, wood, wrong, type NearMember } from './support/forces';
import { run } from './support/game';

const near = (m: NearMember) => m.nearLimit !== null;
/** White at this strength over a colour. */
const over = (under: string, white: string, alpha: number) => {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [u, w] = [rgb(under), rgb(white)];
  return `#${u.map((c, i) => Math.round(c + (w[i] - c) * alpha).toString(16).padStart(2, '0')).join('')}`;
};
/** The mark on a piece near its limit: white, 85%, across it, or along a cable; in place of the material's own marks. */
function expectMarked(m: NearMember, where: string) {
  expect(m.nearLimit, where).toMatchObject({ kind: m.material === 'cable' ? 'dashes' : 'stripes', alpha: 0.85 });
  expect(m.nearLimit!.colour.toLowerCase(), where).toMatch(/^#fff(fff)?$/);
  expect([m.pattern, m.detail], `${where}: not the material's own marks too`).toEqual([null, []]);
}
const expectPlain = (m: NearMember, where: string) => {
  expect(m.nearLimit, where).toBeNull();
  expect(m.pattern, `${where}: the material's own marks stay`).not.toBeNull();
};

describe('AC-M23-66: in the test, the replay and the result', () => {
  it('AC-M23-66: exactly over 90%: not at 60, 89.9 or 90%, from a hair over 90 to far past 100; the colours and their limits are as they were', () => {
    const { game } = at();
    game.editor.restore(structuredClone(wood) as never);
    game.startTest();
    const { sim } = game.test!;
    const real = sim.member.bind(sim);
    let u = 0;
    vi.spyOn(sim, 'member').mockImplementation((id: string) => ({ ...real(id), utilisation: u, broken: false }));
    for (const [share, band] of [[0, 'ok'], [0.5999, 'ok'], [0.6, 'warn'], [0.899, 'warn'], [0.9, 'warn'], [0.9 + 1e-9, 'danger'], [0.95, 'danger'], [1, 'danger'], [1.32, 'danger'], [5, 'danger']] as const) {
      u = share;
      for (const m of drawn(game)) {
        expect(m.fill, `${share}`).toBe(STRESS_COLOURS[band]);
        if (band === 'danger') expectMarked(m, `${share}`);
        else expectPlain(m, `${share}`);
      }
    }
  });

  it('AC-M23-66: over a whole fall, frame by frame, forwards and backwards in the replay: striped exactly when it’s red, and never once broken', () => {
    const { game } = at();
    run(game, wood);
    game.openReplay();
    const { player } = game.replay!;
    let [striped, broken] = [0, 0];
    const look = (k: number) => {
      player.seek(k);
      for (const m of drawn(game)) {
        const { utilisation, broken: b } = player.sim.member(m.id!);
        expect(near(m), `frame ${k}, ${m.id}`).toBe(!b && utilisation > 0.9);
        expect(near(m), `frame ${k}, ${m.id}: red`).toBe(m.fill === STRESS_COLOURS.danger);
        if (near(m)) striped++;
        if (b) broken++;
      }
      return JSON.stringify(drawn(game).map((m) => [m.id, m.nearLimit]));
    };
    const frames = Array.from({ length: player.lastFrame }, (_, i) => i);
    const there = frames.map(look);
    expect([striped > 5, broken > 20], 'fixture check: both were seen').toEqual([true, true]);
    expect([...frames].reverse().map(look).reverse(), 'the same going back').toEqual(there);
  });

  it('AC-M23-66: the result’s scene and every step of Help me fix it show them, on the pieces that are red there', () => {
    const { game } = at();
    run(game, wood);
    game.resultScene!.work();
    const reds = () => drawn(game).filter((m) => m.fill === STRESS_COLOURS.danger).map((m) => m.id);
    const at90 = reds();
    expect(at90, 'fixture check: three are red at that moment').toHaveLength(3);
    const check = (where: string) => {
      for (const m of drawn(game)) if (at90.includes(m.id)) expectMarked(m, `${where}: ${m.id}`);
      else expectPlain(m, `${where}: ${m.id}`);
    };
    check('the result');
    for (const step of ['try', 'where', 'why'] as const) {
      game.showFix(step);
      check(step);
    }
  });

  it('AC-M23-66: stone, road and wood, on every level’s wrong attempt: at each of 40 moments of the test, the red ones and no others', () => {
    const seen = new Set<string>();
    for (const l of LEVELS) {
      const { game } = at(l.id);
      run(game, wrong(l.id));
      game.openReplay();
      const { player } = game.replay!;
      const reach = Math.min(player.lastFrame, (player.failureFrame ?? 0) + 20);
      for (let i = 0; i <= 40; i++) {
        player.seek((reach * i) / 40);
        for (const m of drawn(game)) {
          const red = m.fill === STRESS_COLOURS.danger;
          expect(near(m), `${l.id}, frame ${player.frame}, ${m.id}`).toBe(red);
          if (!red) continue;
          expectMarked(m, `${l.id}, ${m.id}`);
          seen.add(m.material);
        }
      }
    }
    for (const material of ['road', 'wood', 'masonry']) expect([...seen], 'fixture check').toContain(material);
  });

  it('AC-M23-66: on cable, too thin for stripes, dashes along it: in the test, and in Force Analysis', () => {
    expect(validateLevel(HUNG_LEVEL), 'fixture check: a real level').toEqual([]);
    const { game } = at();
    game.openCustom(loadLevel(HUNG_LEVEL));
    game.editor.restore(structuredClone(HUNG) as never);
    game.analysis.toggle();
    (game.analysis as { setView?: (v: string) => void }).setView?.('all');
    const cables = () => drawn(game).filter((m) => m.material === 'cable');
    expect(cables().map((m) => game.analysis.memberInfo(m.id!)!.utilisation > 1.2), 'fixture check').toEqual([true, true]);
    for (const m of cables()) expectMarked(m, `Force Analysis, ${m.id}`);
    game.startTest();
    const { sim } = game.test!;
    const real = sim.member.bind(sim);
    vi.spyOn(sim, 'member').mockImplementation((id: string) => ({ ...real(id), utilisation: 0.95, broken: false }));
    for (const m of cables()) expectMarked(m, `the test, ${m.id}`);
  });

  it('AC-M23-66: none in plain Build, nor on a piece being placed', () => {
    const { game } = at();
    game.editor.restore(structuredClone(wood) as never);
    game.builder.placing = { from: { x: 0, y: 0 } };
    game.builder.preview = { to: { x: 1, y: 1 }, valid: true };
    const all = drawn(game);
    expect(all.some((m) => m.id === null), 'fixture check: a preview').toBe(true);
    for (const m of all) expectPlain(m, `${m.id}`);
  });
});

describe('AC-M23-66: in Force Analysis', () => {
  it('AC-M23-66: today’s blue and red, Scaled and % of capacity, in each load case: over 90% and no others, whatever the shade', () => {
    let striped = 0;
    const cables = levelOf('cable-stays');
    for (const [id, design] of [[STEEL, wood], ['stone-arch', wrong('stone-arch')], ['cable-stays', cables.reference]] as const) {
      const { game } = at(id);
      game.editor.restore(structuredClone(design) as never);
      game.analysis.toggle();
      // Slice B opens on another view: this one is today's.
      (game.analysis as { setView?: (v: string) => void }).setView?.('all');
      for (const mode of ['capacity', 'scaled'] as const)
        for (const loadCase of ['envelope', 'vehicle', 'self-weight'] as const) {
          game.analysis.setColourMode(mode);
          game.analysis.setLoadCase(loadCase);
          const truth = analyseDesign(levelOf(id), design as never, { loadCase, s: game.analysis.vehiclePosition }).members;
          for (const m of drawn(game)) {
            const { utilisation } = truth[m.id!];
            const where = `${id}, ${mode}, ${loadCase}, ${m.id}`;
            expect(near(m), where).toBe(utilisation > 0.9);
            if (near(m)) {
              expectMarked(m, where);
              striped++;
            }
            expect(m.fill, `${where}: its colour is today's`).toBe(game.analysis.memberInfo(m.id!)!.colour);
          }
        }
    }
    expect(striped, 'fixture check').toBeGreaterThan(20);
    // A light bridge in Scaled: its darkest piece is nowhere near its limit.
    const { game } = at('first-crossing');
    game.editor.restore(structuredClone(levelOf('first-crossing').reference) as never);
    game.analysis.toggle();
    (game.analysis as { setView?: (v: string) => void }).setView?.('all');
    game.analysis.setColourMode('scaled');
    game.analysis.setLoadCase('self-weight');
    expect(game.analysis.maxUtilisation, 'fixture check').toBeLessThan(0.5);
    for (const m of drawn(game)) expectPlain(m, `scaled, ${m.id}`);
  });
});

describe('AC-M23-66: they can be seen', () => {
  it('AC-M23-66: at least 3 to 1 against every colour they sit on: the test’s red, and every stretched and squeezed shade over 90%', () => {
    const { game } = at();
    run(game, wood);
    game.resultScene!.work();
    const { colour, alpha } = drawn(game).find(near)!.nearLimit!;
    const contrast = (under: string) => contrastRatio(over(under, colour, alpha), under);
    expect(contrast(STRESS_COLOURS.danger)).toBeGreaterThan(3);
    for (const state of ['tension', 'compression'] as const)
      for (let u = 0.9; u < 3; u += 0.01) for (const max of [u, 1, 3]) expect(contrast(analysisColour(state, u, max)), `${state} at ${u.toFixed(2)}`).toBeGreaterThan(3);
    expect(contrastRatio(over(STRESS_COLOURS.danger, '#ffffff', 0.72), STRESS_COLOURS.danger), 'fixture check: 72% wasn’t enough').toBeLessThan(3);
  });
});
