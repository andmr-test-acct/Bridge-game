// M21 (AC-M21-07): one notice at a time, the highest that applies.
import { describe, expect, it } from 'vitest';
import { storageNotice, type SaveState } from '../../../src/ui/storage-notice';

const fine: SaveState = { newer: false, available: true, failed: false, note: '' };

describe('the storage notice', () => {
  it('says nothing when all is well', () => {
    expect(storageNotice(fine, false, 3)).toBe('');
  });

  it('shows only the highest message that applies, in the table order', () => {
    const all: SaveState = { newer: true, available: false, failed: true, note: 'whole' };
    expect(storageNotice(all, true, 1)).toMatch(/newer version/);
    expect(storageNotice({ ...all, newer: false }, true, 1)).toBe("Progress can't be saved in this browser");
    expect(storageNotice({ ...all, newer: false, available: true }, true, 1)).toMatch(/latest progress isn't saved/);
    expect(storageNotice({ ...fine, note: 'records' }, true, 1)).toMatch(/saved bridge/);
    expect(storageNotice({ ...fine, note: 'records' }, false, 1)).toMatch(/^Some saved progress/);
    expect(storageNotice({ ...fine, note: 'whole' }, false, 1)).toMatch(/starting again/);
  });

  it('adds that your stars are safe only where there are some', () => {
    expect(storageNotice(fine, true, 2)).toMatch(/Your stars are safe\.$/);
    expect(storageNotice(fine, true, 0)).not.toMatch(/stars/);
  });
});
