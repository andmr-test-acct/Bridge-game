// The analysis panel on a fake DOM over the real Game (as tests/unit/ui/analysis-panel.test.ts does). Call stubDocument() first.
import { vi } from 'vitest';
import type { Game } from '../../../../src/game';
import { Camera } from '../../../../src/render/camera';
import { mountAnalysisPanel } from '../../../../src/ui/analysis-panel';
import { FakeElement, fakeDocument } from '../../../support/fake-dom';

export class El extends FakeElement {
  hidden = false;
  value = '';
  constructor(tag: string) {
    super(tag);
    let html = '';
    Object.defineProperty(this, 'innerHTML', {
      get: () => html,
      set: (v: string) => {
        html = v;
        this.replaceChildren(
          ...[...v.matchAll(/<(\w+)([^>]*)>([^<]*)/g)].map(([, t, attrs, text]) => {
            const e = new El(t);
            for (const [, k, val] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) e.setAttribute(k, val);
            e.textContent = text;
            return e;
          }),
        );
      },
    });
  }
  get parentElement() {
    return this.parent;
  }
  get classList() {
    return {
      toggle: (name: string, on: boolean) => {
        const rest = this.className.split(' ').filter((c) => c && c !== name);
        this.setAttribute('class', (on ? [...rest, name] : rest).join(' '));
      },
    };
  }
  prepend(node: FakeElement) {
    this.replaceChildren(node, ...this.children);
  }
  removeAttribute(k: string) {
    delete this.attrs[k];
  }
  cloneNode() {
    const copy = new El(this.tag);
    Object.assign(copy.attrs, this.attrs);
    copy.textContent = this.textContent;
    return copy;
  }
}

export const stubDocument = () => vi.stubGlobal('document', Object.assign(fakeDocument(), { createElement: (t: string) => new El(t), createElementNS: (_: string, t: string) => new El(t) }));

export function mount(game: Game) {
  const root = new El('root');
  const panel = mountAnalysisPanel(root as unknown as HTMLElement, game, new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } }));
  const all = (id: string) => root.all(id) as El[];
  return { root, panel, all, one: (id: string) => all(id)[0] };
}

/** Every element under `e`, in document order, that isn't hidden or inside a hidden one. */
export function shownUnder(e: El): El[] {
  if (e.hidden) return [];
  return [e, ...(e.children as El[]).flatMap(shownUnder)];
}
