// Regression tests for three small faults (backlog B-093, B-094, B-095).
import { describe, expect, it, vi } from 'vitest';
import { BRIDGES } from '../../../src/discover/bridges';
import { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { drawDiscoverPiers } from '../../../src/render/sea-link-piers';
import { sceneryOf } from '../../../src/render/scenery';
import { CameraInput } from '../../../src/ui/input';

const camera = () => new Camera({ zoom: 25, center: { x: 14, y: 0 }, viewport: { width: 1000, height: 700 } });

describe('B-093: columns under the anchors, in a Sandbox copy too', () => {
  const columns = (id: string, levelId?: string) => {
    const level = { ...BRIDGES.find((b) => b.id === id)!.level, ...(levelId ? { id: levelId } : {}) };
    const floor = sceneryOf(level, camera(), { look: 'build', clock: 0, reducedMotion: false, gridSize: 0.5, coarsePointer: false }).floor;
    const ctx = new Proxy({} as Record<string, unknown>, { get: (t, k: string) => (t[k] ??= vi.fn()) });
    drawDiscoverPiers(ctx as unknown as CanvasRenderingContext2D, camera(), level, floor);
    return Object.keys(ctx).length > 0;
  };

  it('draws them under the Sea Link’s piers and the Golden Gate’s pylon, whatever the level is called', () => {
    expect(columns('sea-link')).toBe(true);
    expect(columns('sea-link', 'sandbox:s1')).toBe(true);
    expect(columns('golden-gate', 'sandbox:s1')).toBe(true);
  });

  it('leaves Discover’s Golden Gate to its own drawing, and other bridges alone', () => {
    expect(columns('golden-gate')).toBe(false);
    expect(columns('brooklyn', 'sandbox:s1')).toBe(false);
  });
});

describe('B-094: Space presses the focused button where it isn’t used for panning', () => {
  const press = (pans: boolean) => {
    const keys = new EventTarget();
    const input = new CameraInput(Object.assign(new EventTarget(), { style: {} }) as never, keys, camera(), () => {}, () => pans);
    const e = Object.assign(new Event('keydown', { cancelable: true }), { code: 'Space' });
    keys.dispatchEvent(e);
    input.dispose();
    return e.defaultPrevented;
  };

  it('is left alone off the build screen, and still kept for panning on it', () => {
    expect(press(false)).toBe(false);
    expect(press(true)).toBe(true);
  });
});

describe('B-095: closing a Save a copy form', () => {
  it('tells the panels, so their buttons come back', () => {
    const game = new Game();
    const heard = vi.fn();
    game.subscribe(heard);
    game.freeCopyOpen = true;
    game.freeCopyOpen = false;
    expect(heard.mock.calls.map((c) => c[0])).toEqual(['change', 'change']);
    expect(game.modalOpen).toBe(false);
  });
});
