// The chrome's helpers (M14e1): the colours as CSS custom properties, and the icon, label and swap helpers on a tiny fake DOM.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CHROME, CONTROL_ICONS, ICONS, ICON_PX, applyChrome, icon, iconise, setIcon, setLabel } from '../../../src/ui/chrome';

class Node_ {
  nodeType = 1;
  data = '';
  attrs = new Map<string, string>();
  childNodes: Node_[] = [];
  parent: Node_ | null = null;
  constructor(public tag = '') {}
  setAttribute(k: string, v: string) { this.attrs.set(k, v); }
  getAttribute(k: string) { return this.attrs.get(k) ?? null; }
  append(...n: Node_[]) { for (const c of n) { c.parent = this; this.childNodes.push(c); } }
  prepend(...n: Node_[]) { for (const c of n) c.parent = this; this.childNodes.unshift(...n); }
  querySelector() { return this.childNodes.find((c) => c.attrs.has('data-icon')) ?? null; }
  replaceWith(n: Node_) { const i = this.parent!.childNodes.indexOf(this); this.parent!.childNodes[i] = n; n.parent = this.parent; }
}

beforeEach(() => {
  (globalThis as unknown as { document: unknown }).document = {
    createElementNS: (_ns: string, tag: string) => new Node_(tag),
    createTextNode: (t: string) => Object.assign(new Node_('#text'), { nodeType: 3, data: t }),
  };
});
afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('chrome helpers', () => {
  it('icon draws a stroke icon on the 24 grid at the size asked', () => {
    const svg = icon('play', 14) as unknown as Node_;
    expect(svg.getAttribute('data-icon')).toBe('play');
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(svg.childNodes[0].getAttribute('d')).toBe(ICONS.play);
    expect(svg.childNodes[0].getAttribute('vector-effect')).toBe('non-scaling-stroke');
  });

  it('iconise puts the icon before the words, or after for the "next" controls', () => {
    const before = new Node_('button');
    before.setAttribute('data-testid', 'test-start');
    before.append(Object.assign(new Node_(), { nodeType: 3, data: 'Test' }));
    iconise(before as unknown as HTMLElement, ICON_PX.toolbar);
    expect(before.childNodes.map((c) => c.getAttribute('data-icon') ?? c.data)).toEqual([CONTROL_ICONS['test-start'], 'Test']);
    const after = new Node_('button');
    after.setAttribute('data-testid', 'result-next');
    after.append(Object.assign(new Node_(), { nodeType: 3, data: 'Next level' }));
    iconise(after as unknown as HTMLElement);
    expect(after.childNodes.map((c) => c.getAttribute('data-icon') ?? c.data)).toEqual(['Next level', 'arrow-right']);
  });

  it('setLabel changes only the words; setIcon swaps only the icon, and only when it differs', () => {
    const b = new Node_('button');
    b.setAttribute('data-testid', 'left-rail-toggle');
    setLabel(b as unknown as HTMLElement, '');
    expect(b.childNodes).toHaveLength(0);
    setIcon(b as unknown as HTMLElement, 'chevron-left');
    setLabel(b as unknown as HTMLElement, 'Hide');
    expect(b.childNodes.map((c) => c.getAttribute('data-icon') ?? c.data)).toEqual(['Hide', 'chevron-left']);
    const first = b.childNodes[1];
    setIcon(b as unknown as HTMLElement, 'chevron-left');
    expect(b.childNodes[1]).toBe(first);
    setIcon(b as unknown as HTMLElement, 'chevron-right');
    setLabel(b as unknown as HTMLElement, '');
    expect(b.childNodes.map((c) => c.getAttribute('data-icon') ?? c.data)).toEqual(['', 'chevron-right']);
  });

  it('applyChrome sets the colours and the lip as custom properties', () => {
    const set = new Map<string, string>();
    applyChrome({ style: { setProperty: (k: string, v: string) => set.set(k, v) } } as unknown as HTMLElement);
    expect(set.get('--ink')).toBe(CHROME.ink);
    expect(set.get('--lip')).toBe('0 3px 0 0 rgba(30, 27, 46, 0.18)');
    expect(set.get('--lip-down')).toBe('0 1px 0 0 rgba(30, 27, 46, 0.18)');
    expect(set.get('--dim')).toBe('rgba(30, 27, 46, 0.35)');
    expect(set.get('--ring')).toBe('inset 0 0 0 2px #5a2d82');
  });
});
