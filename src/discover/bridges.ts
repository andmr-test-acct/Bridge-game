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
  /** Things to take out and see, each a claim probed on this bridge. */
  tries: string[];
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
      ['How it works', 'the arch carries the weight out to its two ends, so nothing has to hold up the middle from below.'],
      ['Why an arch', 'it was cheaper than the cantilever and suspension designs offered, and stiffer, so better for heavy loads.'],
    ],
    note: 'Simplified: far smaller and road only. Its stone towers are scenery here and carry nothing.',
    tries: [
      'Take out the slanting braces inside the arch. It folds and falls.',
      'Take out the cables the road hangs from. The road falls.',
    ],
  },
  {
    id: 'brooklyn', name: brooklyn.level.name, place: 'New York, USA',
    level: parseLevelSpec(brooklyn.level), design: unpack(brooklyn.joints, brooklyn.members),
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'New York, USA'],
      ['Built', '1870 to 1883'],
      ['Type', 'suspension bridge with stays. Stays are straight diagonal cables from the towers to the road.'],
      ['How it works', 'the road is held by two big curved cables, straight diagonal cables (“stays”) and a stiff steel frame (a “truss”).'],
      ['Why all three', "its designer, John Roebling, said that if one part failed, the bridge would sag but not fall."],
    ],
    note: 'Simplified: far smaller, with far fewer cables and pieces. Here, it does fall without its truss.',
    tries: [
      'Take out the diagonal cables. With the heavy truck it still crosses, but stress jumps from 42% to 92%.',
      'Take out the steel frame along the road. Even a car falls.',
    ],
  },
  {
    id: 'sea-link', name: seaLink.level.name, place: 'Mumbai, India',
    level: parseLevelSpec(seaLink.level), design: unpack(seaLink.joints, seaLink.members),
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'Mumbai, India'],
      ['Built', '2000 to 2009'],
      ['Type', 'cable-stayed. Cables run straight from a tower to the road.'],
      ['How it works', 'one tower serves both gaps, because the cables on each side balance each other.'],
      ['Why cables', 'they let the road cross two 250 m gaps with only one tower between them, so boats and ferries can pass safely underneath.'],
    ],
    note: 'Simplified: far smaller, with 6 cables instead of 264. The steel under the road stands in for a concrete box.',
    tries: [
      'Take out the cables on one side only. A car and a truck cross, but the heavy truck falls.',
      'Take out the middle cable on each side. With the heavy truck it still crosses, but stress rises from 54% to 90%.',
    ],
  },
  {
    id: 'golden-gate', name: goldenGate.level.name, place: 'San Francisco, USA',
    level: parseLevelSpec(goldenGate.level), design: unpack(goldenGate.joints, goldenGate.members),
    vehicles: ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'],
    about: [
      ['Where', 'San Francisco, USA'],
      ['Built', '1933 to 1937'],
      ['Type', 'suspension bridge. The road hangs from long cables draped over two tall towers.'],
      ['How it works', 'the road hangs from upright “hangers” on two big curved cables over the towers. A stiff steel frame (a “truss”) shares each vehicle’s weight between hangers.'],
      ['Why the arch', 'an old fort stands at the San Francisco end. The arch carries the road over it, so the fort could stay.'],
    ],
    note: 'Simplified: far smaller, with 14 hangers instead of 250 pairs.',
    tries: [
      'Take out the middle cable and the hangers under it. A car crosses, but a truck falls.',
      'Take out just one hanger near the middle. Even a car falls.',
    ],
  },
];

export const COMING_SOON: string[] = [];
