// Every diagnosis fixture through diagnose (M9): the rule and variant each criterion names, a complete card, and a
// See it target of the right kind with a focus that matches it.
import { describe, expect, it } from 'vitest';
import { diagnose } from '../../../src/learning/diagnosis';
import { DIAGNOSIS_FIXTURES, diagnosisFixture, playOut } from '../../support/diagnosis';

describe('diagnose on the fixtures', () => {
  for (const name of DIAGNOSIS_FIXTURES) {
    it(`${name}: the rule and variant its fixture names, a card, and a See it target`, () => {
      const fx = diagnosisFixture(name);
      const played = playOut(fx.level, fx.design);
      const d = diagnose({ level: fx.level, design: fx.design, result: played.result, vehicles: played.vehicles });
      expect([d.rule, d.variant ?? undefined]).toEqual([fx.expect.rule, fx.expect.variant]);
      expect(d.card.title.length).toBeGreaterThan(0);
      expect(d.card.what.length).toBeGreaterThan(0);
      expect(d.card).not.toHaveProperty('fixes'); // M23 revision
      if (d.seeIt.kind === 'analysis') {
        expect(['self-weight', 'vehicle', 'envelope']).toContain(d.seeIt.loadCase);
        expect(d.seeIt.s === null || (d.seeIt.s >= 0 && d.seeIt.s <= 1)).toBe(true);
      }
      const focus = d.seeIt.focus;
      switch (d.rule) {
        case 'buckling':
        case 'bottom-chord-tension':
        case 'deck-overload':
          expect(focus).toMatchObject({ kind: 'member', ids: [played.result.failure!.memberId] });
          expect(d.seeIt).toMatchObject({ kind: 'analysis', joint: expect.any(String) });
          break;
        case 'anchor-pullout':
          expect(d.seeIt).toMatchObject({ kind: 'analysis', joint: played.result.failure!.anchorId });
          expect(focus).toEqual({ kind: 'anchor', ids: [played.result.failure!.anchorId] });
          break;
        case 'cable-slack-collapse':
          expect(focus).toMatchObject({ kind: 'member', ids: ['M11'] });
          break;
        case 'mechanism':
          expect(d.seeIt).toMatchObject({ kind: 'analysis', loadCase: 'self-weight', joint: null });
          expect(focus).toMatchObject({ kind: 'joints' });
          break;
        case 'vehicle-left-road':
          expect(d.seeIt.kind).toBe('build');
          expect(focus!.kind).toBe(d.variant === 'tilt' ? 'member' : 'gap');
          break;
        case 'vehicle-stalled':
          expect(d.seeIt.kind).toBe('build');
          break;
        default:
          expect(d.seeIt).toMatchObject({ kind: 'analysis', loadCase: name === 'timeout' ? 'envelope' : 'vehicle' });
      }
    });
  }
});
