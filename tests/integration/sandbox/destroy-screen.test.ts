// Integration: Destroy it's screen (S4, S5) mounted on a real Game with a stand-in DOM: the dock, the chooser, Aim and the tap, the
// cards and the ways back. What it looks like and how it behaves in a browser are the acceptance tests' job.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { mountDestroy } from '../../../src/ui/sandbox/destroy';
import { recordingContext } from '../../support/fake-canvas';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

/** The parts of an element the screen uses that the shared stand-in leaves out. */
class Node extends FakeElement {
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
  querySelector(selector: string): FakeElement | null {
    const find = (n: FakeElement): FakeElement | null => n.children.find((c) => c.tag === selector) ?? n.children.map(find).find(Boolean) ?? null;
    return find(this);
  }
  prepend(...nodes: (FakeElement | string)[]) {
    this.replaceChildren(...nodes, ...this.children);
  }
  after(node: FakeElement) {
    const siblings = [...this.parent!.children];
    siblings.splice(siblings.indexOf(this) + 1, 0, node);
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
let view: Node & { innerWidth: number; innerHeight: number; devicePixelRatio: number };
let canvas: Node;

beforeEach(() => {
  now = 10_000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  view = Object.assign(new Node('window'), { innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1 });
  canvas = new Node('canvas');
  vi.stubGlobal('window', view);
  vi.stubGlobal('document', { ...fakeDocument(), createElement: (tag: string) => new Node(tag), querySelector: () => canvas });
  vi.stubGlobal('DOMRect', class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  vi.stubGlobal('Path2D', class { constructor(readonly d?: string) {} });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** The end card's face, which the screen tags through `dataset`. */
const faces = (n: FakeElement): FakeElement[] => [...(n.dataset.testid === 'destroy-card-face' ? [n] : []), ...n.children.flatMap(faces)];

function mount() {
  const game = new Game();
  game.navigate('sandbox');
  game.navigate('destroy', { kind: 'sandbox-copy' });
  const camera = new Camera({ center: { x: 6, y: 0 }, zoom: 50, viewport: { width: 1280, height: 800 } });
  const root = new Node('root');
  const ui = mountDestroy(root as unknown as HTMLElement, game, camera);
  const q = (id: string) => root.all(`destroy-${id}`)[0] as Node;
  /** A press a second later, so no guard is in the way. */
  const press = (id: string) => {
    now += 1000;
    q(id).dispatch('click');
  };
  const pick = (kind: 'quake' | 'monster') => {
    press('disaster');
    press(`pick-${kind}`);
  };
  /** Plays the run to its end, and skips the replay if there is one. */
  const toCard = () => {
    game.destroy!.step(2200);
    ui.update();
    if (game.destroy!.view === 'replay') press('skip');
  };
  const tap = (x: number, moved = 0) => {
    const at = camera.worldToScreen({ x, y: 0 });
    const event = { pointerId: 1, isPrimary: true, button: 0, clientX: at.x, clientY: at.y };
    canvas.dispatch('pointerdown', event);
    canvas.dispatch('pointerup', { ...event, clientX: at.x + moved });
  };
  return { game, root, ui, q, press, pick, toCard, tap, spot: () => game.destroy!.run.spot };
}

describe('the dock and the chooser', () => {
  it('switches disaster from the chooser, which Cancel and Escape close without firing', () => {
    const { q, press, pick, game } = mount();
    // Revised 2026-12-27 (S11: the Disaster button may hold its down arrow as words; the user agreed)
    expect(q('disaster').textContent).toContain('Earthquake');
    expect([q('aim').hidden, q('disasters').hidden]).toEqual([true, true]);
    press('disaster');
    expect(q('pick-quake').attrs['aria-pressed']).toBe('true');
    q('disasters').children.at(-1)!.dispatch('click');
    expect(q('disasters').hidden).toBe(true);
    press('disaster');
    view.dispatch('keydown', { key: 'Escape', code: 'Escape', stopImmediatePropagation() {} });
    expect(q('disasters').hidden).toBe(true);
    pick('monster');
    expect(q('disaster').attrs['aria-label']).toBe('Disaster: Monster');
    expect(canvas.attrs['aria-label']).toBe('Bridge and the monster');
    expect(q('status').textContent).toBe('Ready · Severe monster');
    expect(q('shake').textContent).toBe('Call the monster!');
    expect(game.destroy!.run.frame).toBe(0);
    pick('quake');
    expect(q('status').textContent).toBe('Ready · Severe earthquake');
  });

  it('shortens the monster’s button on a narrow screen', () => {
    const { q, pick } = mount();
    pick('monster');
    view.innerWidth = 1024;
    view.dispatch('resize');
    expect([q('shake').textContent, q('shake').attrs['aria-label']]).toEqual(['Call it!', 'Call it! Call the monster']);
    pick('quake');
    expect([q('shake').textContent, q('shake').attrs['aria-label']]).toEqual(['Shake it!', undefined]);
  });

  it('aims with the button, the slider and a tap, but not a drag', () => {
    const { q, press, pick, tap, spot } = mount();
    tap(5);
    expect(spot().aiming, 'a tap does nothing for the earthquake').toBe(false);
    pick('monster');
    press('aim');
    expect([q('aim-slider').hidden, q('aim-slider').value, q('aim-slider').attrs['aria-valuetext']]).toEqual([false, '7', '7 of 12 metres along the road']);
    q('aim-slider').value = '3';
    q('aim-slider').dispatch('input');
    expect(spot().at).toBe(3);
    tap(5);
    expect(spot().at).toBe(5);
    tap(9, 40);
    expect(spot().at).toBe(5);
    // Revised 2026-12-27 (S11: Aim again changes nothing; Random turns aiming off and stays shown; the user agreed)
    press('aim');
    expect([q('aim-slider').hidden, spot().aiming]).toEqual([false, true]);
    press('new-spot');
    expect([q('aim-slider').hidden, spot().shown, q('new-spot').hidden]).toEqual([true, false, false]);
  });

  it('says what’s happening with traffic off, and while the monster is here shows the button as not ready', () => {
    const { q, press, pick } = mount();
    pick('monster');
    press('traffic');
    expect(q('status').textContent).toBe('Traffic off.');
    press('traffic');
    press('shake');
    expect(q('shake').attrs['aria-disabled']).toBe('true');
    expect(q('status').textContent).toBe('Severe monster · Thumping');
    press('extreme');
    expect(q('status').textContent).toBe('Now: Severe · Next: Extreme');
  });
});

describe('cards and the ways back', () => {
  it('shows the face that came, tries stronger at the same spot, and offers New spot after Put it back', () => {
    const { q, press, pick, toCard, spot, game, root } = mount();
    pick('monster');
    press('strong');
    press('shake');
    toCard();
    expect(q('card').textContent).toContain('Strong monster · Road open.');
    expect(faces(root)).toHaveLength(1);
    press('stronger');
    expect(game.destroy!.run).toMatchObject({ strength: 'severe', look: 'rumble' });
    toCard();
    press('why');
    expect(q('why-card').textContent).toContain('monster');
    press('see-it');
    expect(game.screen).toBe('build');
    press('back');
    expect(game.screen).toBe('destroy');
    expect(q('new-spot').hidden).toBe(false);
    const before = spot().at;
    press('new-spot');
    expect(spot().at).not.toBe(before);
  });

  it('has no face on an earthquake’s card, and steps the stills with Reduce Motion', () => {
    const { q, press, toCard, game, root, ui } = mount();
    game.reducedMotion = () => true;
    press('shake');
    game.destroy!.step(2200);
    ui.update();
    expect(q('status').textContent).toContain('Still 1 of 3');
    q('next-still').dispatch('click');
    expect(q('status').textContent).toContain('Still 2 of 3');
    press('skip');
    expect(faces(root)).toHaveLength(0);
    press('restore');
    expect(game.destroy!.run.phase).toBe('ready');
    press('shake');
    toCard();
  });

  it('opens the shelf and Edit, goes back one layer at a time, and leaves nothing behind', () => {
    const { q, press, pick, ui, game, root } = mount();
    pick('monster');
    press('bridge');
    expect(q('shelf').hidden).toBe(false);
    press('back');
    expect(q('shelf').hidden).toBe(true);
    press('edit');
    expect([game.screen, q('room').hidden]).toEqual(['build', true]);
    press('done-edit');
    expect(game.screen).toBe('destroy');
    expect(ui.back(), 'out of Destroy it').toBe(false);
    ui.update();
    expect(game.destroy).toBeNull();
    ui.dispose();
    expect(root.children).toHaveLength(0);
  });
});
