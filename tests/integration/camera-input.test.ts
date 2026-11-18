// Integration: CameraInput (real) + Camera (real), driven by DOM-like events in Node.
import { describe, expect, it } from 'vitest';
import { Camera } from '../../src/render/camera';
import { CameraInput, type InputTarget } from '../../src/ui/input';

class FakeCanvas extends EventTarget implements InputTarget {
  style = { cursor: '' };
  captured = new Set<number>();
  getBoundingClientRect() {
    return { left: 10, top: 20 };
  }
  setPointerCapture(id: number) {
    this.captured.add(id);
  }
  releasePointerCapture(id: number) {
    this.captured.delete(id);
  }
}

function event(type: string, props: Record<string, unknown>): Event {
  return Object.assign(new Event(type, { cancelable: true }), props);
}

function setup() {
  const canvas = new FakeCanvas();
  const keys = new EventTarget();
  const camera = new Camera({ center: { x: 0, y: 0 }, zoom: 50, minZoom: 5, maxZoom: 400, viewport: { width: 800, height: 600 } });
  let changes = 0;
  const input = new CameraInput(canvas, keys, camera, () => changes++);
  // Client coordinates = canvas-local + (10, 20) offset of the fake canvas.
  const at = (x: number, y: number) => ({ clientX: x + 10, clientY: y + 20 });
  const drag = (button: number, from: [number, number], to: [number, number]) => {
    canvas.dispatchEvent(event('pointerdown', { button, pointerId: 1, ...at(...from) }));
    canvas.dispatchEvent(event('pointermove', { pointerId: 1, ...at((from[0] + to[0]) / 2, (from[1] + to[1]) / 2) }));
    canvas.dispatchEvent(event('pointermove', { pointerId: 1, ...at(...to) }));
    canvas.dispatchEvent(event('pointerup', { button, pointerId: 1, ...at(...to) }));
  };
  return { canvas, keys, camera, input, at, drag, changes: () => changes };
}

describe('CameraInput + Camera', () => {
  for (const [name, button] of [['right', 2], ['middle', 1]] as const) {
    it(`${name}-button drag pans with the grabbed point staying under the cursor`, () => {
      const { camera, drag, changes } = setup();
      const grabbed = camera.screenToWorld({ x: 400, y: 300 });
      drag(button, [400, 300], [460, 250]);
      const s = camera.worldToScreen(grabbed);
      expect(s.x).toBeCloseTo(460, 9);
      expect(s.y).toBeCloseTo(250, 9);
      expect(changes()).toBeGreaterThan(0);
    });
  }

  it('left drag pans only while Space is held', () => {
    const { camera, keys, drag } = setup();
    drag(0, [400, 300], [450, 300]);
    expect(camera.center).toEqual({ x: 0, y: 0 });

    keys.dispatchEvent(event('keydown', { code: 'Space' }));
    const grabbed = camera.screenToWorld({ x: 400, y: 300 });
    drag(0, [400, 300], [450, 300]);
    expect(camera.worldToScreen(grabbed).x).toBeCloseTo(450, 9);
    keys.dispatchEvent(event('keyup', { code: 'Space' }));

    const before = { ...camera.center };
    drag(0, [400, 300], [300, 300]);
    expect(camera.center).toEqual(before);
  });

  it('wheel zooms around the cursor and prevents page scrolling', () => {
    const { canvas, camera, at } = setup();
    const cursor = { x: 200, y: 150 };
    const world = camera.screenToWorld(cursor);
    const wheel = event('wheel', { deltaY: -200, deltaMode: 0, ...at(cursor.x, cursor.y) });
    canvas.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
    expect(camera.zoom).toBeGreaterThan(50);
    const s = camera.worldToScreen(world);
    expect(s.x).toBeCloseTo(cursor.x, 9);
    expect(s.y).toBeCloseTo(cursor.y, 9);
  });

  it('suppresses the context menu so right-drag can pan', () => {
    const { canvas } = setup();
    const e = event('contextmenu', {});
    canvas.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });

  it('captures the pointer during a pan and shows a grabbing cursor', () => {
    const { canvas, at } = setup();
    canvas.dispatchEvent(event('pointerdown', { button: 2, pointerId: 7, ...at(10, 10) }));
    expect(canvas.captured.has(7)).toBe(true);
    expect(canvas.style.cursor).toBe('grabbing');
    canvas.dispatchEvent(event('pointerup', { button: 2, pointerId: 7, ...at(10, 10) }));
    expect(canvas.captured.has(7)).toBe(false);
    expect(canvas.style.cursor).toBe('');
  });

  it('stops listening after dispose', () => {
    const { canvas, camera, input, at } = setup();
    input.dispose();
    canvas.dispatchEvent(event('wheel', { deltaY: -200, deltaMode: 0, ...at(0, 0) }));
    expect(camera.zoom).toBe(50);
  });
});
