// M18b3 part of the test-hook contract (docs/acceptance/M18-real-bridges.md, "Conventions (M18b3)", AC-M18-46 to 53).
// Kept apart from hook.ts and hook-m18b1.ts until the build merges it in. Types and typed accessors only; no production imports.
//
//   getBook()  (replaces hook-m18b1's BookInfo): { open, page, levelId, entries }
//                page      0-based index of the spread on show (null when the book is closed)
//                levelId   the level of that spread (null when closed)
//                entries   one per level of the second pack, in order, 'open' (the level has a star) or 'locked'
//              The book opens on the newest stamped spread (the passed level with the highest index), or spread 0 when none is passed.
//   getCard()  unchanged (CardInfo in hook-m18b1.ts).
//
// data-testid values (each once per page): bridge-card-drawing (the card's picture, between the kicker and the name);
//   bridge-book (dialog), bridge-book-page (data-level-id, data-state "open"|"locked", data-index; only one in the DOM),
//   bridge-book-drawing (an <svg> picture when open; an empty hatched frame, no <svg> picture, when locked),
//   bridge-book-stamp (data-state "passed"|"locked"), bridge-book-about / -name / -place / -year / -span / -link / -play (open only;
//   -link and -play are absent when locked), bridge-book-prev / -next / -close, and one bridge-book-entry per level (the tab:
//   data-level-id, data-state, aria-current on the current one).
import type { Page } from '@playwright/test';

export type BookInfoB3 = { open: boolean; page: number | null; levelId: string | null; entries: { levelId: string; state: 'open' | 'locked' }[] };

interface BookHook {
  getBook(): BookInfoB3;
}

export const getBookB3 = (page: Page): Promise<BookInfoB3> => page.evaluate(() => (window.__bridgeTest as unknown as BookHook).getBook());
