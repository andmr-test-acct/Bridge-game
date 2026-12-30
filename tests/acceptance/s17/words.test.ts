// S17 PR A (AC-S17-04): the words say it was the tornado. The wording is "check in play-test"; these assert the criteria's
// sentences. Contract: fixtures.ts, plus destroy-words.ts and the diagnosis files. A DisasterRun whose road is cut before the
// first break gives the "off its bank" line through DestroyRoom.whyWords().
// Revised 2026-12-30 (S19, the user agreed): whyWords().figures is the disasters and the tally; diagnose() still builds the sentence.
import { describe, expect, it } from 'vitest';
import type { EventCause, EventStrength } from '../../../src/core/event-plan';
import { diagnose } from '../../../src/learning/diagnosis';
import { DESTROY_WORDS } from '../../../src/learning/destroy-words';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { diagnosisFixture, DIAGNOSIS_FIXTURES, playOut } from '../../support/diagnosis';
import { SITE, starter as siteStarter } from '../s03/support';
import { broken, destroyRoom, play, runOf, todaysCard, twist, whyWords, type Room } from './room';

const wind = (strength: EventStrength, acting: boolean, before = false) =>
  ({ kind: 'tornado', strength, acting, ...(before ? { before: true } : {}) }) as unknown as EventCause;
const WHEN = { during: 'during the tornado', after: 'after the tornado had passed', before: 'before the tornado came' };
const REST = "A bridge that is fine for ordinary traffic can still break when the wind lifts it this hard.";
const why = (carrying: boolean) => `The tornado lifted the road${carrying ? ' while the bridge was carrying the car' : ''}. ${REST}`;
const bank = (carrying: boolean) => `The tornado lifted the road off its bank${carrying ? ' while the bridge was carrying the car' : ''}. ${REST}`;
const EARLY = 'It broke before the tornado reached the bridge.';

const CLAUSES = [
  { name: 'the car on the road', loadCase: 'vehicle' as const, tail: "when the car's front wheels were 40% across.", carrying: true },
  { name: 'no vehicle on the bridge', loadCase: 'self-weight' as const, tail: 'with no vehicle on the bridge.', carrying: false },
];

describe('AC-S17-04: the sentence and the explanation', () => {
  for (const strength of ['strong', 'severe', 'extreme'] as const) {
    for (const moment of ['during', 'after', 'before'] as const) {
      for (const clause of CLAUSES) {
        it(`AC-S17-04: ${strength}, ${WHEN[moment]}, ${clause.name}`, () => {
          const event = wind(strength, moment === 'during', moment === 'before');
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
        });
      }
    }
  }

  for (const strength of ['severe', 'extreme'] as const) {
    for (const name of DIAGNOSIS_FIXTURES) {
      it(`AC-S17-04: ${name} under a ${strength} tornado keeps the event rules, with no advice or estimate`, () => {
        const { level, design } = diagnosisFixture(name);
        const { result, vehicles } = playOut(level, design);
        const event = wind(strength, true);
        const d = diagnose({ level, design, vehicles, result: { ...result, event, failure: result.failure && { ...result.failure, event } } });
        const words = [d.card.title, d.card.what, d.card.why, d.card.physics].join(' ');
        expect(words).not.toMatch(/own weight|force analysis|estimate|earthquake|monster|snow|\b(try|add|use|make|replace|change|brace|join|taller|deeper|lighter|shorter|stronger|thicker)\b/i);
        expect(d.card.why.startsWith('The tornado lifted the road')).toBe(true);
        if (d.seeIt.kind === 'analysis') expect(d.seeIt).toHaveProperty('disaster', true);
      });
    }
  }
});

/** Everyday words (AC-S13-02): no piece numbers, kN or %, and no engineering words. */
function everyday(lines: string[]) {
  for (const line of lines) expect(line).not.toMatch(/\b[A-Z]{1,2}\d+\b|kN|%|member|capacity|tension|compression|buckling/i);
}

