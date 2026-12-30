// M23's browser helpers: opening a level as a new or returning player, by mouse or finger; the boxes on screen; what's covered by what; and
// when each card first appeared. The views, boxes and `press` are M20a's. No app logic is copied.
//
// CONTRACT (slice 1; docs/acceptance/M23-learn-as-you-play.md, "Conventions", plus the ADDED ones):
//   "intro-card"     the level's card: its picture (an svg), "Unlocked" where it's an unlock, the title, the text, and "intro-ok" (its button)
//   "intro-ring"     one element a ring, over the support or tag it marks; it takes no presses
//   "intro-again"    "What's new here?", under the side note
//   "unlock-card"    the card beside a result; no button
//   "discovery"      the message; ADDED "discovery-burst": the burst, centred on the piece's end; absent or hidden with Reduce Motion
//   "support-card"   a support's or a pier's small card
//   Absent and hidden are the same. The words are read out once: the card is a status (or a polite live region), written once.
import { expect, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../../support/clock';
import { byTestId, toScreen } from '../../../support/game';
import { keepIntros, SEEN_KEY } from '../../../support/guide-flag';
import { drawnStructure } from '../../../support/hook-m14';
import { drawnPiers } from '../../../support/hook-m16';
import { MAIN_IDS, WORLD_IDS } from '../../../support/hook-m20';
import { PROGRESS_KEY } from '../../../support/m18-packs';
import { openApp, screen } from '../../../support/loop';
import { Fingers } from '../../../support/touch';
import type { Vec2 } from '../../../support/hook';
import { savedRecord, type Raw } from '../../m17/support/engineer';
import { bottom, right, type Box, type View } from '../../m20/support/toolbar';

export { SEEN_KEY };
const PLAY_ORDER: readonly string[] = [...MAIN_IDS, ...WORLD_IDS];

/** One star on every level before this one in play order. */
export const upTo = (id: string): Record<string, Raw> => Object.fromEntries(PLAY_ORDER.slice(0, PLAY_ORDER.indexOf(id)).map((x) => [x, savedRecord(1, null)]));

/** The way this view's player presses a control: a control pressed by finger makes the words say "tap". */
const hit = (page: Page, view: View, selector: string) => (view.touch ? page.locator(selector).tap() : page.locator(selector).click());

/**
 * Open a level as a player who has passed the levels before it, with nothing seen unless `seen` says so. Can be called again on the same
 * page: storage starts afresh each time.
 */
export async function openLevelAs(page: Page, url: string, view: View, id: string, { levels = {}, seen = '' }: { levels?: Record<string, Raw>; seen?: string } = {}): Promise<void> {
  keepIntros(page);
  if (page.url() === 'about:blank') await openApp(page, url);
  await page.evaluate(
    ([progress, save, key, text]) => {
      localStorage.clear();
      localStorage.setItem('bridge-game.guide', 'done');
      localStorage.setItem(progress, save);
      if (text) localStorage.setItem(key, text);
    },
    [PROGRESS_KEY, JSON.stringify({ version: 1, levels: { ...upTo(id), ...levels } }), SEEN_KEY, seen],
  );
  await page.reload();
  await openApp(page, url);
  await hit(page, view, '[data-testid="menu-play"]');
  await hit(page, view, `[data-testid="level-tile"][data-level-id="${id}"]`);
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id), 'fixture check').toBe(id);
  await untilDrawn(page);
}
/**
 * Wait for the open level's first frame: every support and pier place of it drawn where the camera has it. Until then the last frame is still the one
 * behind the menu, of another level, so its tags and piers aren't there to read; the cards and rings are DOM and can be there sooner.
 * (2026-12-25, timing only, approved by the coordinator: AC-M23-28 failed in CI.)
 */
export const untilDrawn = (page: Page) =>
  expect
    .poll(async () => {
      const [{ anchors }, piers] = [await drawnStructure(page), await drawnPiers(page)];
      return page.evaluate(
        ({ anchors, piers }) => {
          const hook = window.__bridgeTest!;
          const level = hook.getLevel();
          const there = level.anchors.every((a) => {
            const [at, p] = [anchors.find((d) => d.id === a.id)?.at, hook.worldToScreen(a)];
            return !!at && Math.hypot(at.x - p.x, at.y - p.y) < 1;
          });
          return there && level.pierSlots.every((s) => piers.includes(s.id));
        },
        { anchors: anchors.map(({ id, at }) => ({ id, at })), piers: piers.map((p) => p.id) },
      );
    }, 'the level is drawn')
    .toBe(true);
