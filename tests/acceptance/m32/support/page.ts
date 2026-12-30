// M32's page helpers.
//
// CONTRACT for the build (docs/acceptance/M32-result-lines.md), data-testid values:
//   "result-forces"        the result's line, under the failure banner or among the pass's lines; hidden or absent without a line
//   "result-see-forces"    "See which in Force Analysis", inside "result-forces", only on the two lines that have it
//   "fix-help"             "What does this mean?" in Help me fix it; shown on Why only, and only where Help has an entry
//   "forces-help"          "What does this mean?" for the open view (How hard?, Stretched or squeezed?) or for a bridge that can move;
//                          hidden on All the forces when the bridge holds
//   "forces-source-help"   "?", named "What does this mean?", for the label (Estimate, From your test); hidden when the label is
//   a marked Help entry    the "help-item" has data-marked="true" and is drawn with an outline; no other has
//   "result-hints"         now below the result's buttons
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import { MAIN_IDS, WORLD_IDS } from '../../../support/hook-m20';
import { savedRecord } from '../../m17/support/engineer';
import { openAt, runWith, saveWith } from '../../m17/support/panel';
import type { View } from '../../m20/support/toolbar';

const ALL = [...MAIN_IDS, ...WORLD_IDS];
/** Every level passed once, and this level with these hints seen. */
export const save = (id: string, hints = 0) => saveWith({ ...Object.fromEntries(ALL.map((i) => [i, savedRecord(1, null)])), [id]: savedRecord(1, 99_999, undefined, hints) });

/** Open a level, test this bridge, and wait for the result. */
export async function toResultOn(page: Page, url: string, view: View, id: string, design: unknown, hints = 0) {
  await openAt(page, url, id, save(id, hints));
  return runWith(page, view, design);
}

export const forcesLine = (page: Page) => byTestId(page, 'result-forces');

/** A small link with a touch area at least 44 px high, and no other button on show has lost its middle or its edges to it. */
export async function expectLinkTouchable(page: Page, id: string): Promise<void> {
  await expect(byTestId(page, id)).toBeVisible();
  const faults = await page.evaluate((testid) => {
    const link = document.querySelector<HTMLElement>(`[data-testid="${testid}"]`)!;
    const hit = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('button') ?? null;
    const r = link.getBoundingClientRect();
    const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
    const out: string[] = [];
    // How far up and down from its middle a press is still the link's. The area needn't be centred on the words.
    let [up, down] = [0, 0];
    while (up < 60 && hit(x, y - up - 1) === link) up++;
    while (down < 60 && hit(x, y + down + 1) === link) down++;
    if (hit(x, y) !== link || up + down + 1 < 44) out.push(`${up + down + 1} px high to a finger`);
    for (const b of document.querySelectorAll<HTMLButtonElement>('button')) {
      if (b === link || b.disabled || !b.checkVisibility({ visibilityProperty: true })) continue;
      const q = b.getBoundingClientRect();
      const points = [[q.x + q.width / 2, q.y + q.height / 2], [q.x + q.width / 2, q.y + 2], [q.x + q.width / 2, q.bottom - 2], [q.x + 4, q.y + q.height / 2], [q.right - 4, q.y + q.height / 2]];
      if (points.some(([px, py]) => hit(px, py) === link)) out.push(`the link covers ${b.dataset.testid ?? b.textContent}`);
    }
    return out;
  }, id);
  expect(faults, id).toEqual([]);
}
