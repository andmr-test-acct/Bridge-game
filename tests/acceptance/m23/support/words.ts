// M23's words, from the one fixture (tests/fixtures/m23/words.json): change a sentence there, and in src/learning/intros.ts (or the level's
// description). The fixture says "tap"; `say` gives what a mouse or a finger should read. Reads files only: Vitest and Playwright share it.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../../support/repo';

export interface CardWords {
  title: string;
  /** The material it unlocks, or null. */
  unlock: string | null;
  text: string;
}
interface Fixture {
  cards: Record<string, CardWords>;
  descriptions: Record<string, string>;
  words: { unlocked: string; tryIt: string; gotIt: string; again: string; discovery: string; pierBought: string; pierPrice: string; pierSell: string } & Record<'soft' | 'rock' | 'pier', { title: string; text: string }>;
  slice2: {
    card: Record<string, CardWords>;
    /** Each part's title, then its text. */
    demo: [string, string][];
    demoButtons: { skip: string; back: string; again: string; done: string; next: string };
    offer: { title: string; text: string; close: string };
    help: { button: string; build: string; materials: string; buttons: string; demos: string; play: string; close: string; later: string };
    /** Under "How to build" and "Materials": the level that brings each in, its title and its line. */
    build: [string, string, string][];
    materials: [string, string, string][];
    /** Each demo's kind, title and line. */
    demos: ['first' | 'faster', string, string][];
    /** "Your first bridge" (AC-M23-37): each step's title and text, then the texts by touch. */
    first: [string, string][];
    firstByTouch: string[];
    /** Heading, then each button's name and what it does. */
    buttons: Record<string, Record<string, string>>;
  };
  /** The play-test fixes (AC-M23-20 to 31). */
  fixes: {
    demoTitle: string;
    demoByTouch: string[];
    badge: { title: string; text: string; first: string; next: string; great: string };
    earned: Record<'steel' | 'cable', { title: string; text: string }>;
    /** {n} is the money. */
    gap: string;
  };
}
const fixture = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m23/words.json'), 'utf8')) as Fixture;

export const CARDS = fixture.cards;
export const DESCRIPTIONS = fixture.descriptions;
export const WORDS = fixture.words;
export const CARD_LEVELS = Object.keys(CARDS);
/** Slice 2's words, with Level 2's card. */
export const SLICE_2 = fixture.slice2;
export const FIXES = fixture.fixes;

/** "Tap" by touch, "click" by mouse. */
export const say = (text: string, touch: boolean): string => (touch ? text : text.replace(/\btap\b/g, 'click').replace(/\bTap\b/g, 'Click'));
/** A support's card: its title, then its words. */
export const supportText = (kind: 'soft' | 'rock' | 'pier', touch: boolean, kN = 0): string => `${WORDS[kind].title} ${say(WORDS[kind].text, touch).replace('{n}', String(kN))}`;
