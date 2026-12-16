// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// Implementation tests for the M8 checks in validateLevel that the acceptance tests don't reach.
import { describe, expect, it } from 'vitest';
import { validateLevel } from '../../../../src/core/level-schema';
import { BUNDLED_JSON_FROZEN as BUNDLED_LEVEL_JSON } from '../../../support/m16-frozen';
import { byId } from '../../../support/level-ids';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const first = (): Json => structuredClone(BUNDLED_LEVEL_JSON[0]) as Json;
const river = (): Json => structuredClone(byId(BUNDLED_LEVEL_JSON as { id: string }[], 'river-crossing')) as Json;

describe('validateLevel: reference rules', () => {
  it('rejects a joint on top of an anchor', () => {
    const l = first();
    l.reference.joints.push({ id: 'Z1', x: 0, y: 0 });
    expect(validateLevel(l)).toEqual(["reference.joints[" + (l.reference.joints.length - 1) + "]: is at the same point as 'A1'"]);
  });

  it('rejects members that end on nothing known, via the structure check, without piling on', () => {
    const l = first();
    l.reference.members.push({ id: 'Q', a: 'A1', b: 'NOPE', material: 'wood' });
    const errors = validateLevel(l);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/^reference: /);
  });

  it('names the material table limits: "Max length 2.0 m for Wood"', () => {
    const l = first();
    l.reference.joints.push({ id: 'Z1', x: 5.9, y: 1 });
    l.reference.members.push({ id: 'Q', a: 'J1', b: 'Z1', material: 'wood' });
    expect(validateLevel(l).some((e) => /^reference\.members\[\d+\]: Max length 2\.0 m for Wood$/.test(e))).toBe(true);
  });

  it('accepts members attached to a bought pier, and rejects an unknown pier slot with its position', () => {
    expect(validateLevel(river())).toEqual([]);
    const l = river();
    l.reference.piers = ['P1', 'P7'];
    expect(validateLevel(l)).toEqual(["reference.piers[1]: 'P7' is not a pier slot of this level"]);
  });
});

describe('validateLevel: hints', () => {
  it('reports a text error and a part error together', () => {
    const l = first();
    l.hints = { text: ['ok'], partial: [] };
    expect(validateLevel(l)).toEqual([
      'hints.text: must be a list of exactly 2 hints',
      'hints.partial: must be a non-empty list of reference member IDs (or left out, for the first third of the span)',
    ]);
  });

  it('lists a partial entry that is not a string as not a member', () => {
    const l = first();
    l.hints = { text: ['a', 'b'], partial: [7] };
    expect(validateLevel(l)).toEqual(["hints.partial[0]: '7' is not a member of the reference"]);
  });

  it('skips the first-third check on a level without a usable road', () => {
    const l = first();
    delete l.road;
    l.hints = { text: ['a', 'b'] };
    expect(validateLevel(l).filter((e) => e.startsWith('hints'))).toEqual([]);
  });

  it('still checks the texts when there is no reference', () => {
    const l = first();
    delete l.reference;
    delete l.why; // (M9) a why needs a reference too
    l.hints = { text: ['', 'b'] };
    expect(validateLevel(l)).toEqual(['hints: hints 3 and 4 need a reference design', 'hints.text[0]: must be a non-empty string']);
  });
});
