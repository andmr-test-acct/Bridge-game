// M20c2 helper (Node only, no src/ imports): a world pack of three copies of shipped levels, for the level pictures. Only the ID, name,
// pack and (for one) mood differ from the shipped file; selector-light.test.ts runs all three through validateLevel.
import { bundledLevelJson } from '../../../support/level-by-id';
import type { Json } from '../../../support/m18-packs';

const copy = (from: string, id: string, name: string, mood: string): Json => ({ ...structuredClone(bundledLevelJson(from)), id, name, pack: 'world', mood });

/** pic-narrow (8 m gap) and pic-wide (12 m gap) share a mood; pic-sunset is pic-narrow in another mood. */
export const pictureLevels = (): Json[] => [
  copy('first-crossing', 'pic-narrow', 'Picture narrow', 'meadow-morning'),
  copy('wider-gap', 'pic-wide', 'Picture wide', 'meadow-morning'),
  copy('first-crossing', 'pic-sunset', 'Picture sunset', 'canyon-sunset'),
];
