// AC-S13-02 and 03: the words of Why did it break?, with no browser. Contract (docs/acceptance/S13-plain-words.md, Conventions):
//   src/ui/sandbox/destroy-room.ts   DestroyRoom.whyWords(): { lines: string[]; figures: string }, DOM-free, called only when
//                                    run.firstBreak is set. `lines` are the card's paragraphs in order (what happened, why, and
//                                    the first-frame line when it applies); `figures` is diagnose()'s card.what.
// Every bridge and frame number here was probed on 2026-12-28 by running DisasterRun over these designs (`npm run probe`
// can't run disasters).
// Revised 2026-12-30 (S19, the user agreed): whyWords().figures is the disasters and the tally; diagnose() still builds the sentence.
import { describe, expect, it } from 'vitest';
import { LANDINGS, METEOR_LANDS } from '../../../src/physics/events/rock';
import { THUMP_TIMES } from '../../../src/physics/events/monster';
import { DESTROY_WORDS } from '../../../src/learning/destroy-words';
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { call, destroyRoom, play, todaysCard, whyWords, type BridgeSpec, type Room } from './room';

const ROAD = 'The road was stretched too far and snapped.';
const UPRIGHT = 'One of the upright pieces was squeezed too hard and gave way.';
const SOFT = 'A soft ground support carried too much and pulled out.';
const STONE = 'A stone was stretched too far and snapped.';
const BEFORE = {
  monster: 'It broke before the monster thumped it.',
  rock: 'It broke before the first rock landed.',
  meteor: 'It broke before the meteor landed.',
};
const AT_ONCE = "It broke at once, so there's no disaster moment to show. See it shows the estimate.";
const THUMP = Math.round(THUMP_TIMES[0] * 60);
const ROCK_LANDS = Math.round(LANDINGS[0] * 60);
const METEOR = Math.round(METEOR_LANDS * 60);

/** No piece, support or joint number, no kN or %, and none of the engineering words. */
function everyday(lines: string[]) {
  expect(lines.length).toBeGreaterThan(0);
  for (const line of lines) {
    expect(line.length).toBeGreaterThan(0);
    expect(line).not.toMatch(/\b[A-Z]{1,2}\d+\b/);
    expect(line).not.toMatch(/kN|%|member|capacity|tension|compression|buckling/i);
  }
}

function broken(spec: BridgeSpec, kind: EventKind, strength: EventStrength): Room {
  const at = destroyRoom(spec);
  call(at, kind, strength);
  play(at);
  expect(at.room.run.firstBreak, 'fixture: something broke').not.toBeNull();
  return at;
}

const STARTER: BridgeSpec = { site: 'starter' };
const SUPPORT: BridgeSpec = { site: 'soft', fixture: 'support' };
const DAMAGED: BridgeSpec = { site: 'stone', fixture: 'damaged' };
const INSTANT: BridgeSpec = { site: 'stone', fixture: 'instant' };

const CASES: [string, BridgeSpec, EventKind, EventStrength, string][] = [
  ['the starter in a Severe earthquake', STARTER, 'quake', 'severe', ROAD],
  ['the starter and a Severe monster', STARTER, 'monster', 'severe', ROAD],
  ['the starter in a Severe rock fall', STARTER, 'rock', 'severe', ROAD],
  ['the starter and the meteor', STARTER, 'rock', 'extreme', UPRIGHT],
  ['the soft-ground bridge in an Extreme earthquake', SUPPORT, 'quake', 'extreme', SOFT],
  ['the stone arch in an Extreme earthquake', DAMAGED, 'quake', 'extreme', STONE],
];

