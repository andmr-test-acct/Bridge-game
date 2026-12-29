// The drawing module PR B adds, loaded when a test needs it, so each test fails on its own until it exists.
import type { SnowFrame } from './fixtures';

export interface SnowLook { sky: number; flakes: number; depth: number; heap: number }
export interface SnowDraw {
  SNOW_COLOURS: Record<'snow' | 'edge' | 'fold' | 'sky', string>;
  snowLook(snow: SnowFrame, reduceMotion: boolean): SnowLook;
}
export const snowDraw = (): Promise<SnowDraw> => {
  const file = '../../../src/render/snow';
  return import(/* @vite-ignore */ file) as Promise<SnowDraw>;
};
/** A recorded frame's snow: nothing on the road unless said. */
export const frame = (part: Partial<SnowFrame> & Pick<SnowFrame, 'since' | 'pile'>): SnowFrame => ({ laid: 0, road: 0, front: 0, ...part });
