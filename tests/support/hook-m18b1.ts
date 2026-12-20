// M18b1 part of the test-hook contract (docs/acceptance/M18-real-bridges.md, "Conventions (M18b1)", "Game" and "Test hooks").
// Kept apart from hook.ts and hook-m18.ts until the build merges it in. Types and typed accessors only; no production imports.
//
//   getResult()  gains `firstPass` (this run's result gave the level its first star) and `card` (the level's card name, or null:
//                main levels, the sandbox).
//   getCard()    { open, levelId, from }: whether the bridge card (data-testid="bridge-card") is open, for which level, and whether it
//                was opened beside the result panel ('result') or from the book ('book'); levelId and from are null when closed.
//   getBook()    { open, entries }: whether the bridge book (data-testid="bridge-book") is open, and one entry per level of the
//                second pack, in order, each 'open' (the level has a star) or 'locked'.
import type { Page } from '@playwright/test';
import type { ResultInfo } from './hook';

export type CardInfo = { open: boolean; levelId: string | null; from: 'result' | 'book' | null };
export type BookInfo = { open: boolean; entries: { levelId: string; state: 'open' | 'locked' }[] };
export type CardResultInfo = ResultInfo & { firstPass: boolean; card: string | null };

interface CardHook {
  getResult(): CardResultInfo | null;
  getCard(): CardInfo;
  getBook(): BookInfo;
}

const hook = (page: Page) => page;
export const getCardResult = (page: Page): Promise<CardResultInfo | null> => hook(page).evaluate(() => (window.__bridgeTest as unknown as CardHook).getResult());
export const getCard = (page: Page): Promise<CardInfo> => hook(page).evaluate(() => (window.__bridgeTest as unknown as CardHook).getCard());
export const getBook = (page: Page): Promise<BookInfo> => hook(page).evaluate(() => (window.__bridgeTest as unknown as CardHook).getBook());
