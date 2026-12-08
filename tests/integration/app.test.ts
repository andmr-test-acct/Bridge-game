// Integration: startApp wires scene + camera + input + renderer + frame loop.
// Browser globals are stubbed so this runs in Node.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startApp } from '../../src/app';
import { setSceneryClock } from '../../src/render/scenery-env';
import { recordingContext, type Call } from '../support/fake-canvas';

class FakeCanvasElement extends EventTarget {
  width = 300;
  height = 150;
  style = { cursor: '' };
  cssWidth = 1000;
  cssHeight = 600;
  readonly calls: Call[];
  private readonly ctx: CanvasRenderingContext2D;
  constructor() {
    super();
    const r = recordingContext();
    this.ctx = r.ctx;
    this.calls = r.calls;
  }
  getContext() {
    return this.ctx;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: this.cssWidth, height: this.cssHeight };
  }
  setPointerCapture() {}
  releasePointerCapture() {}
}

let frames: FrameRequestCallback[];
let win: EventTarget & { devicePixelRatio: number };

beforeEach(() => {
  // Clouds and water move on the clock (M14c), so a frame redraws by itself unless the clock is fixed.
  setSceneryClock(0);
  frames = [];
  win = Object.assign(new EventTarget(), { devicePixelRatio: 2 });
  vi.stubGlobal('window', win);
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
});
afterEach(() => {
  setSceneryClock(null);
  vi.unstubAllGlobals();
});

const nextFrame = () => frames.shift()!(0);
const draws = (c: FakeCanvasElement) => c.calls.filter((x) => x.op === 'setTransform').length;

function start() {
  const canvas = new FakeCanvasElement();
  const app = startApp(canvas as unknown as HTMLCanvasElement);
  return { canvas, app };
}

describe('startApp', () => {
  it('sizes the backing store to CSS size × devicePixelRatio and draws once', () => {
    const { canvas, app } = start();
    expect(canvas.width).toBe(2000);
    expect(canvas.height).toBe(1200);
    expect(app.camera.viewport).toEqual({ width: 1000, height: 600 });
    expect(draws(canvas)).toBe(1);
  });

  it('frames the gap between the banks in the initial view', () => {
    const { app } = start();
    const [left, right] = app.scene.banks;
    const gapLeft = Math.max(...left.polygon.map((v) => v.x));
    const gapRight = Math.min(...right.polygon.map((v) => v.x));
    for (const x of [gapLeft, gapRight]) {
      const s = app.camera.worldToScreen({ x, y: 0 });
      expect(s.x).toBeGreaterThan(0);
      expect(s.x).toBeLessThan(1000);
    }
  });

  it('only redraws when something changes', () => {
    const { canvas } = start();
    nextFrame();
    nextFrame();
    expect(draws(canvas)).toBe(1);

    canvas.dispatchEvent(Object.assign(new Event('wheel', { cancelable: true }), { deltaY: -100, deltaMode: 0, clientX: 500, clientY: 300 }));
    nextFrame();
    expect(draws(canvas)).toBe(2);
  });

  it('resizes and redraws when the canvas CSS size changes, keeping the camera centre', () => {
    const { canvas, app } = start();
    const centre = { ...app.camera.center };
    canvas.cssWidth = 800;
    canvas.cssHeight = 500;
    nextFrame();
    expect(canvas.width).toBe(1600);
    expect(canvas.height).toBe(1000);
    expect(app.camera.center).toEqual(centre);
    expect(draws(canvas)).toBe(2);
  });

  it('dispose stops the frame loop and input', () => {
    const { canvas, app } = start();
    app.dispose();
    expect(cancelAnimationFrame).toHaveBeenCalled();
    const zoom = app.camera.zoom;
    canvas.dispatchEvent(Object.assign(new Event('wheel', { cancelable: true }), { deltaY: -100, deltaMode: 0, clientX: 1, clientY: 1 }));
    expect(app.camera.zoom).toBe(zoom);
  });

  it('in Test mode, advances the simulation by real time each frame and redraws', () => {
    const { canvas, app } = start();
    app.game.editor.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    frames.shift()!(1000);
    app.game.startTest();
    frames.shift()!(1000);
    const before = draws(canvas);
    frames.shift()!(1200); // 0.2 s later
    expect(app.game.test!.sim.time).toBeCloseTo(0.2, 9);
    expect(draws(canvas)).toBe(before + 1);
    app.game.test!.pause();
    frames.shift()!(1400);
    expect(app.game.test!.sim.time).toBeCloseTo(0.2, 9);
  });

  it('fails clearly when Canvas 2D is unavailable', () => {
    const canvas = new FakeCanvasElement();
    canvas.getContext = () => null as unknown as CanvasRenderingContext2D;
    expect(() => startApp(canvas as unknown as HTMLCanvasElement)).toThrow(/Canvas 2D/);
  });
});
