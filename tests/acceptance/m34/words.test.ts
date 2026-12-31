// M34 messages without a browser (docs/acceptance/M34-one-name.md). Contract: words only. No new exports, test IDs or hook methods.
//   "Saved bridges can't be used here." wherever the saves can't be reached; the storage limit's message from src/sandbox.
import { describe, expect, it } from 'vitest';
import { Discover } from '../../../src/game/discover';
import type { Game } from '../../../src/game';
import { STARTER } from '../../../src/sandbox/starter';
import { copyEntries } from '../../../src/ui/sandbox/copy-form';
import { BACKUP, fixture } from '../s01/fixtures';

const UNUSABLE = "Saved bridges can't be used here.";
const noStore = { sandboxStore: undefined, place: { kind: 'discover', id: 'sydney' } } as unknown as Game;

describe('M34 messages', () => {
  it('AC-M34-06: saves that can’t be reached are called saved bridges', () => {
    expect(copyEntries(noStore).reason).toBe(UNUSABLE);
    const discover = new Discover(noStore, undefined, () => {});
    expect(discover.export('Copy')).toEqual({ ok: false, reason: UNUSABLE });
  });

  it('AC-M34-06: the storage limit names saved bridge storage', () => {
    const made = fixture();
    made.memory.data.set(BACKUP, 'x'.repeat(499_000));
    expect(made.store.create({ level: STARTER.level, packId: 'sandbox', name: 'Big', start: 'copy', design: STARTER.design }))
      .toMatchObject({ ok: false, reason: 'Saved bridge storage exceeds the 500,000 character limit.' });
  });
});
