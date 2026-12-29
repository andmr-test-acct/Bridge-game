// Discover's famous bridges (M26): each one already built, with the words about it. A bridge is not a campaign level:
// it's in no pack, has no budget or stars, and keeps your changes under its own key.
import type { Design } from '../core/design';
import { parseLevelSpec, type LevelSpec } from '../core/level';
import type { MaterialId } from '../core/materials';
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

/** The materials' one-letter names in a bridge's file. */
const MATERIAL: Record<string, MaterialId> = { r: 'road', o: 'wood', t: 'steel', a: 'cable' };

/** A bridge as its file keeps it, to save room: joints "id x y" and members "a b material", split by ";". */
function unpack(joints: string, members: string): Design {
  return {
    schemaVersion: 1,
    joints: joints.split(';').map((s) => {
      const [id, x, y] = s.split(' ');
      return { id, x: Number(x), y: Number(y) };
    }),
    members: members.split(';').map((s, i) => {
      const [a, b, m] = s.split(' ');
      return { id: `m${i}`, a, b, material: MATERIAL[m] };
    }),
  };
}

export const BRIDGES: DiscoverBridge[] = [
  {
    id: 'sydney',
    name: sydney.level.name,
    place: 'Sydney, Australia',
    level: parseLevelSpec(sydney.level),
    design: unpack(sydney.joints, sydney.members),
    vehicles: ['car', 'truck', 'heavy-truck'],
    about: [
      ['Where', 'Sydney, Australia'],
      ['Built', '1923 to 1932'],
      ['Type', 'steel through arch. The road passes through the arch.'],
      ['How it works', 'the arch carries the weight out to its two ends. In the middle the road hangs from the arch; near the ends it stands on posts.'],
      ['Why an arch', 'it was cheaper than the cantilever and suspension designs offered, and stiffer, so better for heavy loads.'],
    ],
    note: 'Simplified: far smaller and road only. Its stone towers are scenery here and carry nothing.',
  },
];

export const COMING_SOON = ['Brooklyn Bridge', 'Leonel Viera Bridge'];
