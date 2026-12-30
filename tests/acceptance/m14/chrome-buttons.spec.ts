// M14e1 acceptance, buttons (AC-M14-31): outlined, a lip that presses, grape for the main action, a clear "on", disabled, the
// swatches' look kept, the result title in ink, and no physics colours in the chrome. docs/acceptance/M14-visual-polish.md.
//
// Contract (the stylesheet takes its values from CHROME, src/ui/chrome.ts):
//   every `#ui button` (the level tiles are cards, not checked here): white fill, 2 px solid #1e1b2e border, box-shadow
//   `0 3px 0 0 rgba(30, 27, 46, 0.18)`; corners 6 px on the toolbar when the pointer isn't coarse, else 10 px (touch keeps 10).
//   `:active`: transform translateY(2px), lip `0 1px 0 0 rgba(...)`, offsetTop / offsetLeft unchanged; reduced motion: no
//   transform, the lip still shrinks. `.primary`: fill and border #5a2d82, white text; hover is darker. `aria-pressed="true"`:
//   fill #f1e9f8, border #5a2d82, an `inset 0 0 0 2px #5a2d82` ring in the shadow, text #5a2d82, the weight it has when off.
//   `:disabled`: opacity 0.4, no lip, no press. `.swatch` inside a material button: 12 px, 1 px solid ink, 3 px corners, on or off.
//   `result-level` / `result-status`: #1e1b2e, weight 800 (every outcome; revised 2026-12-09 for AC-M14-43, was 700).
// Colour-mode toggles (AC-M13-16): text against fill at least 4.5:1, on and off (decided Q2). Physics colours: no computed text, fill
// or border colour in #ui is within CIEDE2000 10 of STRESS_COLOURS, BROKEN_COLOUR, #2e7d32, #1f6feb or #c62828, except inside
// `.legend`, `failure-banner`, `analysis-message`, `.compare-figures` and the replay scrubber's `.replay-marks` (revised 2026-12-09).
import { expect, test } from '@playwright/test';
import { contrastRatio, deltaE2000 } from '../../../src/render/looks';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import { byTestId, useTestBuild } from '../../support/game';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { GRAPE_RGB, INK_RGB, TINT_RGB, V_1024, V_IPAD, V_LAPTOP, WHITE_RGB, factsOf, near, walkAll, type StateName, type Viewport } from '../../support/m14e-states';

const build = useTestBuild();
const LIP = 'rgba(30, 27, 46, 0.18) 0px 3px 0px 0px';
const LIP_PRESSED = 'rgba(30, 27, 46, 0.18) 0px 1px 0px 0px';
const GRAPE_BORDER = `2px solid ${GRAPE_RGB}`;
const INK_BORDER = `2px solid ${INK_RGB}`;
const BUTTONS = '#ui button:not(.level-tile)';
// Revised 2026-12-30 (M32; the user agreed): M32's links are underlined words or a circled mark, not outlined buttons. Only their
// text's contrast is checked here; their touch size is AC-M32-06's.
const LINKS = ['fix-help', 'forces-help', 'forces-source-help', 'result-see-forces'];
const SIGNS = ['menu-play', 'menu-discover', 'menu-sandbox', 'menu-survive'];