describe("AC-S17-04: Why did it break?, in S13's order", () => {
  it('AC-S17-04: the road cut before the first break: "lifted the road off its bank"', () => {
    const at = destroyRoom({ site: 'starter' });
    at.room.setTraffic(false);
    broken(at, 'severe');
    const run = runOf(at);
    expect(run.cutAt, 'fixture check: the road is cut').not.toBeNull();
    expect(run.cutAt!, 'fixture check: before anything breaks').toBeLessThan(run.firstBreak!.frame);
    const words = whyWords(at.room);
    expect(words.lines).toEqual([run.firstBreak!.name, bank(false)]);
    expect(words.figures).toMatch(/^[^.]+\. \d+ of \d+ pieces broke\. .*came loose\.$/);
    everyday(words.lines);
  }, 30000);

  it('AC-S17-04: a taken car is not on the bridge: no "carrying the car", and no word of where its wheels were', () => {
    const at = broken(destroyRoom({ site: 'starter' }), 'severe');
    const run = runOf(at);
    expect(run.taken, 'fixture check: the car was taken').toHaveLength(1);
    expect(run.firstBreak!.frame, 'fixture check: after it was picked up').toBeGreaterThan(run.taken[0].frame);
    const words = whyWords(at.room);
    expect(words.lines[1]).toBe(run.cutAt !== null && run.cutAt < run.firstBreak!.frame ? bank(false) : why(false));
    expect(todaysCard(at).what).toContain('with no vehicle on the bridge.');
    expect(todaysCard(at).what).not.toMatch(/wheels/);
    everyday(words.lines);
  }, 30000);

  // Probed 2026-12-29: with these the starter breaks at 0.82 s and 0.93 s, with no wind at all.
  for (const vehicle of ['monster-truck', 'train'] as const) {
    it(`AC-S17-04: broken less than 1.5 s after the call (${vehicle}): "${EARLY}"`, () => {
      const at = broken(destroyRoom({ site: 'starter', vehicle }), 'severe');
      expect(at.room.run.firstBreak!.frame, 'fixture: broke early').toBeLessThan(90);
      expect(at.room.run.firstBreak!.frame).toBeGreaterThan(1);
      expect(at.room.run.atBreak.unlanded).toBe('tornado');
      const words = whyWords(at.room);
      expect(words.lines).toEqual([at.room.run.firstBreak!.name, EARLY]);
      expect(todaysCard(at).what).toContain('during the tornado');
      everyday(words.lines);
    }, 30000);
  }

  // The heavy truck breaks the starter at 1.82 s (probed). A Strong quake first, and the tornado 1 s later, leaves it 0.82 s.
  it('AC-S17-04: the early line also holds when another disaster came before', () => {
    const at = destroyRoom({ site: 'starter', vehicle: 'heavy-truck' });
    at.room.run.choose('quake');
    at.room.shake('strong');
    play(at, 60);
    expect(at.room.run.firstBreak, 'fixture: nothing has broken after 1 s').toBeNull();
    broken(at, 'strong');
    expect(at.room.run.firstBreak!.frame - 60, 'fixture: within 1.5 s of the tornado call').toBeLessThan(90);
    expect(whyWords(at.room).lines[1]).toBe(EARLY);
  }, 30000);

  it('AC-S17-04: broken on the first frame: the early line, then that it broke at once', () => {
    const at = broken(destroyRoom({ site: 'stone', fixture: 'instant' }), 'severe');
    expect(at.room.run.firstBreak!.frame, 'fixture: broke at once').toBe(1);
    expect(whyWords(at.room).lines).toEqual([at.room.run.firstBreak!.name, EARLY, DESTROY_WORDS.instantCalled]);
  }, 30000);

  it('AC-S17-04: a monster run after a tornado keeps the monster words', () => {
    const at: Room = destroyRoom({ site: 'starter' });
    twist(at, 'strong');
    play(at, 4000);
    expect(at.room.run.firstBreak, 'fixture: nothing broke').toBeNull();
    at.room.run.choose('monster');
    at.room.shake('severe');
    play(at, 4000);
    const words = whyWords(at.room);
    expect(words.lines[1]).toBe(todaysCard(at).why);
    expect(words.lines[1]).toContain('The monster thumped the road');
    expect(words.lines.join(' ')).not.toMatch(/tornado/i);
  }, 30000);
});
