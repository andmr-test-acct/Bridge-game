// The ten moods (M14c, AC-M14-17 and 18): the colours behind the bridge, as data. DOM-free.
// The base colours are the design brief's §2 table; the washed layers and the gorge wall are worked out, not stored.
import { mix } from './colour';
import { isMoodId, MOOD_IDS, type MoodId } from './mood-ids';
import type { LevelSpec } from './level';
import { defaultMoodFacts, floorOf } from './ground';

export { MOOD_IDS, type MoodId };

/** How much white Force Analysis lays over the scenery (decision C3). */
export const FA_WASH = 0.65;

export type FloorKind = 'stream' | 'scree' | 'ditch' | 'river' | 'white-water' | 'marsh' | 'canyon';
export type TimeOfDay = 'morning' | 'midday' | 'afternoon' | 'overcast' | 'dusk' | 'sunset';
export type PropKind = 'flower' | 'bush' | 'boulder' | 'crane' | 'fence' | 'hay' | 'reeds' | 'tree' | 'pine' | 'cactus' | 'mesa' | 'lantern';

export interface Mood {
  id: MoodId;
  timeOfDay: TimeOfDay;
  sky: [string, string, string];
  sun: { colour: string; side: 'left' | 'right' } | null;
  clouds: { fill: string; shade: string };
  far: string;
  near: string;
  horizonTrees: string;
  snowcaps: string | null;
  earth: string;
  strata: string;
  cap: string;
  outcrop: string | null;
  floor: {
    kind: FloorKind;
    bed: string;
    /** Depth of water, m. */
    depth: number;
    water: { surface: string; deep: string; foam: string } | null;
    crossing: 'splash' | 'dust';
  };
  /** Leaf, second leaf, trunk, then extras (reeds). */
  vegetation: string[];
  props: PropKind[];
}

const DAY = { fill: '#ffffff', shade: '#cfe4f4' };
const DUSK = { fill: '#f0a0a0', shade: '#a8607e' };
const SUNSET = { fill: '#f4a6a0', shade: '#a86a88' };
const REEDS = '#8a8a3a';

const mood = (m: Mood): Mood => m;

