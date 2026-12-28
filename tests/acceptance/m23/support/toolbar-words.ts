// The new toolbar (H+ Light): its words, and what the game gains for it. Reads files only (no DOM, no Playwright), so Vitest and Playwright share it.
// A changed sentence is one line in tests/fixtures/m23/toolbar-words.json, and one in the game.
//
// CONTRACT for the build (docs/acceptance/M23-toolbar.md): src/game.ts, Game gains, all plain text without markup:
//     materialPrices: { id, text, on, locked, tooLong }[]   what each material's button says now, in the toolbar's order. `on` has the tick
//     buildLine: { text, at: 'top' | 'bottom' } | null      the short message under the toolbar, or the line in the card's place
//     canPickPiece: boolean                                 the card on show offers Select a piece
//     pickPiece()                                           Select a piece: closes the card and turns on Select, with nothing picked
//     mirrorIntro: boolean                                  Mirror's introduction, when it's its turn
//     closeMirrorIntro()                                    its Got it
//   localStorage 'bridge-game.seen' gains 'mirror': it's been shown, or Mirror has been used. Nothing else is saved.
//   hudModel().over is "Over by $1".
import fs from 'node:fs';
import path from 'node:path';
import { MATERIALS, type MaterialId } from '../../../../src/core/materials';
import { REPO_ROOT } from '../../../support/repo';
import type { FixGame } from './fix-game';

interface Words {
  price: Record<'each' | 'more' | 'less' | 'current' | 'locked' | 'tooLong', string>;
  line: Record<'place' | 'mirrored' | 'pick' | 'piece' | 'joint' | 'erase', string>;
  card: Record<'select' | 'ok' | 'ask' | 'changed', string>;
  /** A bridge that held and cost too much (AC-M23-42, 46). The earlier tests read the same words from fix-words.json. */
  dear: Record<'title' | 'cheaper' | 'shape', string> & Record<'whyCheaper' | 'whyShape', [string, string]>;
  mirror: Record<'text' | 'ok', string>;
  speed: Record<'name' | 'normal' | 'slow', string>;
  hint: Record<'button' | 'left' | 'seen', string>;
  budget: Record<'over', string>;
  said: Record<'changed', string>;
}
export const T = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m23/toolbar-words.json'), 'utf8')) as Words;

const nameOf = (id: string) => MATERIALS[id as MaterialId].name;
/** Put the values in: {tap} is "Tap" or "Click", {material} "wood", {Material} "Wood". */
export const say = (text: string, { touch = false, material = 'wood', n = 0, cost = '' }: { touch?: boolean; material?: string; n?: number; cost?: string } = {}): string =>
  text
    .replace('{tap}', touch ? 'Tap' : 'Click')
    .replace('{material}', nameOf(material).toLowerCase())
    .replace('{Material}', nameOf(material))
    .replace('{cost}', cost)
    .replace('{n}', String(n));
export const perMetre = (id: string) => say(T.price.each, { n: MATERIALS[id as MaterialId].costPerMetre });
/** What a change says: "+$200" or "−$100". */
export const change = (by: number) => say(by < 0 ? T.price.less : T.price.more, { n: Math.abs(by) });

export interface MaterialPrice {
  id: string;
  text: string;
  on: boolean;
  locked: boolean;
  tooLong: boolean;
}
export type ToolGame = FixGame & {
  readonly materialPrices: readonly MaterialPrice[];
  readonly buildLine: { text: string; at: 'top' | 'bottom' } | null;
  readonly canPickPiece: boolean;
  pickPiece(): void;
  readonly mirrorIntro: boolean;
  closeMirrorIntro(): void;
};
