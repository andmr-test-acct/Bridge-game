// Helpers for M7 replay browser tests: the reference 12 m Warren truss, opening the replay, the scrubber, comparing
// frames exactly, and reading the live run on every frame.
import { expect, type Page } from '@playwright/test';
import { byTestId, loadFixture, openLevel } from './game';
import type { ReplayHook, ReplayInfo, SimInfoM7 } from './hook-m07';
import { replay } from './hook-m07';
import { runTest } from './loop';
import type { ResultInfo } from './hook';

/** The 12 m test gap (balance-12m: rock pin A1 at x = 0, rock roller A2 at x = 12). Its road runs from A1 to A2. */
export const ROAD = { start: { x: 0, y: 0 }, end: { x: 12, y: 0 } };

/** The reference Warren truss (designs/balance-warren.json), with its wood members in `material`. */
export function warrenDesign(material: 'wood' | 'steel' = 'wood') {
  const d = loadFixture<{ members: { id: string; a: string; b: string; material: string }[] }>('designs/balance-warren.json');
  for (const m of d.members) if (m.material === 'wood') m.material = material;
  return d;
}

/**
 * The 12 m gap with the Warren truss. Wood under the truck breaks: the first failure is a top-chord member a little
 * over 2 s in, more members break during the play-on (several in one frame), and the roller runs off its bearing.
 * Steel under the car wins after about 5.5 s.
 */
export async function openWarren(page: Page, url: string, material: 'wood' | 'steel', vehicles: string[]): Promise<void> {
  await openLevel(page, url, { ...loadFixture<Record<string, unknown>>('levels/balance-12m.json'), vehicles });
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(warrenDesign(material)));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 6, y: 0 }, zoom: 60 }));
}

/** Test the design and wait for the result panel (M6). */
export const testToResult = (page: Page): Promise<ResultInfo> => runTest(page);

/** Press Replay on the result panel and wait for the replay bar. */
export async function openReplay(page: Page): Promise<ReplayInfo> {
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  const r = await replay(page);
  expect(r, 'getReplay() while the replay is open').not.toBeNull();
  return r!;
}

export const scrubber = (page: Page) => byTestId(page, 'replay-scrubber');

/** Set the scrubber to frame k (as the range input's own value, firing input and change). */
export async function seek(page: Page, k: number): Promise<ReplayInfo> {
  await scrubber(page).fill(String(k));
  return (await replay(page))!;
}

/** Pause the replay if it is playing. */
export async function pauseReplay(page: Page): Promise<void> {
  if ((await replay(page))!.playing) await byTestId(page, 'replay-pause').click();
  expect((await replay(page))!.playing).toBe(false);
}

/** Click a control and read getReplay() in the same task, before another animation frame can move the replay. */
export function clickAndRead(page: Page, testId: string): Promise<ReplayInfo> {
  return page.evaluate((id) => {
    const control = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    if (!control) throw new Error(`no [data-testid="${id}"] control`);
    control.click();
    return (window.__bridgeTest as unknown as ReplayHook).getReplay()!;
  }, testId);
}

/** What the replay shows on its frame (everything but the play state). */
export function shown(r: ReplayInfo) {
  return { frame: r.frame, time: r.time, members: r.members, joints: r.joints, vehicles: r.vehicles, highlight: r.highlight, banner: r.banner };
}

/** The failure mark's frame (the break frame b of the first failure), or null. */
export const failureMarkFrame = (r: ReplayInfo): number | null => r.marks.find((m) => m.kind === 'failure')?.frame ?? null;

/**
 * The first place where two values differ, comparing numbers with === (so 0 and -0 are equal, as the criteria say),
 * or null when they are exactly equal.
 */
export function firstDifference(a: unknown, b: unknown, path = '$'): string | null {
  if (typeof a === 'number' && typeof b === 'number') return a === b ? null : `${path}: ${a} !== ${b}`;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b ? null : `${path}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`;
  if (Array.isArray(a) !== Array.isArray(b)) return `${path}: array vs object`;
  const ka = Object.keys(a as object).sort();
  const kb = Object.keys(b as object).sort();
  if (ka.join() !== kb.join()) return `${path}: keys [${ka.join()}] vs [${kb.join()}]`;
  for (const k of ka) {
    const d = firstDifference((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
    if (d) return d;
  }
  return null;
}

/** Index a list of `{ id }` entries by ID, so lists can be compared without depending on their order. */
export const byId = <T extends { id: string }>(xs: T[]): Record<string, T> => Object.fromEntries(xs.map((x) => [x.id, x]));

// ---- The live run, frame by frame ----

export interface LiveSample {
  frame: number;
  joints: SimInfoM7['joints'];
  members: SimInfoM7['members'];
  time: number;
  outcome: SimInfoM7['outcome'];
}

/**
 * Record getSim() on every animation frame, keyed by its frame index, from now on. Registered after the app's own
 * frame loop, so each sample is taken after that animation frame's simulation steps. In slow motion a frame lasts
 * about four animation frames, so every frame is seen.
 */
export async function startSampling(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __m7samples: Record<number, unknown> };
    w.__m7samples = {};
    const hook = window.__bridgeTest as unknown as ReplayHook;
    const tick = () => {
      const s = hook.getSim();
      if (s && !(s.frame in w.__m7samples)) w.__m7samples[s.frame] = { frame: s.frame, joints: s.joints, members: s.members, time: s.time, outcome: s.outcome };
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

export async function sampledFrames(page: Page): Promise<number[]> {
  const keys = await page.evaluate(() => Object.keys((window as unknown as { __m7samples: Record<number, unknown> }).__m7samples));
  return keys.map(Number).sort((a, b) => a - b);
}

export function samplesAt(page: Page, frames: number[]): Promise<LiveSample[]> {
  return page.evaluate((ks) => ks.map((k) => (window as unknown as { __m7samples: Record<number, LiveSample> }).__m7samples[k]), frames);
}

/** The first sampled frame on which a member is broken, or null. */
export function firstBrokenSample(page: Page): Promise<number | null> {
  return page.evaluate(() => {
    const all = Object.values((window as unknown as { __m7samples: Record<number, LiveSample> }).__m7samples);
    const broken = all.filter((s) => s.members.some((m) => m.broken)).map((s) => s.frame);
    return broken.length ? Math.min(...broken) : null;
  });
}

/** Replay seconds that pass during `ms` of real time, measured inside the page (as AC-M5-16 does for the live run). */
export function replaySecondsOver(page: Page, ms: number): Promise<number> {
  return page.evaluate(async (duration) => {
    const hook = window.__bridgeTest as unknown as ReplayHook;
    const t0 = performance.now();
    const s0 = hook.getReplay()!.time;
    while (performance.now() - t0 < duration) await new Promise((r) => requestAnimationFrame(r));
    const realElapsed = performance.now() - t0;
    return ((hook.getReplay()!.time - s0) * duration) / realElapsed;
  }, ms);
}