export const MOODS: Record<MoodId, Mood> = {
  'meadow-morning': mood({
    id: 'meadow-morning', timeOfDay: 'morning', sky: ['#7cc8ef', '#b5e2f6', '#eaf7fd'], sun: { colour: '#fff1b0', side: 'left' }, clouds: DAY,
    far: '#a9bde8', near: '#9fd39a', horizonTrees: '#6fae7f', snowcaps: null, earth: '#b8743f', strata: '#9a5c30', cap: '#5ccf3f', outcrop: null,
    floor: { kind: 'stream', bed: '#cdb68a', depth: 0.5, water: { surface: '#6fd0ee', deep: '#2f93c9', foam: '#d8f6ff' }, crossing: 'splash' },
    vegetation: ['#2e9e4f', '#7fd13b', '#7a4a2a'], props: ['flower', 'tree', 'bush'],
  }),
  'meadow-midday': mood({
    id: 'meadow-midday', timeOfDay: 'midday', sky: ['#3fb3ee', '#8fd8f7', '#dcf6ff'], sun: { colour: '#fff1a8', side: 'right' }, clouds: DAY,
    far: '#9db4e6', near: '#98d197', horizonTrees: '#5fa874', snowcaps: null, earth: '#b86f3f', strata: '#985a30', cap: '#5ccf3f', outcrop: null,
    floor: { kind: 'stream', bed: '#d6bd8c', depth: 0.5, water: { surface: '#4cc6ec', deep: '#1f84c0', foam: '#d0f4ff' }, crossing: 'splash' },
    vegetation: ['#2e9e4f', '#7fd13b', '#7a4a2a'], props: ['bush', 'tree', 'flower'],
  }),
  'quarry-midday': mood({
    id: 'quarry-midday', timeOfDay: 'midday', sky: ['#5bb8e8', '#a8dcf2', '#e8f6fb'], sun: { colour: '#fff1b0', side: 'right' }, clouds: DAY,
    far: '#b3bfd6', near: '#a9c3a2', horizonTrees: '#6f9c80', snowcaps: null, earth: '#8a8f99', strata: '#a7acb5', cap: '#6cbf4a', outcrop: null,
    floor: { kind: 'scree', bed: '#b9bcc2', depth: 0.1, water: { surface: '#7fcfe6', deep: '#3f95bf', foam: '#e0f6fc' }, crossing: 'dust' },
    vegetation: ['#2f7d4f', '#5aa04a', '#6a4a32'], props: ['boulder', 'crane', 'pine'],
  }),
  'farmland-afternoon': mood({
    id: 'farmland-afternoon', timeOfDay: 'afternoon', sky: ['#78bfe8', '#bfe2f2', '#fbeedd'], sun: { colour: '#ffe6b0', side: 'right' }, clouds: DAY,
    far: '#c3b9d8', near: '#b9cf96', horizonTrees: '#7fa36a', snowcaps: null, earth: '#9a7350', strata: '#80603f', cap: '#79b84a', outcrop: null,
    floor: { kind: 'ditch', bed: '#5f4a34', depth: 0.3, water: { surface: '#9ab8ae', deep: '#5f7f74', foam: '#e3efe9' }, crossing: 'splash' },
    vegetation: ['#3f8f4a', '#8cc24a', '#6a4528'], props: ['fence', 'hay', 'tree'],
  }),
  'river-morning': mood({
    id: 'river-morning', timeOfDay: 'morning', sky: ['#66b9ee', '#a6dbf5', '#f0f8ec'], sun: { colour: '#fff3b8', side: 'left' }, clouds: DAY,
    far: '#93acdf', near: '#9ccf97', horizonTrees: '#5f9e74', snowcaps: null, earth: '#b86f3f', strata: '#985a30', cap: '#5ccf3f', outcrop: null,
    floor: { kind: 'river', bed: '#bfa579', depth: 1.6, water: { surface: '#2fc0e8', deep: '#1272b4', foam: '#c8f4ff' }, crossing: 'splash' },
    vegetation: ['#2e9e4f', '#7fd13b', '#7a4a2a', REEDS], props: ['tree', 'bush', 'reeds'],
  }),
  'alpine-afternoon': mood({
    id: 'alpine-afternoon', timeOfDay: 'afternoon', sky: ['#4f9fe0', '#9fcff0', '#f3f0e6'], sun: { colour: '#fff0c0', side: 'right' }, clouds: DAY,
    far: '#b4c0dc', near: '#9dbaa6', horizonTrees: '#5f8a72', snowcaps: '#f7f4ee', earth: '#8b7d76', strata: '#a3968e', cap: '#6cb85a', outcrop: null,
    floor: { kind: 'white-water', bed: '#a59a90', depth: 1.6, water: { surface: '#8fdcf2', deep: '#3a9fcf', foam: '#ffffff' }, crossing: 'splash' },
    vegetation: ['#2a6e4a', '#4f9a5a', '#5a3e2a'], props: ['boulder', 'pine'],
  }),
  'marsh-overcast': mood({
    id: 'marsh-overcast', timeOfDay: 'overcast', sky: ['#97a5b8', '#c9ccd0', '#e6dfd2'], sun: null, clouds: DAY,
    far: '#a9abbd', near: '#b3a585', horizonTrees: '#9a7a5a', snowcaps: null, earth: '#957a58', strata: '#7d6548', cap: '#a3a04a', outcrop: '#8a8580',
    floor: { kind: 'marsh', bed: '#5f5040', depth: 0.5, water: { surface: '#8f9f8a', deep: '#55655a', foam: '#d4dccb' }, crossing: 'splash' },
    vegetation: ['#9c5a3a', '#a8834a', '#5a3a26', REEDS], props: ['tree', 'reeds', 'boulder'],
  }),
  'river-dusk': mood({
    id: 'river-dusk', timeOfDay: 'dusk', sky: ['#6e6aae', '#c07494', '#ffb48a'], sun: { colour: '#ffc890', side: 'right' }, clouds: DUSK,
    far: '#9a7ea6', near: '#8a8f8a', horizonTrees: '#5f6a66', snowcaps: null, earth: '#9a6a52', strata: '#835844', cap: '#5f9a52', outcrop: null,
    floor: { kind: 'river', bed: '#a07a60', depth: 1.6, water: { surface: '#d08aa6', deep: '#4a4a80', foam: '#ffd2b8' }, crossing: 'splash' },
    vegetation: ['#2f6a4a', '#4f8a46', '#5a3a2a', REEDS], props: ['pine', 'boulder', 'reeds'],
  }),
  'canyon-midday': mood({
    id: 'canyon-midday', timeOfDay: 'midday', sky: ['#4fc0f0', '#bfe9f8', '#fff3d6'], sun: { colour: '#fff4c4', side: 'right' }, clouds: DAY,
    far: '#ebbf98', near: '#e2a780', horizonTrees: '#b88a5a', snowcaps: null, earth: '#c97a4e', strata: '#b0623c', cap: '#efcf8a', outcrop: null,
    floor: { kind: 'canyon', bed: '#f0cf8f', depth: 0, water: null, crossing: 'dust' },
    vegetation: ['#4f9a4a', '#6fb05a'], props: ['cactus', 'mesa', 'boulder'],
  }),
  'canyon-sunset': mood({
    id: 'canyon-sunset', timeOfDay: 'sunset', sky: ['#6c60a6', '#cc7890', '#ffac90'], sun: { colour: '#ffd09a', side: 'left' }, clouds: SUNSET,
    far: '#b07e8e', near: '#b9866e', horizonTrees: '#7a5a5a', snowcaps: null, earth: '#b47a5c', strata: '#9a644a', cap: '#d9b07a', outcrop: null,
    floor: { kind: 'canyon', bed: '#d9a86a', depth: 0, water: null, crossing: 'dust' },
    vegetation: ['#3f6a4a', '#5a8a52'], props: ['cactus', 'lantern', 'mesa'],
  }),
};