describe('everyday words', () => {
  for (const [name, spec, kind, strength, first] of CASES) {
    it(`AC-S13-02: ${name} says what happened, then today's why, then the figures`, () => {
      const at = broken(spec, kind, strength);
      const today = todaysCard(at);
      expect(at.room.run.firstBreak!.name, 'fixture: the probed break').toBe(first);
      expect(today.what, 'fixture: today\'s sentence has the engineering figures').toMatch(/kN|%/);
      const words = whyWords(at.room);
      expect(words.lines).toEqual([first, today.why]);
      // Revised 2026-12-30 (S19, the user agreed): the figures are the disasters and the tally; diagnose() still builds the sentence.
      expect(words.figures).toMatch(/^[^.]+\. \d+ of \d+ pieces broke\. .*came loose\.$/);
      everyday(words.lines);
    });
  }

  it('AC-S13-02: the same call gives the same words every time', () => {
    const one = whyWords(broken(STARTER, 'quake', 'severe').room);
    expect(whyWords(broken(STARTER, 'quake', 'severe').room)).toEqual(one);
  });

  for (const [first, second] of [['quake', 'monster'], ['monster', 'quake']] as const) {
    it(`AC-S13-02: damaged by a ${first} and finished by a ${second}, the card still explains the first break`, () => {
      const at = destroyRoom(DAMAGED);
      call(at, first, 'strong');
      play(at);
      expect(at.room.run.ending, 'fixture: damaged, still standing').toBe('damaged');
      const broke = at.room.run.firstBreak!;
      const before = whyWords(at.room);
      expect(before.lines).toEqual([STONE, todaysCard(at).why]);
      expect(before.lines[1]).toContain(first === 'quake' ? 'The earthquake shook' : 'The monster thumped');
      call(at, second, 'extreme');
      play(at);
      expect(at.room.run.ending, 'fixture: the second finished it').toBe('fell');
      expect(at.room.run.firstBreak).toBe(broke);
      // Revised 2026-12-30 (S19, the user agreed): a line now says which disaster broke it.
      const named = { quake: 'earthquake', monster: 'monster' };
      const which = `That was in the strong ${named[first]}, before the extreme ${named[second]}.`;
      expect(whyWords(at.room).lines).toEqual([before.lines[0], which, before.lines[1]]);
    });
  }
});

