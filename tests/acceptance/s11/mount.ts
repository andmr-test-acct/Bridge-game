// Destroy it's screen mounted on a real Game with a stand-in DOM, for AC-S11-02 and 03's rules (no layout, no styles).
import { vi } from 'vitest';
import { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { mountDestroy } from '../../../src/ui/sandbox/destroy';
import { recordingContext } from '../../support/fake-canvas';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

export class Node extends FakeElement {
  hidden = false;
  value = '';
  classList = { add: () => undefined, toggle: () => undefined };
  override get className() {
    return this.attrs.class ?? '';
  }
  override set className(v: string) {
    this.attrs.class = v;
  }
  focus() {}
  get parentElement() {
    return this.parent;
  }
  removeAttribute(k: string) {
    delete this.attrs[k];
  }
  toggleAttribute(k: string, on = !(k in this.attrs)) {
    if (on) this.attrs[k] = '';
    else delete this.attrs[k];
    return on;
  }
  querySelector(selector: string): FakeElement | null {
    const find = (n: FakeElement): FakeElement | null => n.children.find((c) => c.tag === selector) ?? n.children.map(find).find(Boolean) ?? null;
    return find(this);
  }
  prepend(...nodes: (FakeElement | string)[]) {
    this.replaceChildren(...nodes, ...this.children);
  }
  after(...nodes: (FakeElement | string)[]) {
    const siblings = [...this.parent!.children];
    siblings.splice(siblings.indexOf(this) + 1, 0, ...(nodes as FakeElement[]));
    this.parent!.replaceChildren(...siblings);
  }
  getBoundingClientRect() {
    return { left: 0, top: 700, bottom: 60, width: 0, height: 0 };
  }
  getContext() {
    return recordingContext().ctx;
  }
}

let now = 0;
let canvas: Node;

/** Call in beforeEach; undo with vi.restoreAllMocks() and vi.unstubAllGlobals(). */
export function stubDom(): void {
  now = 10_000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const view = Object.assign(new Node('window'), { innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1 });
  canvas = new Node('canvas');
  vi.stubGlobal('window', view);
  vi.stubGlobal('document', { ...fakeDocument(), createElement: (tag: string) => new Node(tag), createElementNS: (_: string, tag: string) => new Node(tag), querySelector: () => canvas });
  vi.stubGlobal('DOMRect', class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  vi.stubGlobal('Path2D', class { constructor(readonly d?: string) {} });
}

export function mount() {
  const game = new Game();
  game.navigate('sandbox');
  game.navigate('destroy', { kind: 'sandbox-copy' });
  const camera = new Camera({ center: { x: 6, y: 0 }, zoom: 50, viewport: { width: 1280, height: 800 } });
  const root = new Node('root');
  const ui = mountDestroy(root as unknown as HTMLElement, game, camera);
  /** The dock's own control when a card has one of the same name: the dock comes first. */
  const q = (id: string) => root.all(`destroy-${id}`)[0] as Node;
  const all = (id: string) => root.all(`destroy-${id}`) as Node[];
  /** A press a second later, so no guard is in the way. */
  const press = (id: string) => {
    now += 1000;
    q(id).dispatch('click');
    ui.update();
  };
  const pick = (kind: 'quake' | 'monster') => {
    press('disaster');
    press(`pick-${kind}`);
  };
  const step = (frames: number) => {
    game.destroy!.step(frames);
    ui.update();
  };
  /** Plays the run to its end, and skips the replay if there is one. */
  const toCard = () => {
    step(2200);
    if (game.destroy!.view === 'replay') press('skip');
  };
  const tap = (x: number) => {
    const at = camera.worldToScreen({ x, y: 0 });
    const event = { pointerId: 1, isPrimary: true, button: 0, clientX: at.x, clientY: at.y };
    canvas.dispatch('pointerdown', event);
    canvas.dispatch('pointerup', event);
    ui.update();
  };
  const pressed = (id: string) => q(id).attrs['aria-pressed'];
  return { game, root, ui, q, all, press, pick, step, toCard, tap, pressed, run: () => game.destroy!.run };
}
