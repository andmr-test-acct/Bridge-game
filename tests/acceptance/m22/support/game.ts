// M22 logic-test helpers. The interfaces in M22's "Conventions" don't exist yet, so they are reached through typed
// lookups that fail on an assertion which says what is missing. Nothing here copies app logic.
import { assert, expect } from 'vitest';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../../src/core/level';
import type { Design } from '../../../../src/core/design';
import { Game } from '../../../../src/game';
import { ALL_LEVELS } from '../../../../src/levels/packs';
import { SandboxStore, type SandboxStorage } from '../../../../src/sandbox/store';
import { Progress, type StorageLike } from '../../../../src/storage/progress';

export interface CampaignViewUnderTest {
  stars(levelId: string): number;
  ownStars(levelId: string): number;
  best(levelId: string): Design | null;
  last(levelId: string): Design | null;
  levelOpen(levelId: string): boolean;
}

export type M22Game = Game & { sandboxStore?: SandboxStore | null; sandboxMessage?: string; campaignView?: CampaignViewUnderTest };

export const levelIds = ALL_LEVELS.map((l) => l.id);
export const newProgress = (storage: StorageLike) => new Progress(storage, levelIds);

/** A game as the app will make it: the same storage for Progress and, as the third argument, for the sandbox. */
export function newGame(storage: StorageLike & SandboxStorage, options: { withStorage?: boolean } = {}): M22Game {
  const G = Game as unknown as new (level: LevelSpec, progress: Progress, storage?: SandboxStorage) => M22Game;
  return new G(DEFAULT_LEVEL, newProgress(storage), options.withStorage === false ? undefined : storage);
}

/** navigate('build', the sandbox-save place), without assuming it opens. */
export function goToSave(game: M22Game, saveId: string): void {
  game.navigate('build', { kind: 'sandbox-save', saveId } as never);
}

export function openSave(game: M22Game, saveId: string): void {
  goToSave(game, saveId);
  expect(game.level.id, `the save ${saveId} didn't open (has Game a 'sandbox-save' place?)`).toBe(`sandbox:${saveId}`);
  expect(game.screen).toBe('build');
}

export function message(game: M22Game): string {
  assert(typeof game.sandboxMessage === 'string', 'Game.sandboxMessage is missing');
  return game.sandboxMessage;
}

export function campaignViewOf(game: M22Game): CampaignViewUnderTest {
  assert(game.campaignView, 'Game.campaignView is missing');
  return game.campaignView;
}

/** What storage holds for a save now, read by a new store. */
export function stored(storage: SandboxStorage, saveId: string) {
  const result = new SandboxStore(storage, () => new Date()).open(saveId);
  assert(result.ok, `the stored save ${saveId} can't be read: ${result.ok ? '' : result.reason}`);
  return result;
}

/** Test, run to the end and score it. */
export function run(game: M22Game) {
  game.startTest();
  assert(game.test, 'the test did not start');
  for (let i = 0; i < 6000 && !game.test.ended; i++) game.test.advance(0.25);
  game.finishTest();
  assert(game.result, 'the run has no result');
  return game.result;
}

/** A road piece at the left end of First crossing's deck: a small edit that is valid in a copy of it. */
export function addRoad(game: M22Game, from = 0): void {
  const done = game.editor.addMember({ x: from, y: 0 }, { x: from + 2, y: 0 }, 'road');
  expect(done.ok, 'fixture check: the piece can be placed').toBe(true);
}
