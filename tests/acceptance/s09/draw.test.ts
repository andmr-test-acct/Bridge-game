// S9 PR B: the drawn sizes, the strike and the colours. Criteria: docs/acceptance/S9-rock-fall.md.
//
// CONTRACT for the build: src/render/rocks.ts exports
//   ROCK_COLOURS = { rock, meteor, trail, glow } (the outline is the ink and isn't listed);
//   ROCK_SIZE = { strong: 0.4, severe: 0.6, extreme: 0.7 } (m across, drawn);
//   strikeLook(sinceHit (s), reduceMotion): { meteor, flash }, each 0 to 1, pure. With Reduce Motion the flash is 0.
//   It loads in Node (nothing at module level touches the DOM), as src/render/monster.ts does.
import { expect, it } from 'vitest';
import { analysisColour } from '../../../src/render/analysis-colours';
import { deltaE2000 } from '../../../src/render/looks';
import { ROCK_COLOURS, ROCK_SIZE, strikeLook } from '../../../src/render/rocks';

it('AC-S9-10: drawn 0.4 m at Strong, 0.6 m at Severe, 0.7 m for the meteor', () => {
  expect(ROCK_SIZE).toEqual({ strong: 0.4, severe: 0.6, extreme: 0.7 });
});

it('AC-S9-10: the four colours, each at least ΔE2000 18 from every physics colour, the grape and the Where mark', () => {
  expect(ROCK_COLOURS).toEqual({ rock: '#5e4222', meteor: '#8a76a0', trail: '#ff74c8', glow: '#fff0fa' });
  const others = ['#43a047', '#fbc02d', '#e53935', '#8d6e63', '#9e9e9e', '#ffd54f', '#ffb300', '#5a2d82', '#b34f00'];
  for (const state of ['tension', 'compression'] as const) for (let i = 0; i <= 100; i++) others.push(analysisColour(state, i / 100));
  for (const [name, colour] of Object.entries(ROCK_COLOURS))
    for (const other of others) expect(deltaE2000(colour, other), `${name} against ${other}`).toBeGreaterThanOrEqual(18);
});

const times = Array.from({ length: 121 }, (_, i) => i / 120); // 0 to 1 s

it('AC-S9-10: the meteor shows for 0.25 s after it strikes, never hidden by the flash, and the flash is gone by 0.5 s', () => {
  for (const reduced of [false, true]) {
    for (const t of times) {
      const look = strikeLook(t, reduced);
      for (const v of [look.meteor, look.flash]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
      if (t <= 0.25) expect(look.meteor, `meteor at ${t} s`).toBeGreaterThanOrEqual(0.5);
      expect(look.flash, `flash at ${t} s`).toBeLessThan(1);
      if (t >= 0.5) expect(look.flash, `flash at ${t} s`).toBe(0);
      expect(strikeLook(t, reduced)).toEqual(look);
    }
  }
  expect(Math.max(...times.map((t) => strikeLook(t, false).flash)), 'there is a flash').toBeGreaterThan(0);
});

it('AC-S9-10: with Reduce Motion there is no flash', () => {
  for (const t of times) expect(strikeLook(t, true).flash).toBe(0);
});
