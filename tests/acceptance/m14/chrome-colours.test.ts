// M14e1 acceptance, the chrome's colours (AC-M14-29). Logic only; docs/acceptance/M14-visual-polish.md, "M14e1" and
// "Conventions (M14e)". The test reads CHROME from the app, not a copy, so a later palette change that breaks a pair fails it.
//
// Contract (new module src/ui/chrome.ts, DOM-free; the full list is in tests/support/hook-m14e.ts):
//   CHROME = { ink, muted, panel, grape, onGrape, tint, dim: { colour, alpha }, lip: { colour, alpha, px, pressedPx, pressMovePx },
//              border, ring, radius: { panel, button, compact }, disabledOpacity, star, starOutline,
//              warning: { fill, text }, banner: { fill, text }, toast: { fill, text } }
//   src/render/looks.ts (M14a) contrastRatio(a, b) on '#rrggbb'.
import { describe, expect, it } from 'vitest';
import { CHROME } from '../../../src/ui/chrome';
import { contrastRatio } from '../../../src/render/looks';

describe('AC-M14-29: the chrome colours are data', () => {
  it('AC-M14-29: CHROME holds exactly the values in the Conventions', () => {
    expect(CHROME).toEqual({
      ink: '#1e1b2e',
      muted: '#5b5870',
      panel: '#ffffff',
      grape: '#5a2d82',
      onGrape: '#ffffff',
      tint: '#f1e9f8',
      dim: { colour: '#1e1b2e', alpha: 0.35 },
      lip: { colour: '#1e1b2e', alpha: 0.18, px: 3, pressedPx: 1, pressMovePx: 2 },
      border: 2,
      ring: 2,
      radius: { panel: 14, button: 10, compact: 6 },
      disabledOpacity: 0.4,
      star: '#f5a623',
      starOutline: 1.5,
      warning: { fill: '#fdecea', text: '#b71c1c' },
      banner: { fill: '#fdecea', text: '#8a1c1c' },
      toast: { fill: '#1e1b2e', text: '#ffffff' },
    });
  });

  it('AC-M14-29: text pairs are at least 4.5:1', () => {
    const c = CHROME;
    const pairs: [string, string, string][] = [
      ['ink on the panel', c.ink, c.panel],
      ['muted on the panel', c.muted, c.panel],
      ['grape on the panel', c.grape, c.panel],
      ['ink on the tint', c.ink, c.tint],
      ['muted on the tint', c.muted, c.tint],
      ['grape on the tint', c.grape, c.tint],
      ['white on grape', c.onGrape, c.grape],
      ['white on the toast', c.toast.text, c.toast.fill],
      ['the warning text on its fill', c.warning.text, c.warning.fill],
      ['the banner text on its fill', c.banner.text, c.banner.fill],
    ];
    for (const [name, fg, bg] of pairs) expect(contrastRatio(fg, bg), name).toBeGreaterThanOrEqual(4.5);
  });

  it('AC-M14-29: borders, rings and outlines are at least 3:1', () => {
    const c = CHROME;
    const pairs: [string, string, string][] = [
      ['ink border against the panel', c.ink, c.panel],
      ['ink border against the tint', c.ink, c.tint],
      ['grape ring against the panel', c.grape, c.panel],
      ['grape ring against the tint', c.grape, c.tint],
      ['the star outline against the star', c.ink, c.star],
      ['the star outline against the panel', c.ink, c.panel],
    ];
    for (const [name, a, b] of pairs) expect(contrastRatio(a, b), name).toBeGreaterThanOrEqual(3);
  });

  it('AC-M14-29: a toggle that is on can be told from one that is off without the tint', () => {
    const c = CHROME;
    expect(contrastRatio(c.grape, c.tint), 'the on-ring against the tint').toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c.grape, c.panel), 'the on-ring against the panel').toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c.grape, c.tint), 'the on-text against the tint').toBeGreaterThanOrEqual(4.5);
  });

  it('AC-M14-29: the probed ratios hold (a guard that the pairs are the ones probed on 2026-12-08)', () => {
    const c = CHROME;
    expect(contrastRatio(c.ink, c.panel)).toBeCloseTo(16.78, 1);
    expect(contrastRatio(c.muted, c.panel)).toBeCloseTo(6.83, 1);
    expect(contrastRatio(c.onGrape, c.grape)).toBeCloseTo(9.85, 1);
    expect(contrastRatio(c.grape, c.tint)).toBeCloseTo(8.32, 1);
    expect(contrastRatio(c.warning.text, c.warning.fill)).toBeCloseTo(5.74, 1);
    expect(contrastRatio(c.banner.text, c.banner.fill)).toBeCloseTo(8.11, 1);
    expect(contrastRatio(c.ink, c.star)).toBeCloseTo(8.28, 1);
  });
});
