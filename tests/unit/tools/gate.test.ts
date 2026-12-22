import { describe, expect, it } from 'vitest';
import { builtPattern, classify, mentionsCriteria, exitCode, milestoneDir, parseBuilt, parseMilestones, selectIds, selectMilestones, sortMilestoneIds } from '../../../tools/lib/gate';

describe('parseMilestones', () => {
  it('accepts valid statuses', () => {
    expect(parseMilestones({ milestones: { M2: 'done', M3: 'in-progress', M4: 'planned' } })).toEqual({
      M2: 'done',
      M3: 'in-progress',
      M4: 'planned',
    });
  });

  it('rejects unknown statuses and bad IDs with a clear message', () => {
    expect(() => parseMilestones({ milestones: { M2: 'finished' } })).toThrow(/M2.*finished/);
    expect(() => parseMilestones({ milestones: { X1: 'done' } })).toThrow(/X1/);
    expect(() => parseMilestones({})).toThrow(/milestones/);
  });
});

describe('parseBuilt', () => {
  const statuses = { M2: 'done', M13: 'in-progress', M14: 'planned' } as const;
  it('is empty without a "built" key, and reads the lists of in-progress milestones', () => {
    expect(parseBuilt({ milestones: statuses }, statuses)).toEqual({});
    expect(parseBuilt({ milestones: statuses, built: { M13: ['AC-M13-19', 'AC-M13-20'] } }, statuses)).toEqual({ M13: ['AC-M13-19', 'AC-M13-20'] });
  });
  it('the status parser ignores it', () => {
    expect(parseMilestones({ milestones: statuses, built: { M13: ['AC-M13-19'] } })).toEqual(statuses);
  });
  it('an entry for a milestone that is not in progress is an error that says so', () => {
    expect(() => parseBuilt({ built: { M2: ['AC-M2-01'] } }, statuses)).toThrow(/M2.*done.*in-progress/);
    expect(() => parseBuilt({ built: { M14: ['AC-M14-01'] } }, statuses)).toThrow(/M14.*planned/);
    expect(() => parseBuilt({ built: { M99: ['AC-M99-01'] } }, statuses)).toThrow(/M99.*isn't in "milestones"/);
  });
  it('an ID that is not the milestone’s own, or not an ID, is an error naming it', () => {
    expect(() => parseBuilt({ built: { M13: ['AC-M12-01'] } }, statuses)).toThrow(/M13.*AC-M12-01/);
    expect(() => parseBuilt({ built: { M13: ['19'] } }, statuses)).toThrow(/M13.*"19"/);
    expect(() => parseBuilt({ built: { M13: [7] } }, statuses)).toThrow(/M13/);
  });
  it('a bad shape is an error', () => {
    expect(() => parseBuilt({ built: [] }, statuses)).toThrow(/"built" must be an object/);
    expect(() => parseBuilt({ built: { M13: 'AC-M13-19' } }, statuses)).toThrow(/M13.*list/);
    expect(() => parseBuilt({ built: { M13: [] } }, statuses)).toThrow(/M13.*non-empty/);
    expect(() => parseBuilt({ built: { X1: ['AC-X1-1'] } }, statuses)).toThrow(/X1/);
  });
});

describe('builtPattern', () => {
  const re = new RegExp(builtPattern(['AC-M13-2', 'AC-M13-19']));
  it('matches a title that starts with a built ID, alone or after describe titles and the project', () => {
    expect(re.test('AC-M13-19: the card shows its plain lead')).toBe(true);
    expect(re.test('[acceptance] › m13/cards.spec.ts › laptop (1280 × 800) › AC-M13-2: something')).toBe(true);
    expect(re.test('describe AC-M13-19: x')).toBe(true);
  });
  it('is anchored: AC-M13-2 does not match AC-M13-20 or AC-M13-21, and an ID in the middle of a title does not count', () => {
    expect(re.test('AC-M13-20: a deck that is not Road')).toBe(false);
    expect(re.test('AC-M13-21: text can be selected')).toBe(false);
    expect(re.test('AC-M13-190: nope')).toBe(false);
    expect(re.test('AC-M13-11: sees (AC-M13-19) in passing')).toBe(false);
  });
  it('is a plain pattern both runners accept', () => {
    expect(builtPattern(['AC-M13-19', 'AC-M13-20'])).toBe(String.raw`(?:^|\s)(?:AC-M13-19|AC-M13-20):`);
  });
});

describe('milestoneDir / sortMilestoneIds', () => {
  it('zero-pads to two digits', () => {
    expect(milestoneDir('M2')).toBe('m02');
    expect(milestoneDir('M11')).toBe('m11');
  });

  it('sorts numerically', () => {
    expect(sortMilestoneIds(['M10', 'M2', 'M11', 'M3'])).toEqual(['M2', 'M3', 'M10', 'M11']);
  });
});

describe('classify / exitCode', () => {
  it('planned milestones are skipped', () => {
    expect(classify('planned', undefined)).toEqual({ label: 'skipped (planned)', blocking: false });
  });

  it('passing milestones pass regardless of status', () => {
    expect(classify('done', 'passed').label).toBe('passed');
    expect(classify('in-progress', 'passed').label).toBe('passed');
  });

  it('failures block for done milestones, and for the built criteria of one in progress', () => {
    expect(classify('done', 'failed')).toEqual({ label: 'failed (blocking)', blocking: true });
    expect(classify('in-progress', 'failed')).toEqual({ label: 'failed (non-blocking)', blocking: false });
    expect(classify('in-progress', 'failed', true)).toEqual({ label: 'failed (blocking)', blocking: true });
    expect(classify('in-progress', 'passed', true).blocking).toBe(false);
    expect(classify('planned', undefined, true).blocking).toBe(false);
  });

  it('a milestone with no tests counts as failed', () => {
    expect(classify('done', 'no-tests')).toEqual({ label: 'failed (blocking): no acceptance tests found', blocking: true });
    expect(classify('in-progress', 'no-tests').blocking).toBe(false);
  });

  it('exit code is 1 only when something blocks', () => {
    expect(exitCode([{ label: 'passed', blocking: false }])).toBe(0);
    expect(exitCode([{ label: 'passed', blocking: false }, { label: 'failed (blocking)', blocking: true }])).toBe(1);
  });
});

describe('selectMilestones (--only)', () => {
  const all = ['M12', 'M2', 'M10', 'M3'];
  it('without --only it is every milestone, in order', () => {
    expect(selectMilestones(all, undefined)).toEqual(['M2', 'M3', 'M10', 'M12']);
  });
  it('with --only it is just those, in order, once each', () => {
    expect(selectMilestones(all, 'M12, M3,M3')).toEqual(['M3', 'M12']);
  });
  it('rejects an empty list, a malformed ID and a milestone that is not in the file', () => {
    expect(() => selectMilestones(all, '')).toThrow('--only needs milestone IDs');
    expect(() => selectMilestones(all, 'two')).toThrow('Invalid milestone ID');
    expect(() => selectMilestones(all, 'M7')).toThrow("isn't in the milestones file");
  });
});

describe('selectIds (--ids)', () => {
  const statuses = { M7: 'done', M9: 'done', M13: 'in-progress', M14: 'planned' } as const;
  const built = { M13: ['AC-M13-01', 'AC-M13-19'] };

  it('groups the IDs by milestone, in milestone order, once each', () => {
    expect(selectIds('AC-M13-01, AC-M9-13,AC-M7-07,AC-M9-13', statuses, built)).toEqual({
      byMilestone: { M7: ['AC-M7-07'], M9: ['AC-M9-13'], M13: ['AC-M13-01'] },
      skipped: [],
    });
  });

  it('is still gated: a planned milestone’s IDs and an unbuilt ID of an in-progress milestone are skipped, with the reason', () => {
    const s = selectIds('AC-M13-03,AC-M14-01,AC-M13-19', statuses, built);
    expect(s.byMilestone).toEqual({ M13: ['AC-M13-19'] });
    expect(s.skipped.map((x) => x.id)).toEqual(['AC-M13-03', 'AC-M14-01']);
    expect(s.skipped[0].reason).toMatch(/built list/);
    expect(s.skipped[1].reason).toMatch(/planned/);
  });

  it('an in-progress milestone with no built list runs any of its IDs', () => {
    expect(selectIds('AC-M13-03', statuses, {}).byMilestone).toEqual({ M13: ['AC-M13-03'] });
  });

  it('rejects an empty list, a malformed ID and a milestone that isn’t in the file', () => {
    expect(() => selectIds(' , ', statuses, built)).toThrow(/needs criterion IDs/);
    expect(() => selectIds('M13-01', statuses, built)).toThrow(/Invalid criterion ID/);
    expect(() => selectIds('AC-M3-01', statuses, built)).toThrow(/M3 isn't in the milestones file/);
  });
});

describe('mentionsCriteria', () => {
  it('finds a quoted title that starts with a chosen ID and a colon, and nothing else', () => {
    expect(mentionsCriteria("it('AC-M14-02: widths', () => {})", ['AC-M14-02'])).toBe(true);
    expect(mentionsCriteria('test(`AC-M14-02: widths`, async () => {})', ['AC-M14-01', 'AC-M14-02'])).toBe(true);
    expect(mentionsCriteria("it('AC-M14-20: other', () => {})", ['AC-M14-02'])).toBe(false);
    expect(mentionsCriteria('// AC-M14-02 is covered below', ['AC-M14-02'])).toBe(false);
  });
});
