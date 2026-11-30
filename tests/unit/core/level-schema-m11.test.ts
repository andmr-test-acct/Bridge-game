import { describe, expect, it } from 'vitest';
import { validateLevel } from '../../../src/core/level-schema';
import { rawFixture, starterRaw } from '../../support/validation';

// pack, tags and calibration.restricted (M11, AC-M11-14 and 20), with the messages word for word.
const base = () => {
  const raw = starterRaw(1);
  delete raw.pack;
  delete raw.tags;
  return raw;
};
const withRestricted = (restricted: unknown) => {
  const raw = rawFixture('fx-medium');
  raw.calibration = { bestCost: 1821, design: raw.reference, seed: 1, steps: 30, optimiser: 1, restricted };
  return raw;
};

describe('pack and tags', () => {
  it('are optional, and valid values pass', () => {
    expect(validateLevel(base())).toEqual([]);
    expect(validateLevel({ ...base(), pack: 'main', tags: ['rock', 'truss'] })).toEqual([]);
  });

  it('a pack is a lower-case name; tags are one to four lower-case words, each once', () => {
    expect(validateLevel({ ...base(), pack: 'Main' })).toEqual(['pack: must be a lower-case name such as "main"']);
    expect(validateLevel({ ...base(), tags: [] })).toEqual(['tags: must be a list of 1 to 4 tags']);
    expect(validateLevel({ ...base(), tags: ['truss', 'Wood'] })).toEqual(['tags[1]: must be a lower-case word, such as "truss"']);
    expect(validateLevel({ ...base(), tags: ['wood', 'rock', 'wood'] })).toEqual(["tags[2]: 'wood' is listed twice"]);
  });
});

describe('calibration.restricted', () => {
  it('a found run and a not-found run pass; it must be an object of known runs', () => {
    const ref = rawFixture('fx-medium').reference;
    expect(validateLevel(withRestricted({ 'no-steel': { bestCost: 1700, design: ref, seed: 1, steps: 30 }, 'no-cable': { bestCost: null, design: null, seed: 1, steps: 30 } }))).toEqual([]);
    expect(validateLevel(withRestricted('x'))).toEqual(['calibration.restricted: must be an object of restricted runs']);
    expect(validateLevel(withRestricted({ fast: {} }))).toEqual(["calibration.restricted: 'fast' isn't a restricted run (rock-anchors, pier-with, pier-without, no-cable or no-steel)"]);
    expect(validateLevel(withRestricted({ 'no-cable': 'x' }))).toEqual(['calibration.restricted.no-cable: must be { bestCost, design, seed, steps }']);
  });

  it('a stored design that doesn’t parse is reported against its run', () => {
    const errors = validateLevel(withRestricted({ 'no-cable': { bestCost: 1, design: { schemaVersion: 1, joints: 'no' }, seed: 1, steps: 1 } }));
    expect(errors[0]).toMatch(/^calibration\.restricted\.no-cable\.design: /);
  });
});
