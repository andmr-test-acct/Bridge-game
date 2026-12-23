// Shared by the replay fix's tests (AC-M19-24 to 28): the runs its logic tests replay.
// Node only. It reads existing fixtures and holds no game rule.
import fs from 'node:fs';
import path from 'node:path';
import { serializeDesign } from '../../../../src/core/design';
import { parseLevelSpec, type LevelSpec } from '../../../../src/core/level';
import { Game } from '../../../../src/game';
import { LEVELS } from '../../../../src/levels';
import { byId } from '../../../support/level-ids';
import { REPO_ROOT } from '../../../support/repo';
import { wrongAttempt, wrongDesign } from '../../../support/wrong-attempts';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');

/** The 12 m gap (tests/support/replay.ts uses the same one). */
const gap = (vehicles: string[]): LevelSpec => parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles });
const warren = (material: 'wood' | 'steel'): string => {
  const d = JSON.parse(read('designs/balance-warren.json')) as { members: { material: string }[] };
  for (const m of d.members) if (m.material === 'wood') m.material = material;
  return JSON.stringify(d);
};

export interface Run {
  name: string;
  level: LevelSpec;
  /** Design JSON. */
  design: string;
  outcome: 'win' | 'lose';
  /** What breaks first. */
  failure: 'member' | 'anchor' | null;
  vehicles: number;
}

/** The four runs of AC-M19-26. */
export function runs(): Run[] {
  const first = byId(LEVELS, 'first-crossing');
  const soft = byId(LEVELS, 'soft-ground');
  return [
    { name: 'a win', level: first, design: JSON.stringify(first.reference), outcome: 'win', failure: null, vehicles: 1 },
    { name: 'a loss with breaks', level: gap(['truck']), design: warren('wood'), outcome: 'lose', failure: 'member', vehicles: 1 },
    { name: 'a soil anchor pulling out', level: soft, design: serializeDesign(wrongDesign(soft, wrongAttempt('soft-ground'))), outcome: 'lose', failure: 'anchor', vehicles: 1 },
    { name: 'a two-truck convoy', level: gap(['truck', 'truck']), design: warren('steel'), outcome: 'win', failure: null, vehicles: 2 },
  ];
}

/** A game with the run's design loaded and its test started, on frame 0. */
export function started(run: Run): Game {
  const game = new Game(run.level);
  game.editor.loadDesign(run.design);
  game.startTest();
  return game;
}

/** The same, run to the end of its play-on, with the result panel up. */
export function stopped(run: Run): Game {
  const game = started(run);
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(1 / 60);
  if (!game.test!.ended) throw new Error(`${run.name}: the run did not end`);
  game.finishTest();
  return game;
}

/** Let the scene behind the result panel get to its frame, as the app's frame loop does. */
export function settleScene(game: Game): void {
  const scene = game.resultScene!;
  for (let i = 0; i < 1000 && !scene.ready; i++) scene.work();
  if (!scene.ready) throw new Error('the result scene never got to its frame');
}

/** The first place two values differ, or null. Numbers are compared with Object.is. */
export function difference(a: unknown, b: unknown, at = '$'): string | null {
  if (Object.is(a, b)) return null;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return `${at}: ${String(a)} vs ${String(b)}`;
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
  for (const k of keys) {
    const d = difference(x[k], y[k], `${at}.${k}`);
    if (d) return d;
  }
  return null;
}
