import { describe, expect, it } from 'vitest';
import { levelTitle } from '../../../src/ui/level-title';
import { LEVELS } from '../../../src/levels';

describe('levelTitle (AC-M13-04)', () => {
  it('reads "Level n · name" with n the position in the pack', () => {
    expect(levelTitle({ kind: 'level', index: 0 }, LEVELS[0], LEVELS)).toBe('Level 1 · First crossing');
    const i = LEVELS.findIndex((l) => l.id === 'soft-ground');
    expect(levelTitle({ kind: 'level', index: i }, LEVELS[i], LEVELS)).toBe('Level 4 · Soft ground');
    const j = LEVELS.findIndex((l) => l.id === 'last-crossing');
    expect(levelTitle({ kind: 'level', index: j }, LEVELS[j], LEVELS)).toBe('Level 10 · Last crossing');
  });
  it('counts within the level’s own pack', () => {
    const levels = [{ ...LEVELS[0], pack: 'main' }, { ...LEVELS[1], pack: 'extra' }, { ...LEVELS[2], pack: 'extra', name: 'Third' }];
    expect(levelTitle({ kind: 'level', index: 2 }, levels[2], levels)).toBe('Level 2 · Third');
  });
  it('is "Sandbox" in the sandbox and a custom level’s name otherwise', () => {
    expect(levelTitle({ kind: 'sandbox' }, LEVELS[0], LEVELS)).toBe('Sandbox');
    expect(levelTitle({ kind: 'custom' }, { ...LEVELS[0], name: 'My bridge' }, LEVELS)).toBe('My bridge');
  });
});
