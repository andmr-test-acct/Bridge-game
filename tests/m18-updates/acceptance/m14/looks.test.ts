// Revised 2026-12-18 for M18a2 (AC-M14-01, AC-M14-08): the four-row tables loop over MAIN_MATERIAL_IDS (stone's look and contrast are tested in tests/acceptance/m18/stone-look.test.ts). Changed lines end with "M18a2 revision". Needs MAIN_MATERIAL_IDS.
// M14a acceptance, the numbers behind the look: materials (AC-M14-01), widths and picking (AC-M14-02) and the guide's
// colours (AC-M14-08). Logic only; docs/acceptance/M14-visual-polish.md, "M14a: the bridge's new look".
//
// Contract (new module src/render/looks.ts, DOM-free; the full list is in tests/support/hook-m14.ts):
//   INK '#1e1b2e', OUTLINE_PX 2.5, MEMBER_SCALE 1.15
//   MATERIAL_LOOKS: Record<MaterialId, { fill, details: Record<string, string>, widthM, minPx, capPx, pattern }>
//   memberWidthPx(material, zoom)  = clamp(widthM × 1.15 × zoom, minPx, capPx)   (the fill's width, CSS px)
//   memberPickPx(material, zoom, pointer) = max(snapRadii(pointer).member, (memberWidthPx + 5) / 2)
//   jointRadiusPx(zoom) = clamp(0.12 × zoom, 8, 12);  anchorSizePx(zoom) = clamp(0.34 × zoom, 9, 24)
//   guideColour(material): '#7a8090' for road, else MATERIAL_LOOKS[material].fill
//   contrastRatio(a, b) (WCAG 2) and deltaE2000(a, b) (CIEDE2000) on '#rrggbb'
// The Select tool's member pick (Builder, src/ui/builder.ts) uses memberPickPx with zoom = 1 / pxToWorld.
// overlayShapes(...).members[].colour uses guideColour (AC-M14-08).
import { describe, expect, it } from 'vitest';
import { MAIN_MATERIAL_IDS, MATERIAL_IDS, MATERIALS, type MaterialId } from '../../../../src/core/materials'; // M18a2 revision
import { Game } from '../../../../src/game';
import { LEVELS } from '../../../../src/levels';
import { Camera } from '../../../../src/render/camera';
import {
  anchorSizePx,
  contrastRatio,
  deltaE2000,
  guideColour,
  INK,
  jointRadiusPx,
  MATERIAL_LOOKS,
  MEMBER_SCALE,
  memberPickPx,
  memberWidthPx,
  OUTLINE_PX,
} from '../../../../src/render/looks';
import { GUIDE_OUTLINE, overlayShapes } from '../../../../src/render/solution-overlay';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../../src/render/stress-colours';
import { PROGRESS_KEY, Progress } from '../../../../src/storage/progress';
import { snapRadii } from '../../../../src/ui/builder';
import { byId } from '../../../support/level-ids';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ZOOMS = [5, 17.8, 50, 61.4, 100, 400];

// ---- AC-M14-01 ----

