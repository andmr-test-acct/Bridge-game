// M28 slice A on screen (criteria in docs/acceptance/M28-discover-bridges.md).
// Contract the build must provide, on top of bridges.test.ts: the M26 test ids unchanged. `discover-card` matches
// four cards (M29 revision), each with a `.discover-picture`; `discover-soon` matches none. The About panel is `discover-about`
// with the name as its heading and one <p> per line, as M26. Export's name box is `destroy-copy-name`.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { openApp, runTest, screen } from '../../support/loop';
import { expectWithinSizeLimit } from '../../support/size';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const CANT = "Highest stress: can't be worked out for this shape";
const SIZES = [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1180, height: 820 }, { width: 1024, height: 768 }];
const CARDS = [['Sydney Harbour Bridge', 'Sydney, Australia'], ['Brooklyn Bridge', 'New York, USA'], ['Bandra-Worli Sea Link', 'Mumbai, India'], ['Golden Gate Bridge', 'San Francisco, USA']] as const; // M29 revision

const BRIDGES = [
  {
    name: 'Brooklyn Bridge', cost: '$31,194', pieces: 98, stress: 42, edges: [0, 32], towerTops: [[7, 8.5], [25, 8.5]],
    note: 'Simplified: far smaller, with far fewer cables and pieces. Here, it does fall without its truss.',
    // Revised 2026-12-30 (B-096: your notes and things to try).
    about: [
      'Where: New York, USA',
      'Built: 1870 to 1883',
      'Type: suspension bridge with stays. Stays are straight diagonal cables from the towers to the road.',
      'How it works: the road is held by two big curved cables, straight diagonal cables (“stays”) and a stiff steel frame (a “truss”).',
      'Why all three: its designer, John Roebling, said that if one part failed, the bridge would sag but not fall.',
    ],
    tries: [
      'Take out the diagonal cables. With the heavy truck it still crosses, but stress jumps from 42% to 92%.',
      'Take out the steel frame along the road. Even a car falls.',
    ],
  },
  {
    name: 'Bandra-Worli Sea Link', cost: '$17,021', pieces: 66, stress: 54, // Revised 2026-12-30 (play-test)
   edges: [0, 28], towerTops: [[14, 7]],
    note: 'Simplified: far smaller, with 6 cables instead of 264. The steel under the road stands in for a concrete box.',
    // Revised 2026-12-30 (B-096: your notes and things to try).
    about: [
      'Where: Mumbai, India',
      'Built: 2000 to 2009',
      'Type: cable-stayed. Cables run straight from a tower to the road.',
      'How it works: one tower serves both gaps, because the cables on each side balance each other.',
      'Why cables: they let the road cross two 250 m gaps with only one tower between them, so boats and ferries can pass safely underneath.',
    ],
    tries: [
      'Take out the cables on one side only. A car and a truck cross, but the heavy truck falls.',
      'Take out the middle cable on each side. With the heavy truck it still crosses, but stress rises from 54% to 90%.',
    ],
  },
] as const;

const card = (page: Page, name: string) => byTestId(page, 'discover-card').filter({ hasText: name });
async function toChooser(page: Page) {
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
}
async function toBridge(page: Page, name: string) {
  await toChooser(page);
  await card(page, name).click();
  await expect.poll(() => screen(page)).toBe('build');
}

