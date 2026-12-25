// Force Analysis's strip on the page, for its browser tests: opening it, picking, what it covers, its scale and key, and reading pixels. No app logic
// is copied.
//
// CONTRACT for the build (docs/acceptance/M23-force-analysis.md, "Conventions", plus the ADDED ones):
//   "forces-panel"    the strip: a named region ("Force Analysis"), with "forces-hard", "forces-pull", "forces-all" (aria-pressed on the one in use;
//                     disabled while they're off), "forces-close", "forces-title", "forces-text", "forces-source", "forces-scale" and "forces-key"
//   ADDED             "forces-scale-limit" (the mark at the limit) and "forces-scale-pointer" (hidden or absent with nothing to point at), inside
//                     "forces-scale". The scale runs evenly from 0 at its left edge to the limit's mark
//   ADDED             in "forces-key", each entry is an element with data-key ("ok", "warn", "near"; "compression", "tension", "slack", "near") which
//                     holds its words and, for each swatch, one `i`
//   Everything of today's under All the forces is inside the strip, with its own test ID. In the compare view "analysis-bar" is across the top, as
//   today, and there's no strip.
//   What's read out is in a polite live region or a status, anywhere on the page.
import crypto from 'node:crypto';
import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import type { Vec2 } from '../../../support/hook';
import { SCENE_CANVAS } from '../../../support/hook';
import { drawnStructure } from '../../../support/hook-m14';
import { drawnVehicles } from '../../../support/hook-m14b';
import { useDesign } from '../../../support/loop';
import * as flags from '../../../support/guide-flag';
import { Fingers } from '../../../support/touch';
import { press, type Box, type View } from '../../m20/support/toolbar';
import { failOn, goTo, openFix, pause, seenAll } from './fix-page';
import type { ForcesInfo, ForcesView } from './forces-words';
import { openLevelAs } from './page';

export const forces = (page: Page): Promise<ForcesInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as { getForces(): ForcesInfo | null }).getForces());
export const said = async (page: Page) => [await byTestId(page, 'forces-title').textContent(), await byTestId(page, 'forces-text').textContent()];
export const strip = (page: Page) => byTestId(page, 'forces-panel');

/**
 * The tests' shared openers choose All the forces for every page, so that earlier tests see what they always saw (tests/m23-updates/forces-strip.patch).
 * These tests start as a new player does. Nothing to do until that patch is in.
 */
const asNew = (page: Page) => (flags as { keepForces?: (page: Page) => void }).keepForces?.(page);
export async function openAsNew(page: Page, url: string, view: View, id: string): Promise<void> {
  asNew(page);
  await openLevelAs(page, url, view, id, seenAll(id));
}
/** Open a level with this bridge, and Force Analysis from the toolbar. */
export async function openForces(page: Page, url: string, view: View, id: string, design: unknown, which: ForcesView = 'hard'): Promise<void> {
  await openAsNew(page, url, view, id);
  await useDesign(page, design);
  await toggle(page, view, which);
}
/** The same on a custom level. */
export async function openCustom(page: Page, url: string, view: View, level: unknown, design: unknown, which: ForcesView = 'hard'): Promise<void> {
  await openAsNew(page, url, view, 'first-crossing');
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), level);
  await useDesign(page, design);
  await toggle(page, view, which);
}
async function toggle(page: Page, view: View, which: ForcesView): Promise<void> {
  await press(page, view, 'analysis-toggle');
  await expect(strip(page), 'the strip').toBeVisible();
  if (which !== 'hard') await show(page, view, which);
}
export async function show(page: Page, view: View, which: ForcesView): Promise<void> {
  await expect(byTestId(page, `forces-${which}`)).toBeVisible(); // so that a missing button fails at once
  await pause(page, view);
  await press(page, view, `forces-${which}`);
  await expect(byTestId(page, `forces-${which}`)).toHaveAttribute('aria-pressed', 'true');
}
/** Fail it, then Help me fix it, Where, Open Force Analysis. */
export async function openFromTest(page: Page, url: string, view: View, id: string, design: unknown): Promise<void> {
  asNew(page);
  await failOn(page, url, view, id, design);
  await openFix(page, view);
  await goTo(page, view, 'where');
  await pause(page, view);
  await press(page, view, 'fix-more');
  await expect(strip(page), 'the strip').toBeVisible();
}