describe('AC-M14-01: each material has a look of its own', () => {
  it('AC-M14-01: MATERIAL_LOOKS holds exactly the table: fill, details, width in metres, minimum, cap and pattern', () => {
    expect(INK).toBe('#1e1b2e');
    expect(OUTLINE_PX).toBe(2.5);
    expect(MEMBER_SCALE).toBe(1.15);
    expect(Object.keys(MATERIAL_LOOKS).sort()).toEqual([...MATERIAL_IDS].sort());
    const table: Record<(typeof MAIN_MATERIAL_IDS)[number], { fill: string; details: string[]; widthM: number; minPx: number; capPx: number; pattern: string }> = { // M18a2 revision
      road: { fill: '#3a3d4a', details: ['#5a5f6b', '#ffffff'], widthM: 0.34, minPx: 4.5, capPx: 24, pattern: 'road-dashes' },
      wood: { fill: '#e39a4a', details: ['#b06f2e', '#f0b878'], widthM: 0.2, minPx: 4.5, capPx: 16, pattern: 'grain' },
      steel: { fill: '#8fb0d8', details: ['#4f6d92', '#e6eef8'], widthM: 0.24, minPx: 4.5, capPx: 16, pattern: 'flanges' },
      cable: { fill: '#d0d6de', details: ['#5d6673'], widthM: 0.075, minPx: 3, capPx: 6, pattern: 'ticks' },
    };
    for (const id of MAIN_MATERIAL_IDS) { // M18a2 revision: the table has the four main materials; stone's row is tested in tests/acceptance/m18/stone-look.test.ts
      const look = MATERIAL_LOOKS[id];
      const want = table[id];
      expect(look.fill.toLowerCase(), `${id} fill`).toBe(want.fill);
      expect(Object.values<string>(look.details).map((c) => c.toLowerCase()).sort(), `${id} detail colours`).toEqual([...want.details].sort());
      expect([look.widthM, look.minPx, look.capPx, look.pattern], `${id} width, min, cap, pattern`).toEqual([want.widthM, want.minPx, want.capPx, want.pattern]);
    }
  });

  it('AC-M14-01: MATERIALS[id].colour equals the new fill, and is still a "#rrggbb" colour (AC-M3-08)', () => {
    for (const id of MATERIAL_IDS) {
      expect(MATERIALS[id].colour, id).toBe(MATERIAL_LOOKS[id].fill);
      expect(MATERIALS[id].colour, id).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('AC-M14-01 (rule C2): every stress colour and the broken colour has contrast of at least 3.0 against ink, read from the palette', () => {
    const palette = { ...STRESS_COLOURS, broken: BROKEN_COLOUR };
    expect(Object.keys(palette).sort()).toEqual(['broken', 'danger', 'ok', 'warn']);
    for (const [name, colour] of Object.entries(palette)) {
      expect(contrastRatio(colour, INK), `${name} ${colour} against ink`).toBeGreaterThanOrEqual(3.0);
    }
  });

  it('AC-M14-01: contrastRatio is the WCAG 2 formula (black on white 21:1; the probed pairs)', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 6);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 6);
    expect(contrastRatio('#5a2d82', '#5a2d82')).toBeCloseTo(1, 6);
    // Probed 2026-12-01 (scratch contrast.ts): stress colours against ink.
    const probed: [string, number][] = [
      [STRESS_COLOURS.ok, 5.08],
      [STRESS_COLOURS.warn, 10.13],
      [STRESS_COLOURS.danger, 3.97],
      [BROKEN_COLOUR, 3.63],
    ];
    for (const [c, r] of probed) expect(Math.abs(contrastRatio(c, INK) - r), c).toBeLessThan(0.006);
    // Against white (the toolbar swatches): road 10.79, wood 2.34, steel 2.24, cable 1.46.
    const white: [MaterialId, number][] = [['road', 10.79], ['wood', 2.34], ['steel', 2.24], ['cable', 1.46]];
    for (const [id, r] of white) expect(Math.abs(contrastRatio(MATERIAL_LOOKS[id].fill, '#ffffff') - r), id).toBeLessThan(0.006);
  });

  it('AC-M14-01: deltaE2000 is CIEDE2000 (zero for equal colours, 100 for black and white, symmetric)', () => {
    expect(deltaE2000('#e53935', '#e53935')).toBeCloseTo(0, 6);
    expect(deltaE2000('#000000', '#ffffff')).toBeCloseTo(100, 1);
    expect(deltaE2000('#e53935', '#43a047')).toBeCloseTo(deltaE2000('#43a047', '#e53935'), 6);
    expect(deltaE2000('#e53935', '#1e1b2e')).toBeGreaterThan(15); // the flag's ink is far from red (AC-M14-07)
    expect(deltaE2000('#e53935', '#e63a36')).toBeLessThan(1); // one step apart in each channel: barely different
  });
});

// ---- AC-M14-02 ----

