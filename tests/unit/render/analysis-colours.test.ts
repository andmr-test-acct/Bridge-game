import { describe, expect, it } from 'vitest';
import { analysisColour, SLACK_COLOUR } from '../../../src/render/analysis-colours';

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const darkness = (hex: string) => 765 - rgb(hex).reduce((s, c) => s + c, 0);

describe('analysisColour', () => {
  it('tension is blue and compression is red at every utilisation', () => {
    for (const u of [0, 0.3, 0.7, 1, 2]) {
      const [tr, , tb] = rgb(analysisColour('tension', u));
      const [cr, , cb] = rgb(analysisColour('compression', u));
      expect(tb).toBeGreaterThan(tr);
      expect(cr).toBeGreaterThan(cb);
    }
  });

  it('gets darker as utilisation rises, and darkest when overloaded', () => {
    for (const state of ['tension', 'compression'] as const) {
      const ds = [0, 0.25, 0.5, 0.75, 1, 1.5].map((u) => darkness(analysisColour(state, u)));
      for (let i = 1; i < ds.length; i++) expect(ds[i]).toBeGreaterThan(ds[i - 1]);
    }
  });

  it('separates low utilisations visibly (square-root ramp)', () => {
    expect(darkness(analysisColour('tension', 0.04)) - darkness(analysisColour('tension', 0.02))).toBeGreaterThan(15);
  });

  it('slack is grey; invalid utilisations are clamped', () => {
    expect(analysisColour('slack', 0.5)).toBe(SLACK_COLOUR);
    expect(analysisColour('tension', -1)).toBe(analysisColour('tension', 0));
    expect(analysisColour('tension', Number.NaN)).toBe(analysisColour('tension', 0));
    expect(analysisColour('tension', Infinity)).toBe(analysisColour('tension', 5));
  });
});

describe('analysisColour scaled to the most-used member (AC-M4-21)', () => {
  it('draws the most-used member in the darkest shade, whatever its absolute utilisation', () => {
    expect(analysisColour('tension', 0.03, 0.03)).toBe(analysisColour('tension', 1));
    expect(analysisColour('compression', 0.03, 0.03)).toBe(analysisColour('compression', 1));
  });

  it('keeps ordering within a view and stays absolute once anything exceeds 100%', () => {
    expect(darkness(analysisColour('tension', 0.02, 0.03))).toBeGreaterThan(darkness(analysisColour('tension', 0.01, 0.03)));
    expect(analysisColour('tension', 0.5, 2)).toBe(analysisColour('tension', 0.5));
    expect(analysisColour('tension', 0, 0)).toBe(analysisColour('tension', 0));
  });
});

describe('anchorSymbols (AC-M4-26)', async () => {
  const { anchorSymbols } = await import('../../../src/render/design-renderer');
  it('draws rollers as rollers and everything else as pins', () => {
    expect(
      anchorSymbols([
        { id: 'A', x: 0, y: 0, type: 'rock', support: 'roller' },
        { id: 'B', x: 1, y: 0, type: 'rock', support: 'pin' },
        { id: 'C', x: 2, y: 0, type: 'rock' },
      ]),
    ).toEqual([
      { id: 'A', symbol: 'roller' },
      { id: 'B', symbol: 'pin' },
      { id: 'C', symbol: 'pin' },
    ]);
  });
});
