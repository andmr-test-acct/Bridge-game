// S20: Help in Create, Discover and Destroy it (docs/acceptance/S20-help-elsewhere.md).
//
// CONTRACT for the build, data-testid values:
//   "help-button"   the toolbar's Help, as in the levels; also in Create, Discover and Destroy it's Edit
//   "destroy-help"  Help in Destroy it's top bar, just before Menu; aria-disabled="true" while a disaster or replay moves
//   "help", "help-close", "help-build|materials|buttons|forces", "help-item"  today's sheet. In Destroy it the four tabs are hidden.
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../support/game';
import { unlockAll } from '../../support/help';
import { screen } from '../../support/loop';
import { press, type View } from '../m20/support/toolbar';

export const TABS = ['build', 'materials', 'buttons', 'forces'] as const;

/** One of Create's places, by its site button: sandbox (Ravine), river, soft, gorge, wide or high. */
export async function toCreate(page: Page, url: string, view: View, site = 'sandbox'): Promise<void> {
  await unlockAll(page, url);
  await press(page, view, 'menu-sandbox');
  await press(page, view, `sandbox-site-${site}`);
  await expect.poll(() => screen(page)).toBe('build');
}

export async function toDiscover(page: Page, url: string, view: View, name = 'Sydney Harbour Bridge'): Promise<void> {
  await unlockAll(page, url);
  await press(page, view, 'menu-discover');
  await press(page, view, 'discover-splash-close');
  const card = byTestId(page, 'discover-card').filter({ hasText: name });
  if (view.touch) await card.tap();
  else await card.click();
  await expect.poll(() => screen(page)).toBe('build');
}

export async function openHelp(page: Page, view: View, button = 'help-button'): Promise<void> {
  await press(page, view, button);
  await expect(byTestId(page, 'help')).toBeVisible();
}

export async function closeHelp(page: Page, view: View): Promise<void> {
  await press(page, view, 'help-close');
  await expect(byTestId(page, 'help')).toBeHidden();
}

/** Each entry's words, on one line. */
export const items = (page: Page) =>
  byTestId(page, 'help-item').evaluateAll((all) => all.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').replace(/’/g, "'").trim()));

export async function tabItems(page: Page, view: View, tab: (typeof TABS)[number]): Promise<string[]> {
  await press(page, view, `help-${tab}`);
  await expect(byTestId(page, `help-${tab}`)).toHaveAttribute('aria-pressed', 'true');
  return items(page);
}

/** What in the open sheet scrolls, sticks out or overlaps. */
export const faults = (page: Page) =>
  byTestId(page, 'help').evaluate((sheet) => {
    const out: string[] = [];
    for (const e of [sheet, sheet.firstElementChild!, ...sheet.querySelectorAll('section, [data-testid="help-item"]')])
      if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(`${e.getAttribute('data-testid') ?? e.tagName} scrolls`);
    const s = sheet.getBoundingClientRect();
    const boxes = [...sheet.querySelectorAll('[data-testid="help-item"]')].map((e) => e.getBoundingClientRect());
    boxes.forEach((r, i) => {
      if (r.bottom > s.bottom + 1 || r.right > s.right + 1) out.push(`item ${i + 1} sticks out`);
      boxes.slice(i + 1).forEach((q, j) => {
        if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) out.push(`items ${i + 1} and ${i + j + 2} overlap`);
      });
    });
    return out;
  });

/** Pairs of controls in a bar that cover one another. */
export const overlaps = (page: Page, bar: string) =>
  page.locator(bar).evaluate((root) => {
    const all = [...root.querySelectorAll<HTMLElement>('button, select, .level-title')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0);
    const name = (e: HTMLElement) => e.dataset.testid ?? e.className;
    const out: string[] = [];
    all.forEach((a, i) => {
      const p = a.getBoundingClientRect();
      if (p.left < -0.5 || p.right > window.innerWidth + 0.5) out.push(`${name(a)} is off the screen`);
      for (const b of all.slice(i + 1)) {
        const q = b.getBoundingClientRect();
        if (p.left < q.right - 0.5 && q.left < p.right - 0.5 && p.top < q.bottom - 0.5 && q.top < p.bottom - 0.5) out.push(`${name(a)} and ${name(b)}`);
      }
    });
    return out;
  });

// ---- Words ----

export const HOW_TO_BUILD = [
  'Road first Lay it from bank to bank, then hold it up',
  "Triangles They can't fold. Join their tops too",
  'Build taller Over a longer gap, a taller bridge is stronger',
  'Mirror Builds both sides at once',
  'Change a piece Press Select, tap a piece, then a material. Undo puts it back',
  'Building below Prop the road from lower supports',
  'Piers If you want one, tap its price tag. Build up from it. Erase sells it back',
  'Moving around Pinch with two fingers to zoom, and drag them to move. View, then Fit view, shows it all again.',
];
/** With a mouse, "tap" reads "click" and Moving around has its own words. */
export const forMouse = (list: string[]) =>
  list.map((t) => (t.startsWith('Moving around') ? 'Moving around Scroll to zoom. Drag with the right button to move. View, then Fit view, shows it all again.' : t.replace(/\btap\b/g, 'click')));

export const MATERIALS = [
  'Road The only one wheels can roll on. Up to 2 m a piece',
  'Wood Light and cheap. Up to 2 m a piece',
  'Steel Much stronger than wood, at three times the price and weight. Up to 4 m a piece',
  'Cable Pulls, but never pushes. Up to 10 m a piece',
  "Stone Strong when it's squeezed, weak when it's stretched. Up to 2 m a piece",
];

export const FORCES = ['Stretched or squeezed?', 'How hard?', 'Long pieces bend', 'Estimate or test?', 'This bridge can move', 'Help me fix it', 'Pause and replay'];
export const EDIT_FORCES = ['Stretched or squeezed?', 'How hard?', 'Long pieces bend', 'This bridge can move'];

export const VEHICLE_ROW = 'Vehicle: Chooses what crosses the bridge';
export const COPY_ROW = 'Save a copy: Keeps this bridge under a name of its own';

export const SURVIVE = [
  'Pick a disaster Choose one, then how hard it hits: Strong, Severe or Extreme. Then press the big button',
  'Aim or Random Aim picks the spot for the monster and the rocks. Random surprises you',
  'Traffic Without it, an earthquake does much less. Once a disaster starts, Reset lets you change it',
  'Disasters add up Damage and snow stay. Reset gives you a whole bridge',
  "Stronger, same disaster It starts fresh, unless something broke, you mixed disasters, or it's snow",
  'Why did it break? What broke first, and why. See it shows the forces',
];