describe('a disaster that has not landed', () => {
  const EARLY: [BridgeSpec['vehicle'], EventKind, EventStrength, string][] = [
    ['monster-truck', 'monster', 'extreme', BEFORE.monster],
    ['monster-truck', 'monster', 'strong', BEFORE.monster],
    ['train', 'monster', 'extreme', BEFORE.monster],
    ['monster-truck', 'rock', 'severe', BEFORE.rock],
    ['train', 'rock', 'strong', BEFORE.rock],
    ['monster-truck', 'rock', 'extreme', BEFORE.meteor],
    ['train', 'rock', 'extreme', BEFORE.meteor],
  ];
  for (const [vehicle, kind, strength, line] of EARLY) {
    it(`AC-S13-03: ${vehicle}, ${strength} ${kind}: "${line}"`, () => {
      const at = broken({ site: 'starter', vehicle }, kind, strength);
      const arrives = kind === 'monster' ? THUMP : strength === 'extreme' ? METEOR : ROCK_LANDS;
      expect(at.room.run.firstBreak!.frame, 'fixture: broke before anything arrived').toBeLessThan(arrives);
      const today = todaysCard(at);
      const words = whyWords(at.room);
      expect(words.lines).toEqual([ROAD, line]);
      // Revised 2026-12-30 (S19, the user agreed): as above.
      expect(words.figures).toMatch(/^[^.]+\. \d+ of \d+ pieces broke\. .*came loose\.$/);
      expect(today.what).toContain(kind === 'monster' ? "during the monster's visit" : strength === 'extreme' ? 'during the meteor strike' : 'during the rock fall');
      everyday(words.lines);
    });
  }

  const LANDED: [string, BridgeSpec, EventKind, EventStrength, number][] = [
    ['the car and the Extreme monster, after the first thump', STARTER, 'monster', 'extreme', THUMP],
    ['the car and the meteor, after it hit', STARTER, 'rock', 'extreme', METEOR],
    // A rock touches the road on frame 79; the road gives way on frame 80.
    ['the heavy truck in a Severe rock fall, just after the first rock', { site: 'starter', vehicle: 'heavy-truck' }, 'rock', 'severe', ROCK_LANDS],
    // The meteor touches on the very frame the stone breaks.
    ['the stone arch and the meteor, as it hits', DAMAGED, 'rock', 'extreme', METEOR - 1],
  ];
  for (const [name, spec, kind, strength, arrives] of LANDED) {
    it(`AC-S13-03: ${name}: today's explanation stays`, () => {
      const at = broken(spec, kind, strength);
      expect(at.room.run.firstBreak!.frame, 'fixture: broke once it had arrived').toBeGreaterThan(arrives);
      expect(whyWords(at.room).lines[1]).toBe(todaysCard(at).why);
    });
  }

  // Heavy river less one piece, with the heavy truck: it breaks under the truck alone at about frame 376, after the rocks or the
  // monster have gone (frame 330). A second call on frame 335 is then about 40 frames old when it breaks.
  const SLOW: BridgeSpec = { site: 'heavy', vehicle: 'heavy-truck', without: 'M29' };
  function twice(first: EventKind, second: EventKind): Room {
    const at = destroyRoom(SLOW);
    call(at, first, 'strong');
    play(at, 335);
    expect(at.room.run.firstBreak, 'fixture: whole at the second call').toBeNull();
    call(at, second, 'strong');
    play(at);
    const after = at.room.run.firstBreak!.frame - 335;
    expect(after, 'fixture: broke before the second call could land').toBeGreaterThan(0);
    expect(after).toBeLessThan(ROCK_LANDS);
    return at;
  }
  for (const [first, second] of [['rock', 'rock'], ['monster', 'monster'], ['rock', 'monster'], ['monster', 'rock']] as const) {
    it(`AC-S13-03: an earlier ${first} call since the bridge was whole keeps today's explanation for a ${second}`, () => {
      const at = twice(first, second);
      expect(whyWords(at.room).lines).toEqual([at.room.run.firstBreak!.name, todaysCard(at).why]);
    });
  }
  for (const [second, line] of [['rock', BEFORE.rock], ['monster', BEFORE.monster]] as const) {
    it(`AC-S13-03: an earlier earthquake doesn't count against a ${second}`, () => {
      const at = twice('quake', second);
      expect(whyWords(at.room).lines).toEqual([at.room.run.firstBreak!.name, line]);
    });
  }

  it('AC-S13-03: once the bridge is put back, earlier calls no longer count', () => {
    const at = broken({ site: 'starter', vehicle: 'monster-truck' }, 'monster', 'strong');
    at.room.putBack();
    call(at, 'rock', 'strong');
    play(at);
    expect(whyWords(at.room).lines).toEqual([ROAD, BEFORE.rock]);
  });

  for (const [kind, strength, line] of [
    ['monster', 'severe', BEFORE.monster], ['rock', 'severe', BEFORE.rock], ['rock', 'extreme', BEFORE.meteor],
  ] as const) {
    it(`AC-S13-03: broken on the first frame, ${strength} ${kind}: its own line about there being no moment`, () => {
      const at = broken(INSTANT, kind, strength);
      expect(at.room.run.firstBreak!.frame, 'fixture: broke at once').toBe(1);
      const words = whyWords(at.room);
      expect(words.lines).toEqual([at.room.run.firstBreak!.name, line, AT_ONCE]);
      expect(words.figures).toMatch(/^[^.]+\. \d+ of \d+ pieces broke\. .*came loose\.$/);
      everyday(words.lines);
    });
  }

  it('AC-S13-03: the earthquake keeps today\'s explanation and today\'s first-frame line', () => {
    const at = broken(INSTANT, 'quake', 'severe');
    expect(at.room.run.firstBreak!.frame, 'fixture: broke at once').toBe(1);
    expect(DESTROY_WORDS.instant).toContain('as the shaking began');
    const words = whyWords(at.room);
    expect(words.lines).toEqual([at.room.run.firstBreak!.name, todaysCard(at).why, DESTROY_WORDS.instant]);
    everyday(words.lines);
  });
});
