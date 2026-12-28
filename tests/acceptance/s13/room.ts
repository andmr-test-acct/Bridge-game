// Destroy it on a saved bridge in the real game, with no browser, for why-words.test.ts. Apart from support.ts because the game
// imports level files in a way Playwright's loader can't.
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { Game } from '../../../src/game';
import { diagnose } from '../../../src/learning/diagnosis';
import type { DestroyRoom } from '../../../src/ui/sandbox/destroy-room';
import { create, memory, type BridgeSpec } from './support';

export type { BridgeSpec };

/** The real game in Destroy it on one saved bridge. */
export function destroyRoom(spec: BridgeSpec) {
  const { storage, store } = memory();
  const game = new Game(DEFAULT_LEVEL, undefined, storage);
  const saveId = create(store, spec);
  game.navigate('destroy', { kind: 'sandbox-save', saveId });
  const room = game.destroy;
  if (!room) throw new Error(`fixture: Destroy it did not open: ${game.sandboxMessage}`);
  return { game, room };
}
export type Room = ReturnType<typeof destroyRoom>;

/** Calls a disaster, as the dock's button does. */
export function call({ room }: Room, kind: EventKind, strength: EventStrength) {
  if (!room.run.ready) throw new Error('fixture: the call is not taken');
  room.run.choose(kind);
  room.shake(strength);
}
/** Whole frames of the live run, or to its end. */
export function play({ room }: Room, frames = 2500) {
  for (let i = 0; i < frames && !room.run.ending; i++) room.run.step();
}
/** What the card says today about this run. */
export function todaysCard({ game, room }: Room) {
  return diagnose({ level: game.vehicleLevel, design: game.editor.design, result: room.run.sim.result(), vehicles: room.run.sim.vehicles }).card;
}

/** S13's new method (the criteria's Conventions). Cast, so this type-checks before it exists. */
export const whyWords = (room: DestroyRoom) => (room as unknown as { whyWords(): { lines: string[]; figures: string } }).whyWords();
