// S7a (AC-S7-01 to 08) test-hook contract. No new method: S4's getDestroyState() gains one field. The S7a build merges it into the
// hook's type in src/testing/test-hook.ts.
//   getDestroyState(): { ...S4's fields; edited: boolean; bridge: { kind: 'starter' | 'save'; saveId; name } } | null
// `edited` is true while the starter copy differs from the starter as built, whether it is on show or held behind one of your bridges,
// and false once it has been saved. (The criteria call the method getDestroy(); the method on main is getDestroyState().)
import type { Page } from '@playwright/test';

export interface S07DestroyState {
  edited: boolean;
  bridge: { kind: 'starter' | 'save'; saveId: string | null; name: string };
}

interface S07Hook {
  getDestroyState(): S07DestroyState | null;
}

export const destroyEdited = (page: Page) =>
  page.evaluate(() => (window.__bridgeTest as unknown as S07Hook).getDestroyState()?.edited);
