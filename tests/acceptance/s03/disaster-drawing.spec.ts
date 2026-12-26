// AC-S3-09: a disaster replay draws the ground, supports and road ends moved by each frame's recorded offset, and
// ordinary drawing is unchanged. Contract: hook.ts in this folder. Positions are read from the hook; pictures are the
// scene canvas's own pixels.
import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { expectSceneDrawn, waitForHook } from '../../support/browser';
import { byTestId, useTestBuild, VIEWPORT } from '../../support/game';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { drawnStructure } from '../../support/hook-m14';
import { setSceneryClock } from '../../support/hook-m14c';
import { replay } from '../../support/hook-m07';
import { openWarren, openReplay, seek } from '../../support/replay';
import { runTest } from '../../support/loop';
import { startStaticServer } from '../../support/static-server';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';
import { baseRevision, buildBaseTest } from './base-build';
import { drawnGround, openEventReplay as openHook, replayEvent } from './hook';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const STARTER = (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/sandbox/starter-bridge.json'), 'utf8')) as { design: unknown }).design;
const PLAN = { version: 1, kind: 'quake', strength: 'severe', startFrame: 30, seed: 1 } as const;
const FRAMES = 180;
const ZOOM = 60;

async function openStarter(page: Page, url: string): Promise<void> {
  await page.setViewportSize(VIEWPORT);
  await page.goto(url);
  await waitForHook(page);
  await expectSceneDrawn(page);
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), DEFAULT_LEVEL);
  await page.evaluate((d) => window.__bridgeTest!.loadDesign(d), JSON.stringify(STARTER));
  await page.evaluate((zoom) => window.__bridgeTest!.setCamera({ center: { x: 6, y: 0 }, zoom }), ZOOM);
  await setSceneryClock(page, 0);
}

/** Open the disaster replay, saying plainly when the build has no way to yet. */
async function openEventReplay(page: Page, plan: Parameters<typeof openHook>[1], frameCount: number): Promise<void> {
  expect(await page.evaluate(() => 'openEventReplay' in window.__bridgeTest!), 'the test hook can open a disaster replay (openEventReplay)').toBe(true);
  await openHook(page, plan, frameCount);
}

