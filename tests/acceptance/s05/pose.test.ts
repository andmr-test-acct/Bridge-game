// PR B
import { expect, it } from 'vitest';
import { MONSTER_COLOURS, monsterPose, RING } from '../../../src/render/monster';
import { deltaE2000 } from '../../../src/render/looks';
import { analysisColour } from '../../../src/render/analysis-colours';
import { road } from './fixtures';

const stress = ['#43a047', '#fbc02d', '#e53935'];
it('AC-S5-09: the white-edged ink ring is distinct from selection, Where and stress', () => {
  expect(RING).toEqual({ colour: '#1e1b2e', edge: '#ffffff' });
  for (const c of ['#5a2d82', '#b34f00', ...stress]) expect(deltaE2000(RING.colour, c)).toBeGreaterThanOrEqual(18);
});
const pose = (t: number, reduced = false) => monsterPose(t, 7, road, reduced);
it('AC-S5-10: rise over 1.1 seconds, stay up through 4.7, sink by 5.5', () => {
  expect(pose(0).up).toBe(0);
  for (const t of [0.55, 5.1]) {
    expect(pose(t).up).toBeGreaterThan(0);
    expect(pose(t).up).toBeLessThan(1);
  }
  for (const t of [1.1, 3, 4.7]) expect(pose(t).up).toBeCloseTo(1);
  expect(pose(5.5).up).toBeCloseTo(0);
});
for (const start of [1.6, 2.6, 3.6]) it(`AC-S5-10: fist contacts for 0.3 s at ${start} and is raised by +0.75`, () => {
  expect(pose(start - 0.2).lift).toBeCloseTo(1);
  for (const dt of [0, 0.15, 0.3]) expect(pose(start + dt).lift).toBeCloseTo(0);
  expect(pose(start + 0.75).lift).toBeCloseTo(1);
});
it('AC-S5-10: Reduce Motion suppresses rise and sink but keeps every fist movement', () => {
  for (let i = 0; i < 330; i++) expect(pose(i / 60, true)).toEqual({ ...pose(i / 60), up: 1 });
});
it('AC-S5-10: the fist reaches either bank and the body faces it', () => {
  for (const [x, facing] of [[0, 'left'], [12, 'right']] as const)
    expect(monsterPose(1.75, x, road, false)).toMatchObject({ x, facing });
});
const fills = ['#724D80', '#D6A9E8', '#444249', '#C496D7', '#D8EDB0'];
function colours(v: unknown): string[] {
  return typeof v === 'string' ? [v.toUpperCase()] : Object.values(v as object).flatMap(colours);
}
it('AC-S5-10: Rumble and Rift use exactly the handoff palette including ink and eye white', () => {
  expect(new Set(colours(MONSTER_COLOURS))).toEqual(new Set([...fills, '#1E1B2E', '#FFFFFF']));
});
it('AC-S5-10: fills clear all physics swatches and 101 samples per ramp by ΔE2000 18', () => {
  const physics = [...stress, '#9e9e9e', '#8d6e63', '#ffd54f', '#ffb300'];
  for (const band of ['tension', 'compression'] as const)
    for (let i = 0; i <= 100; i++) physics.push(analysisColour(band, i / 100), analysisColour(band, 1 + i / 200));
  for (const c of fills) {
    expect(colours(MONSTER_COLOURS)).toContain(c);
    expect(Math.min(...physics.map(p => deltaE2000(c, p))), c).toBeGreaterThanOrEqual(18);
  }
});