/** 'rgb(r, g, b)' or 'rgba(r, g, b, a)' to '#rrggbb' and alpha. */
function parse(c: string): { hex: string; alpha: number } {
  const m = c.match(/rgba?\(([^)]*)\)/);
  if (!m) throw new Error(`not a colour: ${c}`);
  const [r, g, b, a] = m[1].split(',').map((v) => Number(v.trim()));
  return { hex: '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''), alpha: a ?? 1 };
}
const luminanceSum = (c: string) => {
  const m = c.match(/rgba?\(([^)]*)\)/)![1].split(',').map(Number);
  return m[0] + m[1] + m[2];
};

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-31: ${vp.name}: every button is white, outlined in ink with the lip; the main action is grape; a toggle that is on has the tint, the grape border and ring; disabled ones fade; text is readable`, async ({ page }) => {
      test.setTimeout(90_000);
      const primary = new Set<string>();
      const on = new Set<string>();
      let off = 0;
      let disabled = 0;
      const toggleWeights = new Set<string>();
      const seenLinks = new Set<string>();
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        if (state === 'test' || state === 'replay-fail') await page.mouse.move(vp.size.width / 2, vp.size.height / 2); // M20b revision: off Back to build, which is where Test was pressed. M23 revision: and where Replay was
        const toolbarIds = new Set((await factsOf(page, '#ui .top-bar button')).map((t) => t.testid)); // M20b revision: the Test bar's too
        const tools = new Set((await factsOf(page, '#ui .toolbar button')).map((t) => t.testid)); // M23 revision
        for (const f of await factsOf(page, BUTTONS)) {
          const id = f.testid ?? f.text;
          const where = `${state}: ${id}`;
          const s = f.style;
          if (LINKS.includes(id)) {
            // Revised 2026-12-30: a link has no fill of its own, so its words are read against what's behind them.
            const behind = await byTestId(page, id).evaluate((el) => {
              for (let e: Element | null = el; e; e = e.parentElement) {
                const c = getComputedStyle(e).backgroundColor;
                if (!/, 0\)$|^transparent$/.test(c) && !(c.startsWith('rgba') && Number(c.split(',')[3].replace(')', '')) < 1)) return c;
              }
              return 'rgb(255, 255, 255)';
            });
            expect(contrastRatio(parse(s.color).hex, parse(behind).hex), `${where}: link text ${s.color} on ${behind}`).toBeGreaterThanOrEqual(4.5);
            seenLinks.add(id);
            continue;
          }
          const inToolbar = toolbarIds.has(f.testid);
          const radius = inToolbar ? '8px' : '10px'; // M20a revision
          expect(s.radius, `${where}: corners`).toBe(radius);
          if (tools.has(f.testid)) {
            // M23 revision (AC-M23-78): the toolbar has the light look, which m23/toolbar-look.spec.ts checks.
            if (f.pressed) toggleWeights.add(s.weight);
            if (f.testid === 'test-start') primary.add(id);
            continue;
          }
          for (const side of ['borderTop', 'borderRight', 'borderBottom', 'borderLeft'] as const) expect(s[side].split(' ')[0], `${where}: ${side} width`).toBe('2px');
          if (inToolbar && id === 'clear-design') continue; // Revised 2026-12-24 (the View button; the user agreed): only Clear has no outline or lip (AC-M20-18)
          if (f.disabled) {
            disabled++;
            expect(s.opacity, `${where}: disabled opacity`).toBe('0.4');
            expect(s.shadow, `${where}: disabled has no lip`).not.toContain('0px 3px 0px 0px');
            continue;
          }
          if (f.cls.split(' ').includes('primary')) {
            primary.add(id);
            expect(s.background, `${where}: primary fill`).toBe(GRAPE_RGB);
            expect(s.borderTop, `${where}: primary border`).toBe(GRAPE_BORDER);
            expect(s.color, `${where}: primary text`).toBe(WHITE_RGB);
          } else if (f.pressed === 'true') {
            on.add(id);
            expect(s.background, `${where}: on fill`).toBe(TINT_RGB);
            expect(s.borderTop, `${where}: on border`).toBe(GRAPE_BORDER);
            expect(s.shadow, `${where}: on ring`).toMatch(/rgb\(90, 45, 130\) 0px 0px 0px 2px inset|inset 0px 0px 0px 2px rgb\(90, 45, 130\)/);
            expect(s.color, `${where}: on text`).toBe(GRAPE_RGB);
            if (inToolbar) toggleWeights.add(s.weight);
          } else {
            off++;
            // Revised 2026-12-29 (M27 slice B; the user agreed): the four opening signs are wooden (locked ones pale), not white.
            if (!SIGNS.includes(id)) expect(s.background, `${where}: fill`).toBe(WHITE_RGB);
            expect(s.borderTop, `${where}: border`).toBe(INK_BORDER);
            expect(s.shadow, `${where}: lip`).toBe(LIP);
            if (f.pressed === 'false' && inToolbar) toggleWeights.add(s.weight);
          }
          // Text against its fill, when the fill is opaque (covers the colour-mode toggles in both states).
          const bg = parse(s.background);
          // Revised 2026-12-29 (M27 slice B; the user agreed): a sign's light words are read against their outline, not the wood.
          if (SIGNS.includes(id) && !f.cls.split(' ').includes('primary') && luminanceSum(s.color) > 382) {
            const words = await byTestId(page, id).locator('b, small').evaluateAll((els) =>
              els.map((el) => {
                const cs = getComputedStyle(el);
                return { color: cs.color, stroke: cs.getPropertyValue('-webkit-text-stroke-color'), width: parseFloat(cs.getPropertyValue('-webkit-text-stroke-width')) };
              }),
            );
            expect(words.length, `${where}: the sign's words`).toBeGreaterThan(0);
            for (const w of words) {
              expect(w.width, `${where}: outline`).toBeGreaterThan(0);
              expect(contrastRatio(parse(w.color).hex, parse(w.stroke).hex), `${where}: text ${w.color} on outline ${w.stroke}`).toBeGreaterThanOrEqual(4.5);
            }
          } else if (bg.alpha === 1) expect(contrastRatio(parse(s.color).hex, bg.hex), `${where}: text ${s.color} on ${s.background}`).toBeGreaterThanOrEqual(4.5);
        }
      });
      expect(seenLinks.size, `M32's links were met: ${[...seenLinks]}`).toBeGreaterThan(0); // Revised 2026-12-30
      expect(off, 'ordinary buttons were checked').toBeGreaterThan(30);
      expect(disabled, 'a disabled button was met').toBeGreaterThan(0);
      for (const id of ['test-start', 'result-next', 'replay-build', 'result-fix', 'fix-back', 'menu-continue', 'hint-confirm-ok', 'clear-confirm-structure']) expect(primary, `${id} is a main action`).toContain(id); // M20c1 revision: was menu-play; this walk has progress saved, so Continue leads (AC-M20-02)
      for (const id of ['fix-try']) expect(on, `${id} was seen on`).toContain(id); // M23 revision: result-fix, fix-back and fix-try, for Explain and See it
      expect([...toggleWeights], 'a toggle keeps the same weight on and off').toHaveLength(1);
    });

    test(`AC-M14-31: ${vp.name}: no physics colours in the chrome`, async ({ page }) => {
      test.setTimeout(90_000);
      const banned = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR, '#2e7d32', '#1f6feb', '#c62828'];
      let checked = 0;
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        const colours = await page.evaluate(() => {
          const out: { where: string; prop: string; colour: string }[] = [];
          // Revised 2026-12-09 (M14e1 build; the user agreed; AC-M14-31's dated note): the replay scrubber's marks keep AC-M7-04's stress colour.
          const skip = '.legend, [data-testid="failure-banner"], [data-testid="analysis-message"], .compare-figures, [data-testid="analysis-legend"], .replay-marks';
          for (const el of Array.from(document.querySelectorAll<HTMLElement>('#ui *'))) {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none' || el.closest(skip) || el.closest('canvas')) continue;
            const where = el.getAttribute('data-testid') ?? `${el.tagName.toLowerCase()}.${el.className}`;
            if (Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '')) out.push({ where, prop: 'text', colour: cs.color });
            out.push({ where, prop: 'fill', colour: cs.backgroundColor });
            if (parseFloat(cs.borderTopWidth) > 0) out.push({ where, prop: 'border', colour: cs.borderTopColor });
          }
          return out;
        });
        for (const c of colours) {
          const p = parse(c.colour);
          if (p.alpha < 0.05) continue;
          checked++;
          for (const b of banned) expect(deltaE2000(p.hex, b), `${state}: ${c.where} ${c.prop} ${c.colour} against ${b}`).toBeGreaterThanOrEqual(10);
        }
      });
      expect(checked, 'colours checked').toBeGreaterThan(200);
    });
  });
}

