import type { Page } from '@playwright/test';

// Start after boot so setup is outside the observation window. Include transient
// writes and same-value writes, which a before/after comparison cannot see.
export async function recordWrites(page: Page) {
  await page.evaluate(() => {
    const proto = Storage.prototype;
    const { setItem, removeItem, clear } = proto;
    setItem.call(sessionStorage, 'writes', '[]');
    const note = (store: Storage, key: string) => {
      if (store !== localStorage) return;
      const log = JSON.parse(sessionStorage.writes);
      log.push(key);
      setItem.call(sessionStorage, 'writes', JSON.stringify(log));
    };
    proto.setItem = function(k, v) { note(this, k); setItem.call(this, k, v); };
    proto.removeItem = function(k) { note(this, k); removeItem.call(this, k); };
    proto.clear = function() { note(this, 'clear'); clear.call(this); };
  });
  return async (): Promise<string[]> => page.evaluate(() => JSON.parse(sessionStorage.writes));
}