describe('AC-M14-02: member widths, in metres and capped', () => {
  it('AC-M14-02: memberWidthPx is clamp(widthM × 1.15 × zoom, min, cap) to within 0.01 px, at zoom 5, 17.8, 50, 61.4, 100 and 400', () => {
    for (const id of MATERIAL_IDS) {
      const l = MATERIAL_LOOKS[id];
      for (const z of ZOOMS) expect(Math.abs(memberWidthPx(id, z) - clamp(l.widthM * 1.15 * z, l.minPx, l.capPx)), `${id} at ${z}`).toBeLessThan(0.01);
    }
  });

  it('AC-M14-02: at every zoom from 5 to 400, road ≥ steel ≥ wood ≥ cable', () => {
    for (let z = 5; z <= 400; z += 0.5) {
      const w = (id: MaterialId) => memberWidthPx(id, z);
      expect(w('road'), `road vs steel at ${z}`).toBeGreaterThanOrEqual(w('steel'));
      expect(w('steel'), `steel vs wood at ${z}`).toBeGreaterThanOrEqual(w('wood'));
      expect(w('wood'), `wood vs cable at ${z}`).toBeGreaterThanOrEqual(w('cable'));
    }
  });

  it('AC-M14-02: the probed widths (2026-12-01): minimums at 5, the caps from about 58 (steel), 61 (road) and 70 (wood and cable) px/m', () => {
    const near = (a: number, b: number) => Math.abs(a - b) <= 0.06;
    // At 5 px/m: road 4.5, steel 4.5, wood 4.5, cable 3.0.
    expect([memberWidthPx('road', 5), memberWidthPx('steel', 5), memberWidthPx('wood', 5), memberWidthPx('cable', 5)]).toEqual([4.5, 4.5, 4.5, 3]);
    // At 17.8: 7.0, 4.9, 4.5, 3.0.
    const at178 = [memberWidthPx('road', 17.8), memberWidthPx('steel', 17.8), memberWidthPx('wood', 17.8), memberWidthPx('cable', 17.8)];
    expect(at178.every((v, i) => near(v, [7.0, 4.9, 4.5, 3.0][i])), String(at178)).toBe(true);
    // At 50: 19.6, 13.8, 11.5, 4.3.
    const at50 = [memberWidthPx('road', 50), memberWidthPx('steel', 50), memberWidthPx('wood', 50), memberWidthPx('cable', 50)];
    expect(at50.every((v, i) => near(v, [19.6, 13.8, 11.5, 4.3][i])), String(at50)).toBe(true);
    // At 61.4: road 24 (cap), steel 16 (cap), wood 14.1, cable 5.3; wood and cable reach their caps by 69.6.
    const at614 = [memberWidthPx('road', 61.4), memberWidthPx('steel', 61.4), memberWidthPx('wood', 61.4), memberWidthPx('cable', 61.4)];
    expect(at614.every((v, i) => near(v, [24, 16, 14.1, 5.3][i])), String(at614)).toBe(true);
    for (const id of MATERIAL_IDS) {
      expect(memberWidthPx(id, 400), `${id} stays at its cap: zooming in makes members longer, not thicker`).toBe(MATERIAL_LOOKS[id].capPx);
      expect(memberWidthPx(id, 100)).toBe(MATERIAL_LOOKS[id].capPx);
    }
  });

  it('AC-M14-02: at the zooms the framing gives (17.8 to 67.6 px/m), road > steel > wood > cable, strictly', () => {
    // The default zoom of each level is read from the app in look.spec.ts; this covers the whole range the probes saw.
    for (let z = 17.8; z <= 67.6; z += 0.1) {
      const w = (id: MaterialId) => memberWidthPx(id, z);
      expect([w('road') > w('steel'), w('steel') > w('wood'), w('wood') > w('cable')], `at ${z}`).toEqual([true, true, true]);
    }
  });
});

