// S1 tests only. Replace this stub in the build phase.
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { Result, Rules } from './store';

export function checkImport(
  _design: unknown, _scenario: Omit<LevelSpec, 'id' | 'materials'>, _rules: Rules,
  _key: string, _json: string,
): Result<{ design: Design }> | undefined {
  return undefined;
}
