// M32's bridges for the browser tests (which can't import the level packs): the same designs as cases.ts, from the level files.
import type { LevelSpec } from '../../../../src/core/level';
import { loadFixture } from '../../../support/game';
import { bundledLevelJson } from '../../../support/level-by-id';
import { wrongAttempt, wrongDesign } from '../../../support/wrong-attempts';
import { triangles } from '../../m23/support/fix';
import { reference } from '../../m20/support/test-run';

export { reference };

const levelFile = (id: string): LevelSpec => {
  try {
    return bundledLevelJson(id) as unknown as LevelSpec;
  } catch {
    return loadFixture(`../../src/levels/world/${id}.json`) as LevelSpec;
  }
};
export const wrong = (id: string) => wrongDesign(levelFile(id), wrongAttempt(id));
/** Very shallow wooden triangles on First crossing: a piece breaks on level 1, where the guide is (probed: M12 bends). */
export const shallowFirst = () => triangles(levelFile('first-crossing'), 0.25, 'wood');