/** Back to the level list, and open a level from there. */
export async function reopen(page: Page, view: View, id: string): Promise<void> {
  await hit(page, view, '[data-testid="levels-button"]');
  await hit(page, view, `[data-testid="level-tile"][data-level-id="${id}"]`);
  await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(id);
}

/** Press a point of the scene, by mouse or finger. */
export async function pressScene(page: Page, view: View, world: Vec2): Promise<void> {
  const p = await toScreen(page, world);
  if (view.touch) await (await Fingers.on(page)).tap(p);
  else await page.mouse.click(p.x, p.y);
}

export const seenKey = (page: Page) => page.evaluate((k) => localStorage.getItem(k), SEEN_KEY);
export const cameraOf = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
export const freeRect = (page: Page): Promise<Box> => page.evaluate(() => (window.__bridgeTest as unknown as { getLayout(): { freeRect: Box } }).getLayout().freeRect);
export async function box(page: Page, id: string): Promise<Box> {
  const b = await byTestId(page, id).boundingBox();
  if (!b) throw new Error(`${id} isn't on the page`);
  return b;
}
/** The words on show, piece by piece, with one space between them. */
export const words = (page: Page, id: string) =>
  byTestId(page, id).evaluate((e) => {
    const out: string[] = [];
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.parentElement!.getClientRects().length) out.push(n.textContent!.trim());
    return out.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/ ([.,:?!])/g, '$1');
  });

export const inside = (b: Box, area: Box, spare = 0) => b.x >= area.x - spare && b.y >= area.y - spare && right(b) <= right(area) + spare && bottom(b) <= bottom(area) + spare;
export const covers = (a: Box, b: Box) => Math.min(right(a), right(b)) - Math.max(a.x, b.x) > 0.5 && Math.min(bottom(a), bottom(b)) - Math.max(a.y, b.y) > 0.5;

/** Record where the game draws each support's "32 kN": call before the page opens. */
export async function watchLabels(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const drawn: { x: number; y: number; width: number; height: number }[] = [];
    (window as unknown as { __labels: typeof drawn }).__labels = drawn;
    const real = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text: string, x: number, y: number, max?: number) {
      if (/^\d+ kN$/.test(text)) {
        const m = this.getTransform();
        const w = this.measureText(text).width + 10;
        drawn.push({ x: (m.a * x + m.e) / m.a - w / 2, y: (m.d * y + m.f) / m.d - 8, width: w, height: 16 });
      }
      if (max === undefined) real.call(this, text, x, y);
      else real.call(this, text, x, y, max);
    };
  });
}
/** The labels of the last frame. */
export async function kNLabels(page: Page): Promise<Box[]> {
  await page.evaluate(() => void ((window as unknown as { __labels: unknown[] }).__labels.length = 0));
  await page.evaluate((c) => window.__bridgeTest!.setCamera({ center: c.center }), await cameraOf(page));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const all = await page.evaluate(() => (window as unknown as { __labels: Box[] }).__labels);
  return [...new Map(all.map((b) => [`${Math.round(b.x)},${Math.round(b.y)}`, b])).values()];
}

/** The build area, each support's symbol and each pier's tag, on the screen. */
export async function sceneBoxes(page: Page): Promise<{ buildArea: Box; supports: Record<string, Box>; tags: Record<string, Box> }> {
  const { area, anchors, zoom } = await page.evaluate(() => {
    const hook = window.__bridgeTest!;
    const { buildArea: b, anchors } = hook.getLevel();
    const [tl, br] = [hook.worldToScreen({ x: b.minX, y: b.maxY }), hook.worldToScreen({ x: b.maxX, y: b.minY })];
    return { area: { x: tl.x, y: tl.y, width: br.x - tl.x, height: br.y - tl.y }, anchors: anchors.map((a) => ({ id: a.id, ...hook.worldToScreen(a) })), zoom: hook.getCamera().zoom };
  });
  // The triangle: about 0.7 m across, from just above its point down to its footing.
  const r = 0.35 * zoom;
  const piers = await drawnPiers(page);
  return {
    buildArea: area,
    supports: Object.fromEntries(anchors.map((a) => [a.id, { x: a.x - r, y: a.y - 0.2 * r, width: 2 * r, height: 1.5 * r }])),
    tags: Object.fromEntries(piers.filter((p) => p.tagBox).map((p) => [p.id, { x: p.tagBox!.x, y: p.tagBox!.y, width: p.tagBox!.w, height: p.tagBox!.h }])),
  };
}

