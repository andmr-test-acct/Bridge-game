// Multi-touch for browser tests (M12): Chromium's DevTools protocol dispatches real
// touch events, which the page sees as pointer events with pointerType 'touch'.
// Coordinates are CSS pixels in the page (the scene canvas fills the page from 0,0).
//
// Drags pause briefly before lifting. Chromium reads a lift while still moving as a
// flick, and swallows the click of the next tap anywhere in a `touch-action: none`
// area's page; a person placing a member pauses to see where it snaps anyway.
import { expect, type CDPSession, type Locator, type Page } from '@playwright/test';
import type { Vec2 } from './hook';

/** iPad-like emulation: touch input at DPR 2. Use with test.use(). */
export const IPAD = { hasTouch: true, deviceScaleFactor: 2 } as const;
export const IPAD_LANDSCAPE = { width: 1024, height: 768 };
export const IPAD_PORTRAIT = { width: 768, height: 1024 };

export class Fingers {
  private constructor(private readonly cdp: CDPSession) {}

  static async on(page: Page): Promise<Fingers> {
    return new Fingers(await page.context().newCDPSession(page));
  }

  private send(type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', points: Vec2[]) {
    return this.cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i, radiusX: 5, radiusY: 5, force: 1 })),
    });
  }

  /** Put these fingers down (all fingers currently touching, in order). */
  down(points: Vec2[]) {
    return this.send('touchStart', points);
  }

  move(points: Vec2[]) {
    return this.send('touchMove', points);
  }

  up() {
    return this.send('touchEnd', []);
  }

  /** Move fingers from one set of positions to another in `steps` steps, then keep them down. */
  async slide(from: Vec2[], to: Vec2[], steps = 10) {
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      await this.move(from.map((p, i) => ({ x: p.x + (to[i].x - p.x) * t, y: p.y + (to[i].y - p.y) * t })));
    }
  }

  /** Hold the fingers still for a moment, as a person does before lifting (so the lift isn't read as a flick). */
  async settle(points: Vec2[], ms = 150) {
    await new Promise((r) => setTimeout(r, ms));
    await this.move(points);
  }

  /** One finger: press, slide, pause, lift. */
  async drag(from: Vec2, to: Vec2, steps = 10) {
    await this.down([from]);
    await this.slide([from], [to], steps);
    await this.settle([to]);
    await this.up();
  }

  /** Two fingers: press, slide, pause, lift. */
  async gesture(from: [Vec2, Vec2], to: [Vec2, Vec2], steps = 12) {
    await this.down(from);
    await this.slide(from, to, steps);
    await this.settle(to);
    await this.up();
  }

  async tap(p: Vec2) {
    await this.down([p]);
    await this.up();
  }
}

export const mid = (a: Vec2, b: Vec2): Vec2 => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Every visible control is at least 44 × 44 px and inside the viewport (M12 touch rules). */
export async function expectTouchable(page: Page, controls: Locator) {
  const vp = page.viewportSize()!;
  for (const c of await controls.all()) {
    if (!(await c.isVisible())) continue;
    const name = (await c.getAttribute('data-testid')) ?? (await c.textContent());
    const box = (await c.boundingBox())!;
    expect(box.width, `${name} width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${name} height`).toBeGreaterThanOrEqual(44);
    expect(box.x, `${name} left`).toBeGreaterThanOrEqual(0);
    expect(box.y, `${name} top`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `${name} right`).toBeLessThanOrEqual(vp.width + 0.5);
    expect(box.y + box.height, `${name} bottom`).toBeLessThanOrEqual(vp.height + 0.5);
  }
}
