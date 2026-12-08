// The ten mood names a level file may give (M14c, AC-M14-17). The colours behind them live in src/render/moods.ts.
export const MOOD_IDS = [
  'meadow-morning',
  'meadow-midday',
  'quarry-midday',
  'farmland-afternoon',
  'river-morning',
  'alpine-afternoon',
  'marsh-overcast',
  'river-dusk',
  'canyon-midday',
  'canyon-sunset',
] as const;
export type MoodId = (typeof MOOD_IDS)[number];
export const isMoodId = (v: unknown): v is MoodId => typeof v === 'string' && (MOOD_IDS as readonly string[]).includes(v);
