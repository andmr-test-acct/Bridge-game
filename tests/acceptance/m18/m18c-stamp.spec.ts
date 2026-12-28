// M18c acceptance: the Bridge book's stamp shows the whole name and place (AC-M18-62). The shipped pack, every level passed.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-62): on every open page, the card's name and place are on the stamp in capitals, as
//   SVG text (straight or along a path). None of it is longer than its path, so no letter is left out; none leaves the stamp's own box; and
//   the name and the place keep clear of each other. How the letters are made to fit is up to the build.
// Found 2026-12-23 in today's game: "HAYDEN RAILROAD BRIDGE" is 130 units long on an arc of 119, and loses its first and last letters.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp } from '../../support/loop';
import { worldFiles } from '../../support/world-ids';
import { NEW_IDS, useWorldStarsOn } from './support/m18c';

const build = useTestBuild();

interface StampText { text: string; length: number; room: number | null; middles: { x: number; y: number }[] }

/** Each piece of text on the stamp: its drawn length, its path's length (null when straight) and where its letters are, in the stamp's units. */
const stampTexts = (page: Page): Promise<StampText[]> =>
  byTestId(page, 'bridge-book-stamp').evaluate((box) =>
    [...box.querySelectorAll('text')].map((t) => {
      const href = t.querySelector('textPath')?.getAttribute('href')?.slice(1);
      const path = href ? (document.getElementById(href) as unknown as SVGPathElement) : null;
      const middles = Array.from({ length: t.getNumberOfChars() }, (_, i) => {
        const a = t.getStartPositionOfChar(i);
        const b = t.getEndPositionOfChar(i);
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      });
      return { text: (t.textContent ?? '').trim(), length: t.getComputedTextLength(), room: path ? path.getTotalLength() : null, middles };
    }),
  );

for (const size of [{ width: 1280, height: 800 }, { width: 1024, height: 768 }]) {
  test(`AC-M18-62: at ${size.width} x ${size.height} every world level's stamp has its whole name and place, and they don't overlap`, async ({ page }) => {
    const files = worldFiles();
    expect.soft(files.map((l) => l.id), 'fixture check: the three new levels are there').toEqual(expect.arrayContaining([...NEW_IDS]));
    await page.setViewportSize(size);
    await useWorldStarsOn(page, files.map((l) => l.id));
    await openApp(page, build.url());
    await byTestId(page, 'menu-play').click();
    await byTestId(page, 'level-bridge-book').click();
    const faults: string[] = [];
    for (const [i, l] of files.entries()) {
      await byTestId(page, 'bridge-book-entry').nth(i).click();
      await expect(byTestId(page, 'bridge-book-page')).toHaveAttribute('data-level-id', l.id);
      const card = l.json.card as { name: string; place: string };
      const texts = await stampTexts(page);
      const all = texts.map((t) => t.text).join(' ');
      for (const words of [card.name, card.place]) if (!all.includes(words.toUpperCase())) faults.push(`${l.id}: "${words}" isn't on the stamp`);
      for (const t of texts) {
        // 1 unit to spare (about 1 px): CI's font hinting rounds letter widths differently.
        if (t.room !== null && t.length > t.room - 1) faults.push(`${l.id}: "${t.text}" is ${t.length.toFixed(1)} long, on a path of ${t.room.toFixed(1)}`);
        if (t.middles.some((p) => Math.hypot(p.x - 60, p.y - 60) > 56)) faults.push(`${l.id}: "${t.text}" leaves the stamp`);
      }
      const [name, place] = [card.name, card.place].map((w) => texts.filter((t) => w.toUpperCase().includes(t.text) && t.text.length > 2).flatMap((t) => t.middles));
      const gap = Math.min(...name.flatMap((a) => place.map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
      if (gap < 5) faults.push(`${l.id}: the name and the place are ${gap.toFixed(1)} apart`);
    }
    expect(faults).toEqual([]);
  });
}
