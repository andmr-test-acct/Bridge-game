// S10 PR A (AC-S10-05): the words say it was the snow. The wording is "check in play-test"; these assert the criteria's sentences.
// Revised 2026-12-30 (S19, the user agreed): whyWords().figures is the disasters and the tally; diagnose() still builds the sentence.
import { describe, expect, it } from 'vitest';
import type { EventCause, EventStrength } from '../../../src/core/event-plan';
import { diagnose } from '../../../src/learning/diagnosis';
import { DESTROY_WORDS } from '../../../src/learning/destroy-words';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { diagnosisFixture, DIAGNOSIS_FIXTURES, playOut } from '../../support/diagnosis';
import { SITE, starter as siteStarter } from '../s03/support';
import { call, destroyRoom, play, todaysCard, whyWords, type Room } from '../s13/room';
import { CAR, newRun, press, ready, snowNow, starter } from './fixtures';

const snow = (strength: EventStrength, acting: boolean, before = false) =>
  ({ kind: 'snow', strength, acting, ...(before ? { before: true } : {}) }) as unknown as EventCause;
const WHEN = { during: 'during the snowstorm', after: 'under the snow left on the bridge', before: 'before the snow came' };
const why = (carrying: boolean) =>
  `Snow piled up on every piece${carrying ? ' while the bridge was carrying the car' : ''}. A bridge that is fine for ordinary traffic can still break when there's this much extra weight.`;
const ROAD = 'The road was stretched too far and snapped.';
const EARLY = 'It broke before much snow had landed.';

const CLAUSES = [
  { name: 'the car on the road', loadCase: 'vehicle' as const, tail: "when the car's front wheels were 40% across.", carrying: true },
  { name: 'no vehicle on the bridge', loadCase: 'self-weight' as const, tail: 'with no vehicle on the bridge.', carrying: false },
];

describe('AC-S10-05: the sentence and the explanation', () => {
  for (const strength of ['strong', 'severe', 'extreme'] as const) {
    for (const moment of ['during', 'after', 'before'] as const) {
      for (const clause of CLAUSES) {
        it(`AC-S10-05: ${strength}, ${WHEN[moment]}, ${clause.name}`, () => {
          const event = snow(strength, moment === 'during', moment === 'before');
          const result: SimResult = {
            outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], leftRoad: null,
            event,
            failure: {
              memberId: 'M7', anchorId: null, material: 'wood', mode: 'buckling', force: -50, capacity: 50, utilisation: 1,
              vehicleXRatio: clause.carrying ? 0.4 : 0, neighbourForces: [], loadCase: clause.loadCase, time: 1, event,
            },
          };
          const input = { level: SITE, design: siteStarter(), vehicles: [{ id: 'car', state: 'falling' as const }] };
          const { card } = diagnose({ ...input, result });
          expect(card.what).toBe(`Wood member M7 failed in buckling at 100% of its capacity (50.0 kN against 50.0 kN) ${WHEN[moment]}, ${clause.tail}`);
          if (moment === 'before') {
            const plain = diagnose({ ...input, result: { ...result, event: undefined, failure: { ...result.failure!, event: undefined } } });
            expect(card.why).toBe(plain.card.why);
          } else {
            expect(card.why).toBe(why(clause.carrying));
            expect(card.physics).toBe(why(clause.carrying));
          }
          expect([card.what, card.why, card.physics].join(' ')).not.toMatch(/avalanche/i);
        });
      }
    }
  }

  for (const strength of ['severe', 'extreme'] as const) {
    for (const name of DIAGNOSIS_FIXTURES) {
      it(`AC-S10-05: ${name} under ${strength} snow keeps the event rules, with no advice, estimate or avalanche`, () => {
        const { level, design } = diagnosisFixture(name);
        const { result, vehicles } = playOut(level, design);
        const event = snow(strength, true);
        const d = diagnose({ level, design, vehicles, result: { ...result, event, failure: result.failure && { ...result.failure, event } } });
        const words = [d.card.title, d.card.what, d.card.why, d.card.physics].join(' ');
        expect(words).not.toMatch(/own weight|force analysis|estimate|earthquake|monster|avalanche|\b(try|add|use|make|replace|change|brace|join|taller|deeper|lighter|shorter|stronger|thicker)\b/i);
        expect(d.card.why.startsWith('Snow piled up on every piece')).toBe(true);
        if (d.seeIt.kind === 'analysis') expect(d.seeIt).toHaveProperty('disaster', true);
      });
    }
  }

  // Probed 2026-12-29.
  it('AC-S10-05: the starter at Severe with the car', () => {
    const run = press(newRun(starter(), CAR), 'severe');
    expect(run.firstBreak!.name).toBe(ROAD);
    const { card } = diagnose({ level: starter().level, design: starter().design, result: run.sim.result(), vehicles: run.sim.vehicles });
    expect(card.what).toBe("Road member M2 failed in tension at 100% of its capacity (120.0 kN against 120.0 kN) during the snowstorm, when the car's front wheels were 50% across.");
    expect(card.why).toBe(why(true));
  }, 30000);

  it('AC-S10-05: Low rider at Severe: a soft ground support', () => {
    const run = press(newRun(ready('Low rider'), CAR), 'severe');
    expect(run.firstBreak!.name).toBe('A soft ground support carried too much and pulled out.');
  }, 30000);
});

