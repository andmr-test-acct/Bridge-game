// Force Analysis's strip on the page (M23): its three views, what it says and what each control does, on a fake DOM over
// the real Game. How it looks, and that it fits, are browser tests (tests/acceptance/m23/forces-*.spec.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseLevelSpec } from '../../../src/core/level';
import { Game } from '../../../src/game';
import { FORCES_WORDS as W } from '../../../src/learning/forces';
import { Camera } from '../../../src/render/camera';
import { mountAnalysisPanel } from '../../../src/ui/analysis-panel';
import kingPost from '../../fixtures/designs/m4-king-post.json';
import level from '../../fixtures/levels/m4-analysis.json';
import { diagnosisFixture } from '../../support/diagnosis';
import { FakeElement, fakeDocument } from '../../support/fake-dom';

/** The fake DOM plus the few things this panel needs: classList, prepend, cloneNode and one level of markup. */
class El extends FakeElement {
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

function mount(game: Game) {
  const root = new El('root');
  const camera = new Camera({ center: { x: 4, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
  const panel = mountAnalysisPanel(root as unknown as HTMLElement, game, camera);
  const one = (id: string) => {
    const found = root.all(id) as El[];
    expect(found, id).toHaveLength(1);
    return found[0];
  };
  return {
    root,
    panel,
    one,
    text: (id: string) => one(id).textContent,
    press: (id: string) => {
      one(id).dispatch('click');
      panel.update();
    },
  };
}

function king() {
  const game = new Game(parseLevelSpec(level));
  game.editor.loadDesign(JSON.stringify(kingPost));
  return game;
}

describe('the Force Analysis strip on the page', () => {
  beforeEach(() => vi.stubGlobal('document', Object.assign(fakeDocument(), { createElement: (t: string) => new El(t), createElementNS: (_: string, t: string) => new El(t) })));
  afterEach(() => vi.unstubAllGlobals());

  it('is hidden until Force Analysis opens, starts on How hard?, and Close puts it away', () => {
    const game = king();
    const { one, panel, press, text, root } = mount(game);
    expect(one('forces-panel').hidden).toBe(true);
    game.analysis.toggle();
    panel.update();
    expect(one('forces-panel').hidden).toBe(false);
    expect(W.views.map((_, i) => one(`forces-${(['hard', 'pull', 'all'] as const)[i]}`).getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
    expect(text('forces-title')).toBe('How hard is each piece working?');
    expect(text('forces-source')).toBe('Estimate');
    expect(one('forces-source').style.borderStyle).toBe('dashed');
    expect(one('forces-scale').hidden).toBe(false);
    expect(one('forces-scale-pointer').hidden, 'nothing picked, so nothing to point at').toBe(true);
    expect(one('analysis-bar').hidden, 'the detail stays under All the forces').toBe(true);
    press('forces-close');
    expect(game.analysis.info().open).toBe(false);
    expect(one('forces-panel').hidden).toBe(true);
    panel.dispose();
    expect(root.children).toHaveLength(0);
  });

  it('says how hard a picked piece works and points the scale at it, then whether it’s stretched or squeezed', () => {
    const game = king();
    const { one, panel, press, text } = mount(game);
    game.analysis.toggle();
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 1, y: 1 }, pxToWorld: 0.01, pointerType: 'mouse' });
    game.builder.pointerUp({ world: { x: 1, y: 1 }, pxToWorld: 0.01, pointerType: 'mouse' });
    panel.update();
    const f = game.analysis.forces()!;
    expect(f.picked?.kind).toBe('member');
    expect(f.share).toBeGreaterThan(0);
    expect(text('forces-title')).toBe(`This piece: ${Math.round(f.share! * 100)}% of its limit`);
    expect(one('forces-scale-pointer').hidden).toBe(false);
    expect(parseFloat(one('forces-scale-pointer').style.left)).toBeCloseTo(Math.min(1.1, f.share!) * 90.9, 6);
    const keys = () => (one('forces-key') as El).children.filter((c) => c.tag === 'span').map((c) => c.getAttribute('data-key'));
    expect(keys()).toEqual(['near', 'warn', 'ok']); // M30 revision (AC-M30-07)
    press('forces-pull');
    expect(text('forces-title')).toMatch(/^This piece is (stretched|squeezed)$/);
    expect(one('forces-scale').hidden).toBe(true);
    expect(keys()).toEqual(['compression', 'tension', 'slack', 'near']);
  });

  it('keeps every number under All the forces: the load cases, the colour scale and the free body diagram', () => {
    const game = king();
    const { one, panel, press, text, root } = mount(game);
    game.analysis.toggle();
    press('forces-all');
    expect(one('analysis-bar').hidden).toBe(false);
    expect(text('analysis-explainer')).toMatch(/^Each piece at its hardest moment as the /); // M33 revision
    expect(text('analysis-scale')).toBe('Darkest = 100% of the limit'); // M33 revision
    press('analysis-mode-scaled');
    expect(text('analysis-scale')).toMatch(/^Darkest = \d+% of the limit$/); // M33 revision
    expect(one('analysis-mode-scaled').getAttribute('aria-pressed')).toBe('true');
    const cases = one('load-case');
    cases.value = 'vehicle';
    cases.dispatch('change');
    one('vehicle-position').value = '0.5';
    one('vehicle-position').dispatch('input');
    game.builder.setTool('select');
    game.builder.pointerDown({ world: { x: 2, y: 2 }, pxToWorld: 0.01, pointerType: 'mouse' });
    game.builder.pointerUp({ world: { x: 2, y: 2 }, pxToWorld: 0.01, pointerType: 'mouse' });
    panel.update();
    expect(game.analysis.info()).toMatchObject({ loadCase: 'vehicle', vehiclePosition: 0.5 });
    const arrows = game.analysis.info().fbd!.arrows;
    expect(one('fbd-panel').hidden).toBe(false);
    const rows = root.all('fbd-row');
    expect(rows).toHaveLength(arrows.length);
    for (const row of rows) expect(row.textContent).toMatch(/: \d+\.\d\d kN, .+\[Fx -?\d+\.\d\d, Fy -?\d+\.\d\d\]$/);
    expect([text('fbd-sum-x'), text('fbd-sum-y')], 'the joint is in balance').toEqual(['ΣFx = 0.00 kN', 'ΣFy = 0.00 kN']);
    panel.update();
    expect(root.all('fbd-row')[0], 'the same rows are kept, so a hover isn’t lost').toBe(rows[0]);
  });

  it('says a bridge that can move can’t be measured, and offers no other view', () => {
    const game = king();
    game.editor.deleteMember('M3');
    const { one, panel, text } = mount(game);
    game.analysis.toggle();
    panel.update();
    expect(text('forces-title')).toBe('This bridge can move, so nothing can be measured yet');
    expect(one('forces-source').hidden).toBe(true);
    expect(one('forces-scale').hidden).toBe(true);
    expect([(one('forces-hard') as El).disabled, (one('forces-pull') as El).disabled, (one('forces-all') as El).disabled]).toEqual([false, true, true]);
  });

  it('after a fall, says the numbers are from your test', () => {
    const fixture = diagnosisFixture('long-wood-strut');
    const game = new Game();
    game.openCustom(fixture.level);
    game.editor.loadDesign(JSON.stringify(fixture.designJson));
    game.startTest();
    for (let i = 0; i < 280 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    game.showFix('where');
    game.fixMore();
    const { one, text } = mount(game);
    expect(text('forces-source')).toBe('From your test');
    expect(one('forces-source').style.borderStyle).toBe('solid');
    expect(text('forces-title')).toBe('This piece reached its limit and broke');
  });
});
