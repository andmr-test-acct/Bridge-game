// M2 acceptance: the test hook exists only in test builds (TESTING.md §6).
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectSceneDrawn, waitForHook } from '../../support/browser';
import { startStaticServer } from '../../support/static-server';

const hookType = () => typeof window.__bridgeTest;

test('AC-M2-14: the test build exposes window.__bridgeTest', async ({ page }) => {
  const server = await startStaticServer(requireBuild('test'));
  try {
    await page.goto(server.url);
    await waitForHook(page);
    expect(await page.evaluate(hookType)).toBe('object');
  } finally {
    await server.close();
  }
});

test('AC-M2-14: the production dist/ build does not expose window.__bridgeTest', async ({ page }) => {
  const server = await startStaticServer(requireBuild('prod'));
  try {
    await page.goto(server.url);
    await expectSceneDrawn(page);
    expect(await page.evaluate(hookType)).toBe('undefined');
  } finally {
    await server.close();
  }
});

test('AC-M2-14: bridge-game.html does not expose window.__bridgeTest', async ({ page }) => {
  await page.goto(pathToFileURL(requireBuild('single')).href);
  await expectSceneDrawn(page);
  expect(await page.evaluate(hookType)).toBe('undefined');
});