/** Letters outside `id`'s own box, or a box that scrolls: 1 px to spare, as fonts differ. */
export const cutOffIn = (page: Page, id: string): Promise<string[]> =>
  byTestId(page, id).evaluate((e) => {
    const out: string[] = [];
    if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push('it scrolls');
    const b = e.getBoundingClientRect();
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects())
        if (r.width > 1 && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1)) out.push(`"${n.textContent!.trim()}" sticks out`);
    }
    return out;
  });

/** What moves by itself in or on these elements: CSS animations and transitions that are running. */
export const moving = (page: Page, ids: readonly string[]): Promise<string[]> =>
  page.evaluate(
    (ids) =>
      document.getAnimations().flatMap((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        const id = target?.closest('[data-testid]')?.getAttribute('data-testid');
        return a.playState === 'running' && id && ids.includes(id) ? [id] : [];
      }),
    ids as string[],
  );

/** Note the time (the page's own clock) at which each of these first shows: call before the page opens. */
export async function watchFirstShown(page: Page, ids: readonly string[]): Promise<void> {
  await page.addInitScript((ids) => {
    const first: Record<string, number> = {};
    (window as unknown as { __first: typeof first }).__first = first;
    const look = () => {
      for (const id of ids)
        if (!(id in first)) {
          const e = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
          if (e?.getClientRects().length && getComputedStyle(e).visibility !== 'hidden') first[id] = performance.now();
        }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, ids as string[]);
}
export const firstShown = (page: Page): Promise<Record<string, number>> => page.evaluate(() => (window as unknown as { __first: Record<string, number> }).__first);

/** Let the page's clock run on. */
export const wait = (page: Page, ms: number) => page.clock.runFor(ms);
/** Wait for a card that comes by itself. */
export async function untilShown(page: Page, id: string, maxMs = 3_000): Promise<void> {
  await fastForwardUntil(page, () => byTestId(page, id).isVisible(), maxMs, 100);
  await expect(byTestId(page, id)).toBeVisible();
}

// ---- Slice 2 ----
//
// CONTRACT (slice 2): "demo" (its title and words, a canvas, "demo-skip"; at the end "demo-again" and "demo-done"; with Reduce Motion
//   "demo-next"), "help-button" (in the toolbar), "help" (the sheet, with its tabs "help-build", "help-materials", "help-buttons" and
//   "help-forces" (M30 revision: was "help-demos"), "help-close", and on How to build "help-play-first" and "help-play-faster"),
//   ADDED "help-item": one for each tip, material and demo, each "Still to come" and each button explained. "hint-offer" and "hint-offer-close".
//   A control that's pointed out has a CSS outline (`outline`) of at least 2 px that doesn't move.
//   The app counts time from its frame loop (requestAnimationFrame), and not while the page is hidden.

/** The toolbar's controls with a drawn outline. The keyboard focus's own outline doesn't count: move the focus away first. */
export const outlined = (page: Page): Promise<string[]> =>
  page.locator('.toolbar button').evaluateAll((all) =>
    all
      .filter((e) => {
        const s = getComputedStyle(e);
        return e !== document.activeElement && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 && e.getClientRects().length > 0;
      })
      .map((e) => e.getAttribute('data-testid') ?? ''),
  );
/** Draw only four frames a second, and none while the page is hidden, so that minutes pass quickly: call after useTestBuild's clock, before the page opens. */
export async function slowFrames(page: Page): Promise<void> {
  await page.addInitScript(() => {
    let hidden = false;
    const waiting: (() => void)[] = [];
    Object.defineProperty(document, 'hidden', { get: () => hidden });
    Object.defineProperty(document, 'visibilityState', { get: () => (hidden ? 'hidden' : 'visible') });
    (window as unknown as { __hide: (h: boolean) => void }).__hide = (h) => {
      hidden = h;
      document.dispatchEvent(new Event('visibilitychange'));
      if (!h) for (const go of waiting.splice(0)) go();
    };
    window.requestAnimationFrame = (cb) => {
      const go = () => (hidden ? void waiting.push(go) : cb(performance.now()));
      return setTimeout(go, 250) as unknown as number;
    };
    window.cancelAnimationFrame = (id) => clearTimeout(id);
  });
}
export const hide = (page: Page, hidden: boolean) => page.evaluate((h) => (window as unknown as { __hide: (h: boolean) => void }).__hide(h), hidden);
