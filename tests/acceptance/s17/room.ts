// Destroy it in the real game with no browser (as tests/acceptance/s13/room.ts), with the tornado called and checked.
import { expect } from 'vitest';
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { call, play, type Room } from '../s13/room';
import type { TornadoRun } from './fixtures';

export { destroyRoom, play, todaysCard, whyWords, type Room } from '../s13/room';
export const runOf = (at: Room) => at.room.run as TornadoRun;
export function twist(at: Room, strength: EventStrength) {
  call(at, 'tornado' as EventKind, strength);
  expect(at.room.run.lastKind, 'the run takes a tornado').toBe('tornado');
  return at;
}
/** Twists and plays to the end; something must have broken. */
export function broken(at: Room, strength: EventStrength) {
  twist(at, strength);
  play(at, 4000);
  expect(at.room.run.firstBreak, 'fixture: something broke').not.toBeNull();
  return at;
}
