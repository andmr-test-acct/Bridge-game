// "Clear and honest" (AC-M23-53 to 63): its words, and what it adds to the game, for its logic and browser tests. Reads files only (no DOM, no
// Playwright). A changed sentence is one line in tests/fixtures/m23/clear-words.json, and one in the game.
//
// CONTRACT for the build (docs/acceptance/M23-clear-and-honest.md). src/game.ts, Game gains:
//   outcomeLine: string     what the Test bar says happened; '' without a test and while it runs. The bar shows this and nothing else
//   pieceLabel              the label of the piece you're placing, or null:
//     { lines: string[]     one string a line
//       by: 'end' | 'start' beside the piece's end (as you point or drag), or beside its start (by touch, with no finger down)
//       ok: boolean         false when it can't be placed: then there's one line, the reason
//       over: boolean }     placing it goes past the budget
//   goalLine: string        the result's one star target, or ''. Beside bestLine and engineerLine, and like them not in the result itself (AC-M8-21)
//   src/ui/builder.ts       Builder gains reach: { at: Vec2, radius: number } | null    the circle, in metres: while the end is too far away, and after
//                           a press there until the next press on the scene, a cancel or another tool. The refusal is `message`, which stays as long
//   src/scoring/engineer.ts engineerText gains a sixth argument, this pass's cost
//   src/learning/fix.ts     FixInput gains seen?: number, how many hints you've seen (0 if left out)
// Unchanged: ResultInfo's fields (its `banner` has the folded bridge's new sentence), fixMore(), badgeCard, builder.message.text.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';
import type { FixGame } from './fix-game';

export interface PieceLabel {
  lines: string[];
  by: 'end' | 'start';
  ok: boolean;
  over: boolean;
}
export type ClearGame = FixGame & { readonly outcomeLine: string; readonly pieceLabel: PieceLabel | null; readonly goalLine: string };
export interface Reach {
  at: { x: number; y: number };
  radius: number;
}
/** The circle, in metres. */
export const reachOf = (game: ClearGame): Reach | null => {
  const b = game.builder as unknown as { reach?: Reach | null };
  if (b.reach === undefined) throw new Error('builder.reach: not built yet');
  return b.reach;
};
/** The message on show, or null: one that stays doesn't age. */
export const messageOf = (game: ClearGame): string | null => (game.builder.telling ? game.builder.message!.text : null);

type Pair = [string, string];
interface Words {
  bar: Record<'hanging' | 'fell' | 'stuck' | 'timeout' | 'dear' | 'passed', string>;
  folded: string;
  where: { slack: string; none: Pair };
  hintButtons: string[];
  tooLong: { label: string; message: string };
  price: { one: string; both: string; leaves: string; over: string; start: Pair };
  help: { change: [string, string, string]; piers: string; steel: string; select: string };
  goal: { two: string; three: string; save: string };
  gap: { now: string; best: string };
  badge: { unlock: string; last: string };
  level3Hint2: string;
}
export const CLEAR = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m23/clear-words.json'), 'utf8')) as Words;

/** Put these in a sentence's braces. */
export const fill = (text: string, values: Readonly<Record<string, string | number>>): string => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));
export const money = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`;
export const tooLong = (m: number) => ({ label: fill(CLEAR.tooLong.label, { m: m.toFixed(1) }), message: fill(CLEAR.tooLong.message, { m: m.toFixed(1) }) });
/** The star target, with what's left to save if it's known. */
export const goal = (star: 'two' | 'three', at: number, save?: number): string => fill(CLEAR.goal[star], { money: money(at) }) + (save === undefined ? '' : fill(CLEAR.goal.save, { money: money(save) }));