describe('AC-M14-02: picking a member (decision 2, question 1)', () => {
  it('AC-M14-02: memberPickPx is max(snapRadii.member, (width + 5) / 2): mouse road 12.3 px at 50 px/m and 14.5 at the cap; wood 8.25; never under 8', () => {
    expect(Math.abs(memberPickPx('road', 50, 'mouse') - 12.3)).toBeLessThan(0.05);
    expect(memberPickPx('road', 100, 'mouse')).toBeCloseTo(14.5, 9);
    expect(memberPickPx('road', 400, 'mouse')).toBeCloseTo(14.5, 9);
    expect(memberPickPx('wood', 50, 'mouse')).toBeCloseTo(8.25, 9);
    for (const id of MATERIAL_IDS) {
      for (const z of ZOOMS) {
        expect(memberPickPx(id, z, 'mouse'), `${id} at ${z}`).toBeCloseTo(Math.max(snapRadii('mouse').member, (memberWidthPx(id, z) + OUTLINE_PX * 2) / 2), 9);
        expect(memberPickPx(id, z, 'mouse')).toBeGreaterThanOrEqual(8);
      }
    }
  });

  it('AC-M14-02: for touch the pick radius is 20 px for every material at every zoom', () => {
    for (const id of MATERIAL_IDS) for (const z of ZOOMS) expect(memberPickPx(id, z, 'touch'), `${id} at ${z}`).toBe(20);
  });

  /** heavy-river with a 2 m member of `material` from A1, so its middle is 50 px from either joint at 50 px/m. */
  function sceneWith(material: MaterialId) {
    const game = new Game(byId(LEVELS, 'heavy-river'));
    expect(game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, material).ok, `a 2 m ${material} member from A1`).toBe(true);
    game.builder.setTool('select');
    return { game, id: game.editor.design.members[0].id };
  }
  /** Press `px` screen pixels from the middle of the member (above it) and report what is selected. */
  function pressAt(material: MaterialId, zoom: number, px: number, pointerType: 'mouse' | 'touch') {
    const { game, id } = sceneWith(material);
    game.builder.pointerDown({ world: { x: 1, y: px / zoom }, pxToWorld: 1 / zoom, pointerType });
    game.builder.pointerUp({ world: { x: 1, y: px / zoom }, pxToWorld: 1 / zoom, pointerType });
    return { selection: game.builder.selection, id };
  }

  const press = (game: Game, world: { x: number; y: number }) => {
    game.builder.pointerDown({ world, pxToWorld: 0.02 });
    game.builder.pointerUp({ world, pxToWorld: 0.02 });
  };

  it('AC-M14-02: the Select tool picks a road with a mouse 12 px from its middle at 50 px/m but not 13 px; wood 8 px but not 9', () => {
    expect(pressAt('road', 50, 12, 'mouse').selection).toEqual({ kind: 'member', id: 'M1' });
    expect(pressAt('road', 50, 13, 'mouse').selection).toBeNull();
    expect(pressAt('wood', 50, 8, 'mouse').selection).toEqual({ kind: 'member', id: 'M1' });
    expect(pressAt('wood', 50, 9, 'mouse').selection).toBeNull();
    expect(pressAt('cable', 50, 8, 'mouse').selection, 'a thin cable is still picked within the 8 px minimum').toEqual({ kind: 'member', id: 'M1' });
    expect(pressAt('cable', 50, 9, 'mouse').selection).toBeNull();
  });

  it('AC-M14-02: at the cap (100 px/m) a road is picked 14 px away with a mouse, not 15', () => {
    expect(pressAt('road', 100, 14, 'mouse').selection).toEqual({ kind: 'member', id: 'M1' });
    expect(pressAt('road', 100, 15, 'mouse').selection).toBeNull();
  });

  it('AC-M14-02: with a finger every material is picked 19 px away and none 21 px away', () => {
    for (const material of ['road', 'wood', 'steel', 'cable'] as const) {
      expect(pressAt(material, 50, 19, 'touch').selection, `${material} at 19 px`).toEqual({ kind: 'member', id: 'M1' });
      expect(pressAt(material, 50, 21, 'touch').selection, `${material} at 21 px`).toBeNull();
    }
  });

  it('AC-M14-02: a joint within its radius still wins over a member, and of several members the nearest wins', () => {
    const { game } = sceneWith('road');
    // 6 px from joint J1 at (2, 0), which is on the road: the joint wins.
    press(game, { x: 2 - 0.06 * 2, y: 0.06 });
    expect(game.builder.selection?.kind).toBe('joint');
    // A wood member 0.36 m below the road (18 px at 50 px/m), overlapping it in x. Press 12 px below the road: that is
    // 12 px from the road (inside its 12.3) and 6 px from the wood (inside its 8.25), so the wood is nearer.
    const g = sceneWith('road').game;
    expect(g.editor.addMember({ x: 0.5, y: -0.36 }, { x: 2.5, y: -0.36 }, 'wood').ok).toBe(true);
    g.builder.setTool('select');
    press(g, { x: 1.5, y: -0.24 });
    expect(g.builder.selection, 'both are in range; the wood is nearer').toEqual({ kind: 'member', id: 'M2' });
    press(g, { x: 1.5, y: -0.12 });
    expect(g.builder.selection, 'the road is nearer; the wood is 18 px away and out of its range').toEqual({ kind: 'member', id: 'M1' });
  });
});

