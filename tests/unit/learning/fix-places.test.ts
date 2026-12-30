// M32 is for levels only: in Create and Discover, Help me fix it has no count of pieces and no "What does this mean?".
import { describe, expect, it } from 'vitest';
import { diagnose } from '../../../src/learning/diagnosis';
import { fixFor } from '../../../src/learning/fix';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { levelOf, wrong } from '../../acceptance/m32/support/cases';

describe('Help me fix it outside levels', () => {
  it('says only the card’s Why, with no Help link', () => {
    const level = levelOf('wider-gap');
    const design = wrong('wider-gap');
    const sim = createSimulation(level, design);
    const result = sim.runUntilDone(70);
    const input = { level, design, result, vehicles: sim.vehicles.map((v) => ({ id: v.id, state: v.state })), line: 'It fell.', again: false, hints: false };
    const inLevel = fixFor(input);
    expect([inLevel.help, inLevel.steps.why.text.includes('Estimate:')], 'fixture check').toEqual(['Long pieces bend', true]);

    const outside = fixFor({ ...input, unscored: true });
    expect(outside.help).toBeNull();
    expect(outside.steps.why.text).toBe(diagnose(input).card.why);
  });
});
