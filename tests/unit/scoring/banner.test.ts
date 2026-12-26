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
  // Revised 2026-12-25 (the user's play-test: AC-M23-30): where the piece is, and no figures.
  const tested = {
    members: [
      { id: 'D', a: 'A1', b: 'A2', material: 'road' as const },
      { id: 'M12', a: 'T1', b: 'T2', material: 'wood' as const },
      { id: 'M13', a: 'A1', b: 'T1', material: 'steel' as const },
    ],
    at: new Map([['A1', { x: 0, y: 0 }], ['A2', { x: 4, y: 0 }], ['T1', { x: 1, y: 1 }], ['T2', { x: 3, y: 1 }]]),
    road: 0,
  };
  const line = (over: Partial<NonNullable<SimResult['failure']>>) => failureLine({ ...base, failure: failure(over) }, truck, names, tested);

  it('says which part of the bridge gave way, and how', () => {
    expect(line({})).toBe('The top of your bridge was squeezed too hard and gave way.');
    expect(line({ memberId: 'M13', material: 'steel', mode: 'tension' })).toBe('One of the slanted pieces was stretched too far and snapped.');
    expect(line({ memberId: 'D', material: 'road', mode: 'compression' })).toBe('The road was squeezed too hard and gave way.');
  });

  it('says a soft support pulled out', () => {
    expect(line({ memberId: null, material: null, anchorId: 'A1', mode: 'anchor_pullout' })).toBe('A soft ground support carried too much and pulled out.');
  });

  it('keeps every other sentence', () => {
    expect(line({ memberId: null, material: null, mode: 'mechanism' })).toMatch(/folded up/);
    expect(failureLine(base, [{ id: 'car', state: 'hanging' }], names, tested)).toBe('The car was left hanging off the edge.');
    expect(failureLine({ ...base, outcome: 'win', reason: 'reached_goal' }, [], names, tested)).toBeNull();
  });
});
