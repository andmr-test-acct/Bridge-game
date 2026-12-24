// Unit: the failure banner's wording (AC-M6-14): failureLine for the player, failureBanner for the level tools.
import { describe, expect, it } from 'vitest';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { failureBanner, failureLine } from '../../../src/scoring/banner';

const base: SimResult = { outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], failure: null };
const names = (id: string) => (id === 'heavy-truck' ? 'heavy truck' : id);
const failure = (over: Partial<NonNullable<SimResult['failure']>>): SimResult['failure'] => ({
  memberId: 'M12',
  anchorId: null,
  material: 'wood',
  mode: 'buckling',
  force: -10,
  capacity: 7.5,
  utilisation: 1.337,
  vehicleXRatio: 0.618,
  neighbourForces: [],
  loadCase: 'vehicle',
  time: 2,
  ...over,
});

describe('failureBanner', () => {
  it('is null after a win', () => {
    expect(failureBanner({ ...base, outcome: 'win', reason: 'reached_goal' }, [], names)).toBeNull();
  });

  it('names a broken member: material, ID, mode, percentages rounded', () => {
    expect(failureBanner({ ...base, failure: failure({}) }, [{ id: 'truck', state: 'falling' }], names)).toBe(
      'Wood member M12 failed in buckling at 134% of capacity when the truck was at 62% of the span.',
    );
  });

  it('leaves out the vehicle position when there is none (a failure under self-weight with no vehicle on)', () => {
    expect(failureBanner({ ...base, failure: failure({ material: 'steel', mode: 'tension', utilisation: 1.02, vehicleXRatio: null }) }, [], names)).toBe(
      'Steel member M12 failed in tension at 102% of capacity.',
    );
  });

  it('describes an anchor pull-out and a mechanism in their own words', () => {
    expect(failureBanner({ ...base, failure: failure({ memberId: null, material: null, anchorId: 'A1', mode: 'anchor_pullout', utilisation: 1.05 }) }, [{ id: 'heavy-truck', state: 'driving' }], names)).toBe(
      'Soil anchor A1 pulled out at 105% of its capacity when the heavy truck was at 62% of the span.',
    );
    expect(failureBanner({ ...base, failure: failure({ memberId: null, material: null, mode: 'mechanism' }) }, [], names)).toMatch(/folded up/);
  });

  it('with nothing broken: fell into the gap, left hanging, stuck, or out of time', () => {
    expect(failureBanner(base, [{ id: 'car', state: 'falling' }], names)).toBe('The car fell into the gap.');
    expect(failureBanner(base, [{ id: 'car', state: 'hanging' }], names)).toBe('The car was left hanging off the edge.');
    expect(failureBanner({ ...base, reason: 'stalled' }, [{ id: 'truck', state: 'driving' }], names)).toBe('The truck got stuck.');
    expect(failureBanner({ ...base, reason: 'timeout' }, [{ id: 'car', state: 'driving' }], names)).toBe('Time ran out before every vehicle crossed.');
  });

  it('in a convoy, names the vehicle that fell', () => {
    expect(
      failureBanner(
        base,
        [
          { id: 'truck', state: 'finished' },
          { id: 'car', state: 'falling' },
        ],
        names,
      ),
    ).toBe('The car fell into the gap.');
  });
});

describe('failureLine: the player’s sentence', () => {
  const truck = [{ id: 'truck', state: 'driving' as const }];
  const line = (over: Partial<NonNullable<SimResult['failure']>>) => failureLine({ ...base, failure: failure(over) }, truck, names);

  it('says what broke and how in plain words, with the vehicle’s position', () => {
    expect(line({})).toBe('A wood piece was squeezed too hard and buckled when the truck was 62% of the way across.');
    expect(line({ material: 'steel', mode: 'tension' })).toBe('A steel piece was pulled too hard and snapped when the truck was 62% of the way across.');
    expect(line({ material: 'masonry', mode: 'compression' })).toBe('A stone piece was squeezed too hard and was crushed when the truck was 62% of the way across.');
    expect(line({ material: 'cable', mode: 'tension' })).toBe('A cable was pulled too hard and snapped when the truck was 62% of the way across.');
    expect(line({ material: 'road', mode: 'tension', vehicleXRatio: null })).toBe('A road piece was pulled too hard and snapped.');
  });

  it('says a soil anchor was pulled out of the ground', () => {
    expect(line({ memberId: null, material: null, anchorId: 'A1', mode: 'anchor_pullout' })).toBe('A soil anchor was pulled out of the ground when the truck was 62% of the way across.');
  });

  it('keeps every other sentence', () => {
    expect(line({ memberId: null, material: null, mode: 'mechanism' })).toMatch(/folded up/);
    expect(failureLine(base, [{ id: 'car', state: 'hanging' }], names)).toBe('The car was left hanging off the edge.');
    expect(failureLine({ ...base, outcome: 'win', reason: 'reached_goal' }, [], names)).toBeNull();
  });
});
