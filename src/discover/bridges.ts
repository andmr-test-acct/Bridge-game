// Discover's famous bridges (M26): each one already built, with the words about it. A bridge is not a campaign level:
// it's in no pack, has no budget or stars, and keeps your changes under its own key.
import type { Design } from '../core/design';
import { parseLevelSpec, type LevelSpec } from '../core/level';
import type { VehicleChoice } from '../core/vehicles';
import sydney from './sydney.json';

export const SPLASH =
  'Discover flips the script. Here are famous bridges, already built and simplified. See how each one works, then change it and find out if you can do better.';

export interface DiscoverBridge {
  id: string;
  name: string;
  place: string;
  level: LevelSpec;
  design: Design;
  /** The vehicles you can pick; the level's own is picked first. */
  vehicles: VehicleChoice[];
  about: [label: string, words: string][];
  note: string;
}

export const BRIDGES: DiscoverBridge[] = [
  {
    id: 'sydney',
    name: sydney.level.name,
    place: 'Sydney, Australia',
    level: parseLevelSpec(sydney.level),
    design: sydney.design as Design,
    vehicles: ['car', 'truck', 'heavy-truck'],
    about: [
      ['Where', 'Sydney, Australia'],
      ['Built', '1923 to 1932'],
      ['Type', 'steel through arch. The road passes through the arch.'],
      ['How it works', 'the arch carries the weight out to its two ends. In the middle the road hangs from the arch; near the ends it stands on posts.'],
      ['Why an arch', 'it was cheaper than the cantilever and suspension designs offered, and stiffer, so better for heavy loads.'],
    ],
    note: 'Simplified: far smaller, road only, without its stone towers.',
  },
];

export const COMING_SOON = ['Brooklyn Bridge', 'Leonel Viera Bridge'];