describe('AC-M14-05: the sizes of joints and anchors (question 2)', () => {
  it('AC-M14-05: jointRadiusPx = clamp(0.12 × zoom, 8, 12): 8 px up to 66.7 px/m and 12 px from 100', () => {
    for (const z of [5, 17.8, 30, 50, 66.6, 66.7, 80, 100, 400]) expect(jointRadiusPx(z), `at ${z}`).toBeCloseTo(clamp(0.12 * z, 8, 12), 9);
    expect(jointRadiusPx(5)).toBe(8);
    expect(jointRadiusPx(66.6)).toBe(8);
    expect(jointRadiusPx(100)).toBe(12);
    expect(jointRadiusPx(400)).toBe(12);
  });

  it('AC-M14-05: anchorSizePx = clamp(0.34 × zoom, 9, 24)', () => {
    for (const z of [5, 17.8, 26.5, 50, 70.6, 100, 400]) expect(anchorSizePx(z), `at ${z}`).toBeCloseTo(clamp(0.34 * z, 9, 24), 9);
    expect(anchorSizePx(5)).toBe(9);
    expect(anchorSizePx(400)).toBe(24);
  });
});

// ---- AC-M14-08 ----

const ids = LEVELS.map((l) => l.id);
function gameAt(levelId: string): Game {
  const data = new Map<string, string>();
  const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  store.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, levels: Object.fromEntries(ids.map((id) => [id, { stars: 1, best: null, last: null }])) }));
  const game = new Game(undefined, new Progress(store, ids));
  game.openLevel(ids.indexOf(levelId));
  for (let i = 0; i < 4; i++) {
    game.revealHint();
    if (game.confirm) game.answerConfirm(true);
  }
  return game;
}

describe('AC-M14-08: the guide’s colours follow the new fills', () => {
  it('AC-M14-08: guideColour is #7a8090 for the road and the material’s fill for the others', () => {
    expect(guideColour('road')).toBe('#7a8090');
    for (const m of ['wood', 'steel', 'cable'] as const) expect(guideColour(m), m).toBe(MATERIAL_LOOKS[m].fill);
  });

  it('AC-M14-08: each guide colour against the guide’s dark outline #111827 has contrast of at least 3.0:1 (probed: 4.49, 7.59, 7.91, 12.13)', () => {
    expect(GUIDE_OUTLINE).toBe('#111827');
    const probed: Record<(typeof MAIN_MATERIAL_IDS)[number], number> = { road: 4.49, wood: 7.59, steel: 7.91, cable: 12.13 }; // M18a2 revision
    for (const m of MAIN_MATERIAL_IDS) { // M18a2 revision: stone's contrast is tested in tests/acceptance/m18/stone-look.test.ts
      const ratio = contrastRatio(guideColour(m), GUIDE_OUTLINE);
      expect(ratio, m).toBeGreaterThanOrEqual(3.0);
      expect(Math.abs(ratio - probed[m]), `${m} against the probe`).toBeLessThan(0.006);
    }
    expect(contrastRatio(MATERIAL_LOOKS.road.fill, GUIDE_OUTLINE), 'the road’s Build fill would be too dark, which is why road differs').toBeLessThan(3.0);
  });

  it('AC-M14-08: overlayShapes uses guideColour for every guide member (all four materials appear), and the rest of AC-M8-13 is unchanged', () => {
    const camera = new Camera({ center: { x: 10, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
    const seen = new Set<string>();
    for (const id of ids) {
      const game = gameAt(id);
      const guide = overlayShapes(game, camera);
      expect(guide?.kind, `${id}: the full guide is showing`).toBe('full');
      expect(guide!.members.length, `${id}: has guide members`).toBeGreaterThan(0);
      for (const m of guide!.members) {
        seen.add(m.material);
        expect(m.colour, `${id} ${m.id} (${m.material})`).toBe(guideColour(m.material as MaterialId));
        expect(m.width, `${id} ${m.id}: 4 px road, 3 px others`).toBe(m.material === 'road' ? 4 : 3);
        expect(m.outline, `${id} ${m.id}`).toEqual({ colour: '#111827', width: m.width + 2 });
        expect(m.dash).toEqual([10, 6]);
        expect(m.alpha).toBe(0.9);
      }
    }
    expect([...seen].sort(), 'fixture check: the bundled references use all four materials').toEqual(['cable', 'road', 'steel', 'wood']);
  });
});