/** Where a piece is on the screen: a point on it clear of its joints and of every other piece. */
export async function onPiece(page: Page, id: string): Promise<Vec2> {
  const { members, joints, anchors } = await drawnStructure(page);
  const me = members.find((m) => m.id === id)!;
  const away = (p: Vec2, a: Vec2, b: Vec2) => {
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  const score = (p: Vec2) => Math.min(...members.filter((m) => m !== me).map((m) => away(p, m.from, m.to)), ...[...joints, ...anchors].map((j) => Math.hypot(j.at.x - p.x, j.at.y - p.y) - 12));
  const spots = [0.5, 0.4, 0.6, 0.3, 0.7].map((t) => ({ x: me.from.x + (me.to.x - me.from.x) * t, y: me.from.y + (me.to.y - me.from.y) * t }));
  return spots.sort((p, q) => score(q) - score(p))[0];
}
/** Pick a piece as this player does: by mouse with Select, by finger with a tap. */
export async function pickPiece(page: Page, view: View, id: string): Promise<void> {
  if (!view.touch) await press(page, view, 'tool-select');
  const p = await onPiece(page, id);
  if (view.touch) await (await Fingers.on(page)).tap(p);
  else await page.mouse.click(p.x, p.y);
  await expect.poll(async () => (await forces(page))?.picked, `${id} is picked`).toEqual({ kind: 'member', id });
}
/** Take the mouse off the bridge. */
export const mouseAway = (page: Page) => page.mouse.move(700, 130);

const around = (points: readonly Vec2[], r: number): Box => {
  const [x, y] = [Math.min(...points.map((p) => p.x)) - r, Math.min(...points.map((p) => p.y)) - r];
  return { x, y, width: Math.max(...points.map((p) => p.x)) + r - x, height: Math.max(...points.map((p) => p.y)) + r - y };
};
/** Every piece, joint, support and vehicle, as drawn. */
export async function bridgeBoxes(page: Page): Promise<[string, Box][]> {
  const s = await drawnStructure(page);
  return [
    ...s.members.map((m): [string, Box] => [`piece ${m.id}`, around([m.from, m.to], m.width / 2)]),
    ...s.joints.map((j): [string, Box] => [`joint ${j.id}`, around([j.at], j.radius)]),
    ...s.anchors.map((a): [string, Box] => [`support ${a.id}`, around([a.at, { x: a.at.x, y: a.at.y + a.size }], 2)]),
    ...(await drawnVehicles(page)).map((v): [string, Box] => [`vehicle ${v.index}`, around(v.box, 0)]),
  ];
}

// ---- Pixels ----

/** How much of a picture's middle row is white, and how often it turns white and back, for one element: tells a striped swatch from a plain one. */
export async function whiteIn(page: Page, element: Locator): Promise<{ share: number; turns: number }> {
  const png = (await element.screenshot({ scale: 'device' })).toString('base64');
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement('canvas');
    [c.width, c.height] = [img.width, img.height];
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const row = ctx.getImageData(0, Math.floor(c.height / 2), c.width, 1).data;
    // Away from the edges, where a swatch may have an outline.
    const light: boolean[] = [];
    for (let x = 3; x < c.width - 3; x++) light.push(Math.min(row[4 * x], row[4 * x + 1], row[4 * x + 2]) > 165);
    return { share: light.filter(Boolean).length / light.length, turns: light.filter((l, i) => i > 0 && l !== light[i - 1]).length };
  }, png);
}

export interface Marked {
  /** How much of the piece's middle line is white, and how often that changes. */
  share: number;
  turns: number;
  /** How much of the line just outside the piece is white: nothing sticks out. */
  outside: number;
  /** How far along the piece the white near its upper edge must be moved to match the white near its lower edge (px): 0 for upright bars. */
  lean: number;
  /** The middle line itself, as 0s and 1s. */
  line: string;
}
/**
 * The white on a piece, read from a canvas along lines beside its middle line, clear of its joints and of whatever is over it. `colour` is the piece's
 * own colour: white is what's lighter than half way from it. One device pixel to a CSS one.
 */
