// Browser-test helpers for driving the game through the test hook (M3 onwards).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { requireBuild } from './builds';
import { expectSceneDrawn, waitForHook } from './browser';
import { skipGuide } from './guide-flag';
import { fakeClockWanted, installClock } from './clock';
import type { AnalysisInfo, DesignInfo, DrawnArrow, DrawnLabel, EditorInfo, LevelInfo, Vec2 } from './hook';
import { REPO_ROOT } from './repo';
import { startStaticServer, type StaticServer } from './static-server';

export const VIEWPORT = { width: 1024, height: 700 };
/** Camera used by builder tests: 50 px per metre centred on the fixture's mirror axis. */
export const TEST_CAMERA = { center: { x: 4, y: 0 }, zoom: 50 };

export function loadFixture<T = Record<string, unknown>>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8')) as T;
}

/**
 * Serve the test build for every test in the calling file. Call at file top level.
 * A missing build is reported by each test rather than only the first.
 * Each test's page gets the fake clock (support/clock.ts) unless `realClock` is set.
 */
export function useTestBuild(options: { realClock?: boolean } = {}): { url: () => string } {
  if (!options.realClock && fakeClockWanted()) {
    test.beforeEach(async ({ page }) => {
      await installClock(page);
    });
  }
  let server: StaticServer | undefined;
  let setupError: unknown;
  test.beforeAll(async () => {
    try {
      server = await startStaticServer(requireBuild('test'));
    } catch (e) {
      setupError = e;
    }
  });
  test.afterAll(async () => {
    await server?.close();
  });
  return {
    url: () => {
      if (!server) throw setupError;
      return server.url;
    },
  };
}

/** Open the game, load a level (default: M3 builder fixture) and fix the camera. */
export async function openLevel(page: Page, url: string, level: unknown = loadFixture('levels/m3-builder.json')): Promise<void> {
  await page.setViewportSize(VIEWPORT);
  await skipGuide(page); // M23 revision: Force Analysis opens on All the forces
  await page.goto(url);
  await waitForHook(page);
  await expectSceneDrawn(page);
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), level);
  await page.evaluate((c) => window.__bridgeTest!.setCamera(c), TEST_CAMERA);
}

/** Load a design fixture (tests/fixtures/designs/<name>.json) through the hook. */
export async function loadDesignFixture(page: Page, name: string): Promise<void> {
  const json = fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs', `${name}.json`), 'utf8');
  await page.evaluate((j) => window.__bridgeTest!.loadDesign(j), json);
}

export const analysis = (page: Page): Promise<AnalysisInfo> => page.evaluate(() => window.__bridgeTest!.getAnalysis());
export const drawnArrows = (page: Page): Promise<DrawnArrow[]> => page.evaluate(() => window.__bridgeTest!.getDrawnArrows());
export const drawnLabels = (page: Page): Promise<DrawnLabel[]> => page.evaluate(() => window.__bridgeTest!.getDrawnLabels());

export const design = (page: Page): Promise<DesignInfo> => page.evaluate(() => window.__bridgeTest!.getDesign());
export const editor = (page: Page): Promise<EditorInfo> => page.evaluate(() => window.__bridgeTest!.getEditor());
export const level = (page: Page): Promise<LevelInfo> => page.evaluate(() => window.__bridgeTest!.getLevel());
export const cost = (page: Page): Promise<number> => page.evaluate(() => window.__bridgeTest!.getCost());

export async function toScreen(page: Page, p: Vec2): Promise<Vec2> {
  return page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);
}

export async function moveTo(page: Page, p: Vec2): Promise<void> {
  const s = await toScreen(page, p);
  await page.mouse.move(s.x, s.y);
}

export async function clickAt(page: Page, p: Vec2): Promise<void> {
  const s = await toScreen(page, p);
  await page.mouse.click(s.x, s.y);
}

/**
 * Place one member in the Build tool: click start, then click end.
 * Revised 2026-11-30 for AC-M13-07: from M13, placing chains on from the last joint, so once the member is placed and a
 * placement is still going (the chain), Esc ends it. Before M13 a placed member ends the placement, so there's nothing
 * to end and nothing is pressed: the helper means the same under both.
 */
export async function placeMember(page: Page, from: Vec2, to: Vec2): Promise<void> {
  const before = (await design(page)).members.length;
  await clickAt(page, from);
  await clickAt(page, to);
  if ((await design(page)).members.length > before && (await editor(page)).placing) await page.keyboard.press('Escape');
}

export async function dragFromTo(page: Page, from: Vec2, to: Vec2): Promise<void> {
  const a = await toScreen(page, from);
  const b = await toScreen(page, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
}

export const byTestId = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

/** The joint (player-made) at a world position, if any. */
export function jointAt(d: DesignInfo, p: Vec2, tol = 1e-6) {
  return d.joints.find((j) => Math.abs(j.x - p.x) <= tol && Math.abs(j.y - p.y) <= tol);
}

/** Endpoint positions of a member, resolving anchor IDs. */
export function memberEnds(d: DesignInfo, l: LevelInfo, m: DesignInfo['members'][number]): [Vec2, Vec2] {
  const pos = (id: string) => {
    const p = d.joints.find((j) => j.id === id) ?? l.anchors.find((a) => a.id === id);
    if (!p) throw new Error(`unknown joint/anchor ${id}`);
    return { x: p.x, y: p.y };
  };
  return [pos(m.a), pos(m.b)];
}

/** True if a member connects exactly these two points (in either order). */
export function connects(ends: [Vec2, Vec2], p: Vec2, q: Vec2, tol = 1e-6): boolean {
  const same = (u: Vec2, v: Vec2) => Math.abs(u.x - v.x) <= tol && Math.abs(u.y - v.y) <= tol;
  return (same(ends[0], p) && same(ends[1], q)) || (same(ends[0], q) && same(ends[1], p));
}

export async function expectDesignUnchanged(page: Page, before: DesignInfo): Promise<void> {
  expect(await design(page)).toEqual(before);
}
