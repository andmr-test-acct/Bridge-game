// M37: the shelf fits (AC-M37-08), at the four sizes, with every level passed and ten saves. Contract: support.ts.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { MAIN_IDS, WORLD_IDS } from '../../support/hook-m20';
import { LONG, seedSaves } from '../s06/support';
import { own, reference } from './fixtures';
import { GROUPS, openGroup, openSeeded, openShelf, shelfOf, TITLES } from './support';

const build = useTestBuild();
const ALL = Object.fromEntries([...MAIN_IDS, ...WORLD_IDS].map((id) => [id, own(reference(id))]));
const SAVES = seedSaves([...Array.from({ length: 9 }, (_, i) => ({ name: `My long saved bridge number ${i + 1}` })), { name: LONG }]);

/**
 * What's wrong on the shelf as it's scrolled now: it scrolls sideways, a name is cut off, a button is under 44 px by touch, or Cancel is
 * out of view or over part of another button or heading (as much of it as its scrolling box shows).
 */
const faults = (page: Page, touch: boolean) =>
  shelfOf(page).evaluate((shelf, touch) => {
    const out: string[] = [];
    for (const e of [shelf, ...shelf.querySelectorAll<HTMLElement>('*')])
      if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1) out.push('scrolls sideways');
    const buttons = [...shelf.querySelectorAll<HTMLButtonElement>('button')].filter((b) => b.checkVisibility({ visibilityProperty: true }));
    const cancel = buttons.find((b) => b.textContent!.trim() === 'Cancel');
    if (!cancel) return [...out, 'no Cancel'];
    const c = cancel.getBoundingClientRect();
    const s = shelf.getBoundingClientRect();
    if (c.top < s.top - 1 || c.bottom > Math.min(s.bottom, innerHeight) + 1 || c.left < -1 || c.right > innerWidth + 1) out.push('Cancel is out of view');
    for (const b of buttons) {
      const r = b.getBoundingClientRect();
      const name = b.textContent!.trim();
      if (b.scrollWidth > b.clientWidth + 1 || [...b.querySelectorAll<HTMLElement>('*')].some((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)) out.push(`${name}: cut off`);
      if (touch && (r.width < 43.99 || r.height < 43.99)) out.push(`${name}: ${r.width} × ${r.height}`);
      if (b === cancel) continue;
      let [top, bottom, left, right] = [r.top, r.bottom, r.left, r.right];
      for (let e = b.parentElement; e && e !== shelf.parentElement; e = e.parentElement) {
        if (getComputedStyle(e).overflowY === 'visible') continue;
        const q = e.getBoundingClientRect();
        [top, bottom, left, right] = [Math.max(top, q.top), Math.min(bottom, q.bottom), Math.max(left, q.left), Math.min(right, q.right)];
      }
      if (Math.min(right, c.right) - Math.max(left, c.left) > 1 && Math.min(bottom, c.bottom) - Math.max(top, c.top) > 1) out.push(`Cancel covers ${name}`);
    }
    return out;
  }, touch);

const scrollTo = (page: Page, share: number) =>
  shelfOf(page).evaluate((shelf, share) => {
    for (const e of [shelf, ...shelf.querySelectorAll<HTMLElement>('*')]) e.scrollTop = share * (e.scrollHeight - e.clientHeight);
  }, share);

for (const [touch, sizes] of [[true, [{ width: 1024, height: 768 }, { width: 1180, height: 820 }]], [false, [{ width: 1366, height: 768 }, { width: 1280, height: 720 }]]] as const)
  test.describe(touch ? 'by touch' : 'by mouse', () => {
    test.use({ viewport: sizes[0], hasTouch: touch, deviceScaleFactor: 1 });
    test(`AC-M37-08: ${touch ? 'by touch' : 'by mouse'}: every group fits with every level passed and ten saves`, async ({ page }) => {
      test.setTimeout(45_000);
      await openSeeded(page, build.url(), ALL, SAVES);
      await openShelf(page);
      for (const size of sizes) {
        await page.setViewportSize(size);
        for (const g of GROUPS) {
          await openGroup(page, g);
          for (const share of [0, 0.5, 1]) {
            await scrollTo(page, share);
            expect(await faults(page, touch), `${size.width} × ${size.height}, ${TITLES[g]}, scrolled ${share}`).toEqual([]);
          }
        }
      }
    });
  });