/** The mood a level shows (AC-M14-17): its own, or one worked out from its ground, the first that applies (decision C7). */
export function moodOf(level: LevelSpec): { id: MoodId; source: 'level' | 'default' } {
  if (isMoodId(level.mood)) return { id: level.mood, source: 'level' };
  const f = defaultMoodFacts(level);
  const id: MoodId = f.deep ? 'canyon-midday' : f.soil ? 'farmland-afternoon' : f.pier ? 'river-morning' : f.highRock ? 'alpine-afternoon' : 'meadow-morning';
  return { id, source: 'default' };
}

/** The colours that sit behind the bridge: ink must read against all of them (rule C1), and the stress colours stand clear of them (rule C3). */
export function bridgeBand(mood: Mood): { skyTop: string; skyMid: string; skyBottom: string; washedFar: string; washedNear: string; farWall: string; earth: string; horizonTrees: string } {
  const bottom = mood.sky[2];
  return {
    skyTop: mood.sky[0],
    skyMid: mood.sky[1],
    skyBottom: bottom,
    washedFar: mix(mood.far, bottom, 0.35),
    washedNear: mix(mood.near, bottom, 0.2),
    farWall: mix(mood.earth, bottom, 0.45),
    earth: mood.earth,
    horizonTrees: mix(mood.horizonTrees, bottom, 0.3),
  };
}

/** A soil bank's cap reads muddier than a rock bank's: the cap mixed towards the earth. */
export const soilCap = (mood: Mood): string => mix(mood.cap, mood.earth, 0.35);

/** The water line's height on a level with a riverbed, where a pier's tag hangs from (M16b); null on any other level. */
export function waterLineOf(level: LevelSpec): number | null {
  return level.riverbed ? floorOf(level, MOODS[moodOf(level).id]).lineY : null;
}
