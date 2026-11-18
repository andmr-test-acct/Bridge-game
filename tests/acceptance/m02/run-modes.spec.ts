// M2 acceptance: the three ways to run the game (REQUIREMENTS §14.3).
import { spawn, type ChildProcess } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectNoProblems, expectSceneDrawn, trackProblems } from '../../support/browser';
import { SCENE_CANVAS } from '../../support/hook';
import { REPO_ROOT, tail } from '../../support/repo';
import { startStaticServer } from '../../support/static-server';

const DEV_PORT = 5199;

/** Start `npm run dev` and resolve once it serves HTTP; reject with its output if it exits. */
async function startDevServer(): Promise<{ url: string; stop: () => void }> {
  const url = `http://127.0.0.1:${DEV_PORT}/`;
  const child: ChildProcess = spawn('npm', ['run', 'dev', '--', '--port', String(DEV_PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: REPO_ROOT,
    detached: true,
    env: { ...process.env, FORCE_COLOR: '0', BROWSER: 'none' },
  });
  let output = '';
  child.stdout?.on('data', (d) => (output += d));
  child.stderr?.on('data', (d) => (output += d));
  const stop = () => {
    try {
      if (child.pid) process.kill(-child.pid, 'SIGTERM');
    } catch {
      /* already stopped */
    }
  };
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`npm run dev exited with code ${child.exitCode}:\n${tail(output)}`);
    try {
      const res = await fetch(url);
      if (res.ok) return { url, stop };
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  stop();
  throw new Error(`npm run dev did not start within 30 s:\n${tail(output)}`);
}

test('AC-M2-01: npm run dev serves the game with a full-window canvas and no console errors', async ({ page }) => {
  const server = await startDevServer();
  try {
    const problems = trackProblems(page);
    await page.setViewportSize({ width: 1024, height: 700 });
    await page.goto(server.url);
    await expectSceneDrawn(page);
    const box = await page.locator(SCENE_CANVAS).boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(box!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(box!.width - 1024)).toBeLessThanOrEqual(1);
    expect(Math.abs(box!.height - 700)).toBeLessThanOrEqual(1);
    expectNoProblems(problems);
  } finally {
    server.stop();
  }
});

test.describe('offline single file', () => {
  test.use({ offline: true });

  test('AC-M2-04: bridge-game.html opened from file:// with the network off draws the scene with no errors', async ({ page }) => {
    const file = requireBuild('single');
    const problems = trackProblems(page);
    await page.goto(pathToFileURL(file).href);
    await expectSceneDrawn(page);
    expectNoProblems(problems, { requests: true });
  });
});

test('AC-M2-05: dist/ served under /Bridge-game/ (like GitHub Pages) loads with no failed requests', async ({ page }) => {
  const dir = requireBuild('prod');
  const server = await startStaticServer(dir, '/Bridge-game/');
  try {
    const problems = trackProblems(page);
    await page.goto(server.url);
    await expectSceneDrawn(page);
    expectNoProblems(problems, { requests: true });
  } finally {
    await server.close();
  }
});