export const whiteOn = (page: Page, m: { from: Vec2; to: Vec2; width: number }, canvas: string = SCENE_CANVAS, skip = 16): Promise<Marked> =>
  page.evaluate(
    ({ m, canvas, skip }) => {
      const c = document.querySelector<HTMLCanvasElement>(canvas)!;
      const ctx = c.getContext('2d')!;
      const k = c.width / c.getBoundingClientRect().width;
      const len = Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y);
      const d = { x: (m.to.x - m.from.x) / len, y: (m.to.y - m.from.y) / len };
      let n = { x: d.y, y: -d.x };
      if (n.y > 0) n = { x: -n.x, y: -n.y };
      const image = ctx.getImageData(0, 0, c.width, c.height);
      const row = (off: number) => {
        const out: number[] = [];
        for (let t = skip; t <= len - skip; t++) {
          const [x, y] = [Math.floor((m.from.x + d.x * t + n.x * off) * k), Math.floor((m.from.y + d.y * t + n.y * off) * k)];
          const i = 4 * (y * c.width + x);
          out.push(Math.min(image.data[i], image.data[i + 1], image.data[i + 2]) > 150 ? 1 : 0);
        }
        return out;
      };
      const mid = row(0);
      const [up, down] = [row(m.width / 4), row(-m.width / 4)];
      let best = { lean: 0, same: -1 };
      for (let s = -12; s <= 12; s++) {
        let [same, all] = [0, 0];
        for (let i = 0; i < up.length; i++) if (i + s >= 0 && i + s < down.length) [same, all] = [same + +(up[i] === down[i + s]), all + 1];
        const score = same / all - Math.abs(s) * 1e-4;
        if (score > best.same) best = { lean: s, same: score };
      }
      const outer = [...row(m.width / 2 + 1.2), ...row(-m.width / 2 - 1.2)];
      const mean = (a: number[]) => a.reduce((p, q) => p + q, 0) / a.length;
      return { share: mean(mid), turns: mid.filter((v, i) => i > 0 && v !== mid[i - 1]).length, outside: mean(outer), lean: best.lean, line: mid.join('') };
    },
    { m: { from: m.from, to: m.to, width: m.width }, canvas, skip },
  );

// ---- Everything engineers have today (AC-M23-72) ----

/** Everything Force Analysis says under All the forces, word for word, and its numbers in full, as a fingerprint (to 6 decimals). */
export async function everything(page: Page): Promise<{ words: Record<string, string | string[]>; numbers: string }> {
  const words = await page.evaluate(() => {
    const out: Record<string, string | string[]> = {};
    const shown = (id: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)].filter((e) => !e.hidden && !e.closest('[hidden]')).map((e) => e.textContent!.trim());
    for (const id of ['analysis-legend', 'analysis-legend-stone', 'analysis-mode-note', 'analysis-scale', 'analysis-overloaded', 'analysis-explainer', 'fbd-sum-x', 'fbd-sum-y', 'member-tooltip', 'vehicle-position-label']) out[id] = shown(id)[0] ?? '';
    for (const id of ['fbd-row', 'fbd-load-part']) out[id] = shown(id);
    out.fbd = document.querySelector<HTMLElement>('[data-testid="fbd-panel"]:not([hidden]) .fbd-title')?.textContent ?? '';
    out.supports = [...document.querySelectorAll('[data-testid^="anchor-label-"]')].map((e) => e.textContent!.trim());
    out.cases = [...document.querySelectorAll('[data-testid="load-case"] option')].map((e) => e.textContent!);
    out.modes = ['scaled', 'capacity'].map((m) => shown(`analysis-mode-${m}`)[0] ?? '');
    return out;
  });
  const numbers = await page.evaluate(() => {
    const hook = window.__bridgeTest!;
    const a = hook.getAnalysis() as unknown as Record<string, unknown>;
    const { members, reactions, fbd, critical, vehicle, vehiclePosition } = a;
    const text = JSON.stringify([members, reactions, fbd, critical, vehicle, vehiclePosition, hook.getDrawnArrows().map((x) => [x.kind, x.id, x.head]), (hook.getDrawnLabels() as unknown as { kind: string; id: string; text: string }[]).map((x) => [x.kind, x.id, x.text])], (_, v) => (typeof v === 'number' ? Number(v.toFixed(6)) + 0 : v));
    return text;
  });
  return { words, numbers: crypto.createHash('sha256').update(numbers).digest('hex').slice(0, 16) };
}

/** Letters of the strip outside its box, or a strip that scrolls: 1 px to spare. Words only for a screen reader sit in a box of a pixel or so. */
export const cutOff = (page: Page): Promise<string[]> =>
  strip(page).evaluate((e) => {
    const out: string[] = [];
    if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(`it scrolls: ${e.scrollWidth} x ${e.scrollHeight} in ${e.clientWidth} x ${e.clientHeight}`);
    const b = e.getBoundingClientRect();
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement!.getBoundingClientRect().width <= 1.5) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects())
        if (r.width > 1 && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1)) out.push(`"${n.textContent!.trim()}" sticks out`);
    }
    return out;
  });
