// Discover's keeping of your changes, Restore and the result's line (AC-M26-12, 13, 14), without a browser.
import { describe, expect, it, vi } from 'vitest';
import type { Design } from '../../../src/core/design';
import { BRIDGES } from '../../../src/discover/bridges';
import type { Game, Place } from '../../../src/game';
import { Discover, DISCOVER_KEY } from '../../../src/game/discover';
import type { SandboxStorage } from '../../../src/sandbox/store';

const sydney = BRIDGES[0];
const without = (design: Design, n: number): Design => ({ ...design, members: design.members.slice(n) });

function setup(storage?: { getItem(k: string): string | null; setItem(k: string, v: string): void }) {
  const game = {
    place: { kind: 'discover', id: sydney.id } as Place,
    test: null,
    sandboxStore: undefined,
    vehicleChoice: sydney.vehicles[0],
    vehicleLevel: sydney.level,
    builder: { cancel: vi.fn() },
    editor: { design: sydney.design, loadDesign: vi.fn() },
    navigate: vi.fn(),
  };
  const emit = vi.fn();
  return { game, emit, discover: new Discover(game as unknown as Game, storage as SandboxStorage | undefined, emit) };
}

function memory() {
  const map = new Map<string, string>();
  return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
}

describe('Discover', () => {
  it('opens under the splash, closes it, and opens a bridge', () => {
    const { game, emit, discover } = setup();
    discover.enter();
    expect(discover.splash).toBe(true);
    expect(game.navigate).toHaveBeenCalledWith('discover');
    discover.closeSplash();
    expect(discover.splash).toBe(false);
    discover.open(sydney.id);
    expect(game.navigate).toHaveBeenLastCalledWith('build', { kind: 'discover', id: sydney.id });
    discover.setAbout(false);
    expect(discover.aboutOpen).toBe(false);
    expect(emit).toHaveBeenCalledTimes(2);
    expect(discover.bridge).toBe(sydney);
  });

  it('keeps your changes in storage, and for the session when storage can’t be written', () => {
    const store = memory();
    const first = setup(store).discover;
    expect(first.saved(sydney)).toBeNull();
    first.save(sydney.id, without(sydney.design, 3));
    expect(setup(store).discover.saved(sydney)?.members).toHaveLength(sydney.design.members.length - 3);
    store.map.set(DISCOVER_KEY + sydney.id, 'not a design');
    expect(setup(store).discover.saved(sydney)).toBeNull();

    const full = { ...memory(), setItem: () => { throw new Error('full'); } };
    const second = setup(full).discover;
    second.save(sydney.id, without(sydney.design, 1));
    expect(second.saved(sydney)?.members).toHaveLength(sydney.design.members.length - 1);
  });

  it('restores only a bridge you’ve changed', () => {
    const { game, discover } = setup();
    discover.restore();
    expect(game.editor.loadDesign).not.toHaveBeenCalled();
    game.editor.design = without(sydney.design, 2);
    discover.restore();
    expect(game.editor.loadDesign).toHaveBeenCalledTimes(1);
  });

  it('gives the highest stress, and says when it can’t export', () => {
    const { discover } = setup();
    expect(discover.stressLine()).toMatch(/^Highest stress \d+%$/);
    expect(discover.export('Copy')).toEqual({ ok: false, reason: "Saved bridges can't be used here." }); // M34 revision
  });
});