test('AC-M28-01: four cards in one row, each with its own picture, opening by mouse and keyboard', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await toChooser(page);
    const cards = byTestId(page, 'discover-card');
    await expect(cards).toHaveCount(4); // M29 revision
    await expect(byTestId(page, 'discover-soon')).toHaveCount(0);
    await expect(byTestId(page, 'discover-screen')).not.toContainText('Coming soon');
    const tops: number[] = [];
    for (const [i, [name, place]] of CARDS.entries()) {
      await expect(cards.nth(i)).toContainText(name);
      await expect(cards.nth(i)).toContainText(place);
      const box = (await cards.nth(i).boundingBox())!;
      tops.push(box.y);
      expect(box.x, `${size.width}: ${name}`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${size.width}: ${name}`).toBeLessThanOrEqual(size.width);
      expect(box.y + box.height, `${size.width}: ${name}`).toBeLessThanOrEqual(size.height);
      const cut = await cards.nth(i).evaluate((c) =>
        [c, ...c.querySelectorAll<HTMLElement>('span')].filter((e) => e.scrollWidth > (e as HTMLElement).clientWidth + 1 && (e as HTMLElement).clientWidth > 0).map((e) => e.textContent));
      expect(cut, `${size.width}: nothing cut off on ${name}`).toEqual([]);
    }
    for (const y of tops) expect(Math.abs(y - tops[0]), `${size.width}: one row`).toBeLessThan(2);
  }
  const pictures = await byTestId(page, 'discover-card').locator('.discover-picture').evaluateAll((es) => es.map((e) => e.innerHTML));
  expect(pictures).toHaveLength(4); // M29 revision
  expect(new Set(pictures).size, 'no two pictures are the same').toBe(4); // M29 revision
  for (const [name] of CARDS) {
    for (const how of ['mouse', 'Enter']) {
      if (how === 'mouse') await card(page, name).click();
      else await card(page, name).press(how);
      await expect.poll(() => screen(page), { message: `${name} by ${how}` }).toBe('build');
      await expect(byTestId(page, 'level-title')).toContainText(name);
      await byTestId(page, 'levels-button').click();
      await expect(byTestId(page, 'discover-card')).toHaveCount(4); // M29 revision
    }
  }
});

test.describe('touch', () => {
  test.use({ ...IPAD, viewport: IPAD_LANDSCAPE });

  test('AC-M28-01: each card opens its bridge by touch', async ({ page }) => {
    await toChooser(page);
    await expect(byTestId(page, 'discover-card')).toHaveCount(4); // M29 revision
    const fingers = await Fingers.on(page);
    for (const [name] of CARDS) {
      const box = (await card(page, name).boundingBox())!;
      await fingers.tap({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
      await expect.poll(() => screen(page), { message: name }).toBe('build');
      await expect(byTestId(page, 'level-title')).toContainText(name);
      await byTestId(page, 'levels-button').click();
      await expect(byTestId(page, 'discover-card')).toHaveCount(4); // M29 revision
    }
  });
});

/** The vehicles the picker offers: every choice but the train. // Revised 2026-12-30 (play-test) */
const CHOICES = ['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy'];
const offered = (page: Page) => byTestId(page, 'vehicle-picker').locator('option').evaluateAll((os) =>
  os.filter((o) => !(o as HTMLOptionElement).hidden && !(o as HTMLOptionElement).disabled).map((o) => (o as HTMLOptionElement).value));

for (const b of BRIDGES) {
  test(`AC-M28-04: ${b.name} opens built, with its About words, and crosses (AC-M26-05 to 10 and 12; AC-M28-06 export name)`, async ({ page }) => {
    const panel = byTestId(page, 'discover-about');
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await toBridge(page, b.name);
      await expect(panel.locator('h2')).toHaveText(b.name);
      await expect(panel.locator('p')).toHaveText([...b.about, 'Try this:', b.note]);
      await expect(panel.locator('li')).toHaveText([...b.tries]);
      expect(await panel.evaluate((e) => e.scrollHeight - e.clientHeight), `${size.width}: no scrolling`).toBeLessThanOrEqual(1);
      const box = (await panel.boundingBox())!;
      expect(box.width, `${size.width}: width`).toBeLessThanOrEqual(340);
      expect(box.x + box.width).toBeGreaterThan(size.width - 40);
      expect(box.y + box.height, `${size.width}: on screen`).toBeLessThanOrEqual(size.height);
      expect(await panel.evaluate((p) => p.scrollHeight - p.clientHeight), `${size.width}: no scrolling`).toBeLessThanOrEqual(1);
      for (const id of ['material-road', 'test-start']) {
        const control = (await byTestId(page, id).boundingBox())!;
        expect(box.y, `${size.width}: clear of ${id}`).toBeGreaterThanOrEqual(control.y + control.height);
      }
      const camera = await page.evaluate(() => window.__bridgeTest!.getCamera());
      await byTestId(page, 'discover-about-close').click();
      await expect(panel).toBeHidden();
      // Closing doesn't move or zoom the view; both banks' edges and the tower tops are in it, uncovered.
      const after = await page.evaluate(() => window.__bridgeTest!.getCamera());
      expect(after.zoom).toBeCloseTo(camera.zoom, 6);
      expect(after.center.x).toBeCloseTo(camera.center.x, 6);
      const points = [...b.edges.map((x) => [x, 0]), ...b.towerTops];
      for (const [x, y] of points) {
        const onCanvas = await page.evaluate(([x, y]) => {
          const at = window.__bridgeTest!.worldToScreen({ x, y });
          return document.elementFromPoint(at.x, at.y)?.tagName ?? null;
        }, [x, y] as const);
        expect(onCanvas, `${size.width}: (${x}, ${y}) on screen`).toBe('CANVAS');
      }
      await byTestId(page, 'discover-about-open').click();
      await expect(panel).toBeVisible();
    }
    expect((await design(page)).members).toHaveLength(b.pieces);
    await expect(byTestId(page, 'level-title')).toContainText('Discover');
    await expect(byTestId(page, 'level-title')).toContainText(b.name);
    await expect(page.locator('.hud')).toContainText(b.cost);
    await expect(page.locator('.hud')).not.toContainText('$1,000,000,000', { useInnerText: true });
    // Revised 2026-12-30 (S20: a famous bridge has Help; the user agreed)
    await expect(byTestId(page, 'help-button')).toBeVisible();
    await expect(byTestId(page, 'hint-button')).toBeHidden();
    for (const m of ['road', 'wood', 'steel', 'cable']) await expect(byTestId(page, `material-${m}`)).toBeEnabled();
    await expect(byTestId(page, 'vehicle-picker')).toHaveValue('heavy-truck');
    expect(await offered(page)).toEqual(CHOICES); // Revised 2026-12-30 (play-test)
    // Sydney offers the same, from the same start.
    await byTestId(page, 'levels-button').click();
    await card(page, 'Sydney Harbour Bridge').click();
    await expect(byTestId(page, 'vehicle-picker')).toHaveValue('heavy-truck');
    expect(await offered(page)).toEqual(CHOICES);
    await byTestId(page, 'levels-button').click();
    await card(page, b.name).click();

    await byTestId(page, 'discover-export').click();
    await expect(byTestId(page, 'destroy-copy-name')).toHaveValue(`${b.name} copy 1`);
    await byTestId(page, 'destroy-copy-cancel').click();

    const result = await runTest(page);
    expect(result.outcome).toBe('win');
    await expect(byTestId(page, 'result-cost')).toContainText(b.cost);
    await expect(byTestId(page, 'result-best')).toHaveText(`Highest stress ${b.stress}%`);
    for (const id of ['result-stars', 'result-next', 'result-thresholds']) await expect(byTestId(page, id)).toBeHidden();
    await byTestId(page, 'result-levels').click();
    await expect(byTestId(page, 'discover-card')).toHaveCount(4); // M29 revision
    await expect(byTestId(page, 'discover-splash')).toBeHidden();
  });
}

/** Take the pieces that join those two joints, or that end at a matching joint, out of the design on screen. */
async function takeOut(page: Page, which: { between: [string, string] } | { material: string; endsAt?: string }) {
  const d = await design(page);
  const members = d.members.filter((m) => !('between' in which
    ? which.between.every((j) => m.a === j || m.b === j)
    : m.material === which.material && (!which.endsAt || new RegExp(which.endsAt).test(m.a) || new RegExp(which.endsAt).test(m.b))));
  const used = new Set(members.flatMap((m) => [m.a, m.b]));
  const next = { schemaVersion: 1, joints: d.joints.filter((j) => used.has(j.id)), members: members.map(({ id, a, b, material }) => ({ id, a, b, material })) };
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(next));
  return d.members.length - members.length;
}

test("AC-M28-05: a crossing with no number says so and fits the result panel; a fall has no stress line", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  const line = byTestId(page, 'result-best');
  await toBridge(page, 'Brooklyn Bridge');
  for (const [which, out] of [[{ between: ['C22', 'E8'] }, 1], [{ material: 'steel', endsAt: '^C\\d+$' }, 11]] as const) {
    expect(await takeOut(page, which as Parameters<typeof takeOut>[1])).toBe(out);
    expect((await runTest(page)).outcome).toBe('win');
    await expect(line).toHaveText(CANT);
    const [text, panel] = [(await line.boundingBox())!, (await byTestId(page, 'result-panel').boundingBox())!];
    expect(text.x).toBeGreaterThanOrEqual(panel.x);
    expect(text.x + text.width).toBeLessThanOrEqual(panel.x + panel.width);
    expect(text.y + text.height).toBeLessThanOrEqual(Math.min(panel.y + panel.height, 768));
    expect(await line.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
    await byTestId(page, 'result-levels').click();
    await card(page, 'Brooklyn Bridge').click();
    await byTestId(page, 'discover-restore').click();
  }
  await byTestId(page, 'levels-button').click();
  await card(page, 'Bandra-Worli Sea Link').click();
  expect(await takeOut(page, { material: 'cable' })).toBe(6);
  expect((await runTest(page)).outcome).toBe('lose');
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  await expect(byTestId(page, 'result-panel')).not.toContainText('Highest stress');
});

/** The canvas colour at a world point. */
const colourAt = (page: Page, x: number, y: number) =>
  page.evaluate(([x, y]) => {
    const at = window.__bridgeTest!.worldToScreen({ x, y });
    const canvas = document.querySelector('canvas#game, canvas') as HTMLCanvasElement;
    const box = canvas.getBoundingClientRect();
    const k = canvas.width / box.width;
    return [...canvas.getContext('2d')!.getImageData(Math.round((at.x - box.left) * k), Math.round((at.y - box.top) * k), 1, 1).data.slice(0, 3)];
  }, [x, y] as const);
const apart = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

test('AC-M28-07: the Sea Link piers are columns down to the tower’s foot, and the banks reach the edges', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const [name, left, right] of [['Brooklyn Bridge', -8, 40], ['Bandra-Worli Sea Link', -12, 40]] as const) {
      await toBridge(page, name);
      const [tl, br] = await page.evaluate(({ width, height }) =>
        [window.__bridgeTest!.screenToWorld({ x: 0, y: 0 }), window.__bridgeTest!.screenToWorld({ x: width, y: height })], size);
      expect(tl.x, `${name} ${size.width}: left`).toBeGreaterThanOrEqual(left);
      expect(br.x, `${name} ${size.width}: right`).toBeLessThanOrEqual(right);
      expect(br.y, `${name} ${size.width}: bottom`).toBeGreaterThanOrEqual(-20);
    }
  }
  await page.setViewportSize(SIZES[0]);
  await toBridge(page, 'Bandra-Worli Sea Link');
  await byTestId(page, 'discover-about-close').click();
  // The middle tower's concrete, just above its foot: a gray, unlike the water beside it.
  await expect.poll(async () => apart(await colourAt(page, 13.7, -5.5), await colourAt(page, 11, -5.5)), { message: 'fixture check: the tower' }).toBeGreaterThan(20);
  const concrete = await colourAt(page, 13.7, -5.5);
  expect(Math.max(...concrete) - Math.min(...concrete), 'fixture check: concrete is gray').toBeLessThan(30);
  for (const x of [3.9, 23.9]) {
    // Revised 2026-12-30 (play-test): the column starts at the anchor, 1.5 m below the road (-2.3 is just under the anchor's symbol).
    for (const y of [-2.3, -3.6, -4.9, -5.6]) expect(apart(await colourAt(page, x, y), concrete), `column at (${x}, ${y})`).toBeLessThan(20);
    expect(apart(await colourAt(page, x, -7), concrete), `nothing below the foot at x = ${x}`).toBeGreaterThan(20);
  }
});

// AC-M28-08.
// Revised 2026-12-30 (M28 merges: only the overall limit now; agreed convention, 2026-12-24).
test('AC-M28-08: with both bridges in, the single file is within the overall limit', () => {
  expectWithinSizeLimit(['Brooklyn Bridge', 'Bandra-Worli Sea Link', 'be worked out for this shape']);
});
