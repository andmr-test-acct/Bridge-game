// Just enough of the DOM to mount a plain-DOM view in Node (no jsdom in this project): elements, attributes, children, events,
// textContent and `document` key listeners. Layout, styles and markup parsing are not modelled.
export class FakeElement {
  children: FakeElement[] = [];
  parent: FakeElement | null = null;
  attrs: Record<string, string> = {};
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  listeners: Record<string, ((e: unknown) => void)[]> = {};
  innerHTML = '';
  disabled = false;
  tabIndex = 0;
  private text = '';
  constructor(readonly tag: string) {}

  get textContent(): string {
    return this.text + this.children.map((c) => c.textContent).join('');
  }
  set textContent(v: string) {
    this.children = [];
    this.text = v;
  }
  get isConnected(): boolean {
    return this.tag === 'root' || !!this.parent?.isConnected;
  }
  get lastElementChild(): FakeElement | null {
    return this.children[this.children.length - 1] ?? null;
  }
  get className(): string {
    return this.attrs.class ?? '';
  }
  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
  }
  getAttribute(k: string): string | null {
    return this.attrs[k] ?? null;
  }
  append(...nodes: (FakeElement | string)[]): void {
    for (const n of nodes) {
      const child = typeof n === 'string' ? Object.assign(new FakeElement('#text'), { textContent: n }) : n;
      child.remove();
      child.parent = this;
      this.children.push(child);
    }
  }
  replaceChildren(...nodes: (FakeElement | string)[]): void {
    for (const c of this.children) c.parent = null;
    this.children = [];
    this.append(...nodes);
  }
  remove(): void {
    if (!this.parent) return;
    this.parent.children = this.parent.children.filter((c) => c !== this);
    this.parent = null;
  }
  addEventListener(type: string, fn: (e: unknown) => void): void {
    (this.listeners[type] ??= []).push(fn);
  }
  removeEventListener(type: string, fn: (e: unknown) => void): void {
    this.listeners[type] = (this.listeners[type] ?? []).filter((f) => f !== fn);
  }
  dispatch(type: string, event: Record<string, unknown> = {}): void {
    for (const fn of this.listeners[type] ?? []) fn({ target: this, preventDefault() {}, ...event });
  }
  /** Every element below this one with the test id. */
  all(testId: string): FakeElement[] {
    return this.children.flatMap((c) => [...(c.attrs['data-testid'] === testId ? [c] : []), ...c.all(testId)]);
  }
}

export function fakeDocument() {
  const doc = new FakeElement('document');
  return Object.assign(doc, {
    createElement: (tag: string) => new FakeElement(tag),
    createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
  });
}
