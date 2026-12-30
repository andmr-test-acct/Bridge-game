// Discover's famous bridges (M26): each one already built, with the words about it. A bridge is not a campaign level:
// it's in no pack, has no budget or stars, and keeps your changes under its own key.
import type { Design } from '../core/design';
import { parseLevelSpec, type LevelSpec } from '../core/level';
import type { MaterialId } from '../core/materials';
import type { VehicleChoice } from '../core/vehicles';
import sydney from './sydney.json';
import brooklyn from './brooklyn.json';
import seaLink from './sea-link.json';
import goldenGate from './golden-gate.json';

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
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'Sydney, Australia'],
      ['Built', '1923 to 1932'],
      ['Type', 'steel through arch. The road passes through the arch.'],
      ['How it works', 'the arch carries the weight out to its two ends. In the middle the road hangs from the arch; near the ends it stands on posts.'],
      ['Why an arch', 'it was cheaper than the cantilever and suspension designs offered, and stiffer, so better for heavy loads.'],
    ],
    note: 'Simplified: far smaller and road only. Its stone towers are scenery here and carry nothing.',
  },
  {
    id: 'brooklyn', name: brooklyn.level.name, place: 'New York, USA',
    level: parseLevelSpec(brooklyn.level), design: unpack(brooklyn.joints, brooklyn.members),
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'New York, USA'],
      ['Built', '1870 to 1883'],
      ['Type', 'suspension bridge with stays. Stays are sloping cables from the towers to the road.'],
      ['How it works', 'three parts share the load: the main cables with their hangers, the stays, and a stiff steel truss along the road.'],
      ['Why all three', "its designer, John Roebling, said that if one part failed, the bridge would sag but not fall. Take out the stays and see."],
    ],
    note: 'Simplified: far smaller, with far fewer cables and pieces. Here, it does fall without its truss.',
  },
  {
    id: 'sea-link', name: seaLink.level.name, place: 'Mumbai, India',
    level: parseLevelSpec(seaLink.level), design: unpack(seaLink.joints, seaLink.members),
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'Mumbai, India'],
      ['Built', '2000 to 2009'],
      ['Type', 'cable-stayed. Cables run straight from a tower to the road.'],
      ['How it works', 'the cables on each side of the tower hold up the road and balance each other. Near the ends, the road stands on piers.'],
      ['Why cables', 'they let the road cross two 250 m gaps with only one tower between them.'],
    ],
    note: 'Simplified: far smaller, with 6 cables instead of 264. The steel under the road stands in for a concrete box.',
  },
  {
    id: 'golden-gate', name: goldenGate.level.name, place: 'San Francisco, USA',
    level: parseLevelSpec(goldenGate.level), design: unpack(goldenGate.joints, goldenGate.members),
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'San Francisco, USA'],
      ['Built', '1933 to 1937'],
      ['Type', 'suspension bridge. The road hangs from long cables draped over two tall towers.'],
      ['How it works', 'the hangers pass the load up to the main cables. A steel truss under the road spreads each vehicle over several hangers.'],
      ['Why the arch', 'an old fort stands at the San Francisco end. The arch carries the road over it, so the fort could stay.'],
    ],
    note: 'Simplified: far smaller, with 14 hangers instead of 250 pairs. Take out the middle cable and its hangers: here, a car still crosses, but a truck falls.',
  },
];

export const COMING_SOON: string[] = [];