test('AC-M14-31: the colour-mode toggles are readable on and off (Scaled was 1.15:1)', async ({ page }) => {
  await openAt(page, build.url(), V_LAPTOP.size, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await byTestId(page, 'analysis-toggle').click();
  const ratios: string[] = [];
  for (const id of ['analysis-mode-capacity', 'analysis-mode-scaled']) {
    await byTestId(page, id).click();
    for (const mode of ['analysis-mode-scaled', 'analysis-mode-capacity']) {
      const [f] = await factsOf(page, `[data-testid="${mode}"]`);
      expect(f, `${mode} is shown`).toBeTruthy();
      const bg = parse(f.style.background);
      expect(bg.alpha, `${mode}: opaque fill`).toBe(1);
      expect(bg.hex, `${mode}: the fill of a toggle that is ${f.pressed === 'true' ? 'on' : 'off'}`).toBe(f.pressed === 'true' ? '#f1e9f8' : '#ffffff');
      const ratio = contrastRatio(parse(f.style.color).hex, bg.hex);
      ratios.push(`${mode} ${f.pressed}: ${ratio.toFixed(2)}`);
      expect(ratio, `${mode} (pressed ${f.pressed}): ${f.style.color} on ${f.style.background}`).toBeGreaterThanOrEqual(4.5);
    }
  }
  expect(ratios, 'both toggles were read in both states').toHaveLength(4);
});

test('AC-M14-31: pressing a button sinks it 2 px and shrinks the lip, and nothing moves in layout; reduced motion keeps the lip change only; disabled ones do not press', async ({ page }) => {
  await openAt(page, build.url(), V_LAPTOP.size, 'first-crossing');
  const read = (id: string) =>
    byTestId(page, id).evaluate((el) => {
      const b = el as HTMLElement;
      const cs = getComputedStyle(b);
      return { transform: cs.transform, shadow: cs.boxShadow, top: b.offsetTop, left: b.offsetLeft, box: b.getBoundingClientRect().toJSON() };
    });
  const press = async (id: string) => {
    const box = (await byTestId(page, id).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
  };
  const release = async () => {
    await page.mouse.move(5, 500); // off the button: no click
    await page.mouse.up();
  };
  // Disabled first (Undo has nothing to undo): no press.
  await expect(byTestId(page, 'undo'), 'fixture check: Undo is disabled in a fresh level').toBeDisabled();
  await press('undo');
  expect((await read('undo')).transform, 'a disabled button does not move').toBe('none');
  await release();

  // M23 revision (AC-M23-78): the toolbar's buttons have no lip, so another one is pressed.
  const before = await read('left-rail-toggle');
  expect(before.shadow, 'resting lip').toBe(LIP);
  await press('left-rail-toggle');
  await expect.poll(async () => (await read('left-rail-toggle')).transform, 'sinks 2 px').toBe('matrix(1, 0, 0, 1, 0, 2)');
  const down = await read('left-rail-toggle');
  expect(down.shadow, 'the lip shrinks to 1 px').toBe(LIP_PRESSED);
  expect([down.top, down.left], 'layout position unchanged').toEqual([before.top, before.left]);
  expect(near(down.box.y - before.box.y, 2, 0.1), 'drawn 2 px lower').toBe(true);
  await release();
  await expect.poll(async () => (await read('left-rail-toggle')).transform, 'comes back up').toBe('none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await press('left-rail-toggle');
  await expect.poll(async () => (await read('left-rail-toggle')).shadow, 'reduced motion: the lip still shrinks').toBe(LIP_PRESSED);
  const calm = await read('left-rail-toggle');
  expect(calm.transform, 'reduced motion: no movement').toBe('none');
  expect([calm.top, calm.left], 'layout position unchanged').toEqual([before.top, before.left]);
  await release();
});

test('AC-M14-31: hovering the main action darkens it, and it never turns green or blue', async ({ page }) => {
  await openAt(page, build.url(), V_LAPTOP.size, 'first-crossing');
  const start = byTestId(page, 'test-start');
  expect(await start.evaluate((el) => getComputedStyle(el).backgroundColor), 'resting').toBe(GRAPE_RGB);
  await start.hover();
  await expect.poll(() => start.evaluate((el) => getComputedStyle(el).backgroundColor), 'hover is a different colour').not.toBe(GRAPE_RGB);
  const hover = await start.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(luminanceSum(hover), `hover ${hover} is darker than grape`).toBeLessThan(luminanceSum(GRAPE_RGB));
  const m = hover.match(/\d+/g)!.map(Number);
  expect(m[1], 'still a purple: green stays the weakest channel (never green, never a blue)').toBeLessThanOrEqual(Math.min(m[0], m[2]));
  expect(m[0], 'and red is not left behind (not blue)').toBeGreaterThanOrEqual(m[2] * 0.5);
});

test('AC-M14-31: the material swatches keep their look inside the restyled buttons, on or off', async ({ page }) => {
  await openAt(page, build.url(), V_LAPTOP.size, 'first-crossing');
  await byTestId(page, 'material-wood').click();
  const chips = await page.locator('.toolbar [data-testid^="material-"]').evaluateAll((els) =>
    els.map((el) => {
      const sw = el.querySelector<HTMLElement>('.swatch');
      const cs = sw ? getComputedStyle(sw) : null;
      const r = sw?.getBoundingClientRect();
      return { id: el.getAttribute('data-testid'), pressed: el.getAttribute('aria-pressed'), border: cs && `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, radius: cs?.borderTopLeftRadius, shadow: cs?.boxShadow, w: r?.width, h: r?.height };
    }),
  );
  expect(chips.length, 'fixture check: the four materials').toBeGreaterThanOrEqual(4);
  expect(chips.some((c) => c.pressed === 'true') && chips.some((c) => c.pressed === 'false'), 'fixture check: one on, others off').toBe(true);
  for (const c of chips) {
    expect(c.border, `${c.id} chip border (pressed ${c.pressed})`).toBe(`1px solid ${INK_RGB}`);
    expect(c.radius, `${c.id} chip corners`).toBe('3px');
    expect(c.shadow, `${c.id} chip takes no lip or ring`).toBe('none');
    expect(Math.max(c.w ?? 0, c.h ?? 0), `${c.id} chip size (a 12 px chip, up to 20 px wide)`).toBeLessThanOrEqual(20); // M20a revision: was 14
  }
});

test('AC-M14-31: toggling a tool, material, Mirror or Force Analysis on or off moves no control', async ({ page }) => {
  test.setTimeout(60_000);
  for (const vp of [V_LAPTOP, V_IPAD]) {
    const ctx = await page.context().browser()!.newContext({ viewport: vp.size, hasTouch: vp.touch, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const { installClock } = await import('../../support/clock');
    await installClock(p);
    await openAt(p, build.url(), vp.size, 'first-crossing');
    const boxes = (): Promise<Record<string, number[]>> =>
      p.locator('.toolbar [data-testid]').evaluateAll((els) =>
        Object.fromEntries(els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-testid') ?? '', [r.x, r.y, r.width, r.height]]; })),
      );
    const idle = await boxes();
    expect(Object.keys(idle).length, 'fixture check: toolbar controls').toBeGreaterThan(10);
    for (const id of ['tool-select', 'material-wood', 'mirror-toggle', 'analysis-toggle', 'analysis-toggle', 'mirror-toggle', 'tool-build', 'material-road']) {
      await byTestId(p, id).click();
      const now = await boxes();
      for (const [k, b] of Object.entries(idle)) for (let i = 0; i < 4; i++) expect(near(now[k][i], b[i], 0.5), `${vp.name}: after ${id}, ${k} [${i}] was ${b[i]}, now ${now[k][i]}`).toBe(true);
    }
    // M23 revision (AC-M23-78): the tool in use is the dark block.
    await byTestId(p, 'tool-select').click();
    const [sel] = await factsOf(p, '[data-testid="tool-select"]');
    expect(sel.style.background, 'Select on').toBe(INK_RGB);
    await ctx.close();
  }
});

test('AC-M14-31: the result title is ink and weight 800 for "Passed!", "Not passed" and "over budget"', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize(V_LAPTOP.size);
  const titles: Record<string, string> = {};
  const read = async (key: string) => {
    for (const id of ['result-level', 'result-status']) {
      const [f] = await factsOf(page, `[data-testid="${id}"]`);
      expect(f, `${key}: ${id} is shown`).toBeTruthy();
      expect(f.style.color, `${key}: ${id} colour`).toBe(INK_RGB);
      expect(f.style.weight, `${key}: ${id} weight`).toBe('800'); // Revised 2026-12-09 for AC-M14-43 (was 700).
      if (id === 'result-status') titles[key] = f.text;
    }
  };
  await walkAll(page, build.url(), V_LAPTOP.size, async (state) => {
    if (state === 'result-pass' || state === 'result-fail') await read(state);
  }, ['result-pass', 'result-fail']);
  expect(titles['result-pass'], 'a pass').toBe('Passed!');
  expect(titles['result-fail']).toMatch(/^Not passed/);

  await openAt(page, build.url(), V_LAPTOP.size, 'first-crossing');
  const ref = bundledLevelJson('first-crossing').reference as { members: { material: string }[] };
  await useDesign(page, { ...ref, members: ref.members.map((m) => ({ ...m, material: m.material === 'road' ? 'road' : 'steel' })) });
  await runTest(page);
  await read('over-budget');
  expect(titles['over-budget'], 'fixture check: the over-budget form').toMatch(/^Not passed — over budget by \$/);
});

test('AC-M14-31: the 1024 mouse viewport has 8 px corners in the toolbar and 10 px elsewhere', async ({ page }) => {
  await openAt(page, build.url(), V_1024.size, 'first-crossing');
  const [tool] = await factsOf(page, '.toolbar [data-testid="tool-build"]');
  expect(tool.style.radius).toBe('8px'); // M20a revision: was a compact button with 6 px
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  await runTest(page);
  const [next] = await factsOf(page, '[data-testid="result-next"]');
  expect(next.style.radius, 'the result panel button').toBe('10px');
});