const picture = (page: Page) => byTestId(page, 'scene-canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const toScreen = (page: Page, p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);
const frames = async (page: Page) => {
  await seek(page, 0);
  const found: { frame: number; size: number }[] = [];
  for (let k = 36; k <= FRAMES; k += 6) {
    await seek(page, k);
    const e = await replayEvent(page);
    if (e?.acting) found.push({ frame: k, size: Math.hypot(e.offset.x, e.offset.y) * ZOOM });
  }
  return found.sort((a, b) => b.size - a.size);
};

/** Supports, road ends and ground are all where the recorded offset puts them on this frame. */
async function expectMoved(page: Page, k: number): Promise<void> {
  await seek(page, k);
  const e = await replayEvent(page);
  const offset = e?.offset ?? { x: 0, y: 0 };
  const near = (got: { x: number; y: number }, want: { x: number; y: number }, what: string) => {
    expect(Math.abs(got.x - want.x), `${what} x at frame ${k}`).toBeLessThan(0.5);
    expect(Math.abs(got.y - want.y), `${what} y at frame ${k}`).toBeLessThan(0.5);
  };
  const ground = await drawnGround(page);
  const zero = await toScreen(page, { x: 0, y: 0 });
  const moved = await toScreen(page, offset);
  near(ground.shift, { x: moved.x - zero.x, y: moved.y - zero.y }, 'the ground');
  const { anchors } = await drawnStructure(page);
  expect(anchors.length, 'fixture check: the supports are drawn').toBe(DEFAULT_LEVEL.anchors.length);
  // Revised 2026-12-26 (supports drawn where the simulation has them, after a break drags a roller; found in the PR B build; the user agreed)
  const { joints } = (await replay(page))!;
  for (const a of DEFAULT_LEVEL.anchors) {
    const joint = joints.find((j) => j.id === a.id)!;
    near(anchors.find((d) => d.id === a.id)!.at, await toScreen(page, { x: joint.x + offset.x, y: joint.y + offset.y }), `support ${a.id}`);
  }
  expect(ground.roadEnds).toHaveLength(2);
  for (const [i, x] of [0, 12].entries()) near(ground.roadEnds[i], await toScreen(page, { x: x + offset.x, y: offset.y }), `road end ${i}`);
}

test('AC-S3-09: the ground, supports and road ends are drawn moved by the recorded offset at each frame', async ({ page }) => {
  await openStarter(page, build.url());
  await openEventReplay(page, PLAN, FRAMES);
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await expectMoved(page, 0);
  const acting = await frames(page);
  expect(acting.length, 'fixture check: frames while the ground shakes').toBeGreaterThan(3);
  expect(acting[0].size, 'fixture check: an offset you can see').toBeGreaterThanOrEqual(1);
  for (const f of acting.slice(0, 4)) await expectMoved(page, f.frame);
});

test('AC-S3-09: stepping and scrubbing show the same picture for the same frame', async ({ page }) => {
  await openStarter(page, build.url());
  await openEventReplay(page, PLAN, FRAMES);
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  const k = (await frames(page))[0]?.frame;
  expect(k, 'fixture check: a shaking frame').toBeGreaterThan(0);
  await seek(page, k);
  await drawnStructure(page);
  const scrubbed = await picture(page);
  await seek(page, 0);
  await drawnStructure(page);
  expect(await picture(page), 'fixture check: frames look different').not.toBe(scrubbed);
  await seek(page, k - 1);
  await byTestId(page, 'replay-step-forward').click();
  expect((await replay(page))!.frame).toBe(k);
  await drawnStructure(page);
  expect(await picture(page)).toBe(scrubbed);
  await seek(page, FRAMES);
  await seek(page, k);
  await drawnStructure(page);
  expect(await picture(page)).toBe(scrubbed);
});

test('AC-S3-09: with Reduce Motion the offset is still drawn and the camera does not shake', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openStarter(page, build.url());
  await openEventReplay(page, PLAN, FRAMES);
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  const still = await camera(page);
  const acting = await frames(page);
  expect(acting[0]?.size ?? 0, 'fixture check: an offset you can see').toBeGreaterThanOrEqual(1);
  for (const f of acting.slice(0, 4)) {
    await expectMoved(page, f.frame);
    expect(await camera(page)).toEqual(still);
  }
});

/** The pictures of an ordinary run that passes (the starter) and one that breaks (wood Warren under the truck). */
async function ordinaryPictures(page: Page, url: string): Promise<string[]> {
  const shots: string[] = [];
  const shot = async () => {
    await drawnStructure(page);
    shots.push(await picture(page));
  };
  const replayShots = async (at: number[]) => {
    await openReplay(page);
    for (const k of at) {
      await seek(page, k);
      await shot();
    }
  };
  await openStarter(page, url);
  await shot(); // Build
  expect((await runTest(page)).passed, 'fixture check: the starter crosses').toBe(true);
  await shot(); // the stopped test
  await replayShots([0, 60, 150, 300]);
  await openWarren(page, url, 'wood', ['truck']);
  await setSceneryClock(page, 0);
  expect((await runTest(page)).passed, 'fixture check: the wood truss breaks').toBe(false);
  await shot();
  await replayShots([0, 90, 150, 200]);
  return shots;
}

// Passes while nothing has changed. A base that already draws disasters has nothing "before this slice" to compare
// with, so the comparison is skipped there (after PR B merges).
test('AC-S3-09: ordinary test and replay drawing has the same canvas pixels as before this slice', async ({ page }) => {
  test.setTimeout(180_000); // builds the base revision once
  const sha = baseRevision();
  const server = await startStaticServer(buildBaseTest(sha));
  try {
    await page.setViewportSize(VIEWPORT);
    await page.goto(server.url);
    await waitForHook(page);
    test.skip(await page.evaluate(() => 'getDrawnGround' in window.__bridgeTest!), `the base ${sha} already draws disasters`);
    const before = await ordinaryPictures(page, server.url);
    const after = await ordinaryPictures(page, build.url());
    expect(before.length).toBe(11);
    expect(new Set(before).size, 'fixture check: the pictures differ from each other').toBeGreaterThan(6);
    expect(after.map((p, i) => (p === before[i] ? i : `picture ${i} differs from ${sha}`))).toEqual(before.map((_, i) => i));
  } finally {
    await server.close();
  }
});
