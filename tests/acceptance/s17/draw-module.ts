// The drawing module PR B adds, loaded when a test needs it, so each test fails on its own until it exists.
import type { EventStrength } from '../../../src/core/event-plan';
import type { DrawnTornado } from '../../support/hook-s17';
import type { Taken } from './fixtures';

export type TornadoLook = Omit<DrawnTornado, 'x' | 'flying'>;
export interface TornadoDraw {
  TORNADO_COLOURS: Record<'funnel' | 'light' | 'dark' | 'sky' | 'dust' | 'planks' | 'leaves' | 'arrows', string>;
  tornadoLook(since: number, strength: EventStrength, reduceMotion: boolean): TornadoLook;
  flightPose(taken: Taken, seconds: number, funnel: number): { x: number; y: number; heading: number };
}
export const tornadoDraw = (): Promise<TornadoDraw> => {
  const file = '../../../src/render/tornado';
  return import(/* @vite-ignore */ file) as Promise<TornadoDraw>;
};