/** Everyday words (AC-S13-02): no piece numbers, kN or %, no engineering words and never the avalanche. */
function everyday(lines: string[]) {
  for (const line of lines) expect(line).not.toMatch(/\b[A-Z]{1,2}\d+\b|kN|%|member|capacity|tension|compression|buckling|avalanche/i);
}
/** Calls a disaster and plays it until it ends; something must have broken. */
function broken(at: Room, strength: EventStrength, kind: 'snow' | 'monster' = 'snow') {
  call(at, kind as never, strength);
  play(at, 4000);
  expect(at.room.run.firstBreak, 'fixture: something broke').not.toBeNull();
  return at;
}

describe("AC-S10-05: Why did it break?, in S13's order", () => {
  it('AC-S10-05: the starter at Severe: what happened, why, and the figures', () => {
    const at = broken(destroyRoom({ site: 'starter' }), 'severe');
    const words = whyWords(at.room);
    expect(words.lines).toEqual([ROAD, why(true)]);
    expect(words.figures).toMatch(/^[^.]+\. \d+ of \d+ pieces broke\. .*came loose\.$/);
    expect(todaysCard(at).what).toContain('during the snowstorm');
    everyday(words.lines);
  }, 30000);

  // Probed 2026-12-29: with these the starter breaks before 1 s, with or without snow.
  for (const vehicle of ['monster-truck', 'train'] as const) {
    it(`AC-S10-05: broken less than 1 s after the first call (${vehicle}): "${EARLY}"`, () => {
      const at = broken(destroyRoom({ site: 'starter', vehicle }), 'severe');
      expect(at.room.run.firstBreak!.frame, 'fixture: broke early').toBeLessThan(60);
      expect(at.room.run.firstBreak!.frame).toBeGreaterThan(1);
      const words = whyWords(at.room);
      expect(words.lines).toEqual([at.room.run.firstBreak!.name, EARLY]);
      expect(todaysCard(at).what).toContain('during the snowstorm');
      everyday(words.lines);
    }, 30000);
  }

  it('AC-S10-05: broken on the first frame: the early line, then that it broke at once', () => {
    const at = broken(destroyRoom({ site: 'stone', fixture: 'instant' }), 'severe');
    expect(at.room.run.firstBreak!.frame, 'fixture: broke at once').toBe(1);
    expect(whyWords(at.room).lines).toEqual([at.room.run.firstBreak!.name, EARLY, DESTROY_WORDS.instantCalled]);
  }, 30000);

  it('AC-S10-05: once the bridge is put back, earlier calls no longer count for the early line', () => {
    const at = broken(destroyRoom({ site: 'starter', vehicle: 'monster-truck' }), 'severe');
    at.room.putBack();
    expect(whyWords(broken(at, 'severe').room).lines[1]).toBe(EARLY);
  }, 30000);

  it('AC-S10-05: a monster run on a snowy bridge keeps the monster words', () => {
    const at = destroyRoom({ site: 'starter' });
    call(at, 'snow' as never, 'strong');
    play(at, 4000);
    expect(at.room.run.firstBreak, 'fixture: the snow broke nothing').toBeNull();
    expect(snowNow(at.room.run)?.pile, 'fixture check: the bridge is snowy').toBeCloseTo(0.2, 9);
    const words = whyWords(broken(at, 'severe', 'monster').room);
    expect(words.lines[1]).toBe(todaysCard(at).why);
    expect(words.lines[1]).toContain('The monster thumped the road');
    expect(todaysCard(at).what).toContain("during the monster's visit");
    expect(words.lines.join(' ')).not.toMatch(/snow/i);
  }, 30000);
});
