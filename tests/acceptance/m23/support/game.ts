// M23's logic-test helpers: a real game on a save and a storage, a bridge placed by hand, and a run to its result. No app logic is copied.
//
// CONTRACT for the build (slice 1; docs/acceptance/M23-learn-as-you-play.md, "Conventions", plus these):
//   src/learning/intros.ts (no DOM)
//     interface Intro { level; introduces: string[]; early?: string[]; title; text; picture; rings?: string[]; unlock?: MaterialId }
//       introduces  'material:steel', 'ground:soil', 'support:lower', 'support:high', 'pier', 'vehicle:heavy-truck' and so on
//       early       the earlier levels that have it already and don't need it
//       rings       the IDs of the supports or pier places it's about;  unlock  the material it unlocks: "Try it" picks it
//     INTROS, and WAITING (what's used and has no introduction yet, in the same words)
//     introOf(levelId, intros = INTROS): Intro | null
//     unlockAfter(levelId, order, intros = INTROS): Intro | null     what passing a level unlocks; `order` is its collection's level IDs
//     WORDS       as "words" in tests/fixtures/m23/words.json, with "tap";  forPointer(text, pointerType)  "click" by mouse
//   src/game.ts   Game gains
//     introHere: Intro | null    the level has a card, so "What's new here?" is offered (a level of the game, not the sandbox)
//     introShown: Intro | null   the card that's up now
//     closeIntro()               the card's own button: closes it, saves that, and "Try it" picks the material in Build
//     askIntro()                 "What's new here?"
//     unlock: Intro | null       what this result unlocked. Known with the result; the half second is the page's
//     discovery: Vec2 | null     where the burst is, for the 4 seconds that the message shows
//     supportCard: { id, title, text } | null     the support or bought pier that Select has selected
//   localStorage 'bridge-game.seen'   words separated by commas: the level ID of each card you've closed, and 'discovery'
//   levelNoteText(level, pointerType = 'mouse')   "click it with Erase" by mouse, "tap it with Erase" by touch
//   The builder's pointer type carries over to the next level, so a level opened with a finger says "tap" from the start.
import { expect } from 'vitest';
import { Game } from '../../../../src/game';
import { ALL_LEVELS } from '../../../../src/levels/packs';
import type { Vec2 } from '../../../../src/core/geometry';
import { PROGRESS_KEY, Progress } from '../../../../src/storage/progress';
import { savedRecord, type DesignJson, type Raw } from '../../m17/support/engineer';

export const SEEN_KEY = 'bridge-game.seen';
export const IDS: readonly string[] = ALL_LEVELS.map((l) => l.id);

export interface IntroInfo {
  level: string;
  introduces: readonly string[];
  early?: readonly string[];
  title: string;
  text: string;
  picture: string;
  rings?: readonly string[];
  unlock?: string;
}
/** What M23 adds to the game (above). */
export interface Introducing {
  readonly introHere: IntroInfo | null;
  readonly introShown: IntroInfo | null;
  closeIntro(): void;
  askIntro(): void;
  readonly unlock: IntroInfo | null;
  readonly discovery: Vec2 | null;
  readonly supportCard: { id: string; title: string; text: string } | null;
  readonly introRings: readonly string[];
  readonly badgeCard: { title: string; text: string; button: string } | null;
  closeBadge(): void;
}
export type NewGame = Game & Introducing;

/** One star on every level before this one in play order, and none on it or after it. */
export const upTo = (id: string): Record<string, Raw> => Object.fromEntries(IDS.slice(0, IDS.indexOf(id)).map((x) => [x, savedRecord(1, null)]));
export const saveText = (levels: Readonly<Record<string, Raw>>): string => JSON.stringify({ version: 1, levels });

export interface Setup {
  levels?: Readonly<Record<string, Raw>>;
  /** Text already in storage, by key. */
  stored?: Readonly<Record<string, string>>;
  /** Every write throws, as when storage is full. */
  refuses?: boolean;
}
export function gameOn({ levels = {}, stored = {}, refuses = false }: Setup = {}) {
  const data = new Map<string, string>([[PROGRESS_KEY, saveText(levels)], ...Object.entries(stored)]);
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (refuses) throw new Error('QuotaExceededError');
      data.set(k, v);
    },
    removeItem: (k: string) => void data.delete(k),
    get length() {
      return data.size;
    },
    key: (i: number) => [...data.keys()][i] ?? null,
  };
  const load = () => {
    const progress = new Progress(storage, IDS);
    return { progress, game: new Game(undefined, progress, storage) as NewGame };
  };
  const seen = () => (data.get(SEEN_KEY) ?? '').split(',').filter(Boolean);
  return { ...load(), data, storage, seen, /** The page loaded again on the same storage. */ reload: load };
}
export function open(game: Game, id: string): void {
  game.openLevel(IDS.indexOf(id));
  expect([game.screen, game.level.id], 'fixture check: the level is open').toEqual(['build', id]);
}
/** A game with this level open, and one star on each level before it. */
export function openOn(id: string, setup: Setup = {}) {
  const g = gameOn({ ...setup, levels: { ...upTo(id), ...setup.levels } });
  open(g.game, id);
  return g;
}

/** Place a piece as a player does: press its start, press its end, then Esc. */
export function piece(game: Game, from: Vec2, to: Vec2, material = 'wood'): void {
  const before = game.editor.design.members.length;
  const at = (world: Vec2) => ({ world, pxToWorld: 0.02, pointerType: game.builder.pointerType, onTags: true });
  if (game.builder.tool !== 'build') game.builder.setTool('build');
  game.builder.setMaterial(material as never);
  for (const p of [from, to]) {
    game.builder.pointerDown(at(p));
    game.builder.pointerUp(at(p));
  }
  if (game.builder.placing) game.builder.cancel();
  expect(game.editor.design.members.length, 'fixture check: a piece was placed').toBeGreaterThan(before);
}
/** Press a point with the tool that's on. */
export function pressAt(game: Game, world: Vec2): void {
  const at = { world, pxToWorld: 0.02, pointerType: game.builder.pointerType, onTags: true };
  game.builder.pointerDown(at);
  game.builder.pointerUp(at);
}

/** Test a bridge to its result, from Build or from the last result. */
export function run(game: Game, design: DesignJson): NonNullable<Game['result']> {
  if (game.result) game.leaveResult('back');
  game.editor.restore(structuredClone(design) as never);
  game.startTest();
  for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result!;
}

// ---- The play-test fixes ----
//
// CONTRACT for the build (AC-M23-20 to 31):
//   src/learning/demo.ts     PART: the seconds one part takes. demoAt() as before; the page keeps to one part at a time
//   src/learning/intros.ts   WORDS gains demoTitle, back and badge; demoFor(text, pointerType): the demo's words by touch;
//     earnedWords(intro): { title, text }   the unlock's card. A material with nothing said about it still has a sentence
//   src/game.ts              Game gains
//     badgeCard: { title, text, button } | null   the card for the badge this result earned. Known with the result; the half second is the page's
//     closeBadge()             its button: the unlock, or the guide's last card, comes next
//     introRings: string[]     what the card rings now
//   src/scoring/banner.ts    failureLine(result, vehicles, vehicleName, { members, at: Map of each end's place, road: the level's road height })
//   src/render/celebration.ts (no DOM)   RAIN_SECONDS, and rain('badge' | material, seconds, width, height): { shape, colour, x, y, turn }[]
//     shape: 'paper', 'beam' and 'bolt' (steel), 'loop' (cable), 'hat' and 'ribbon' (the badge)

// ---- Slice 2 ----
//
// CONTRACT for the build (slice 2):
//   src/learning/demo.ts (no DOM)   DEMO_SECONDS, and demoAt(seconds): DemoFrame = { part: 0 | 1 | 2; design; mirror; finger: Vec2 | null; done }
//     what the demo shows at a moment: a bridge on First crossing, made each time by an Editor of its own; `finger` is where it presses, in metres
//   src/learning/intros.ts          WORDS gains, plain text with no markup:
//     demo: { title, text, control }[]  (control is the test ID of the button it's about), skip, playAgain, startBuilding, next,
//     offer: { title, text, close }, help: { button, build, materials, buttons, demos, play, close, later },
//     firstTitle, first: { title, text, control }[]  (Revised 2026-12-25, Help; the user agreed)
//     BUTTONS: { title; rows: [name, text][] }[]     BUILD_TIPS and MATERIAL_TIPS: { level; title; text; picture? }[]  (level: the one that brings it in),
//     DEMOS: { kind; title; text; picture }[]
//   src/learning/demo.ts            also firstAt(seconds): DemoFrame, "Your first bridge"
//   src/game.ts   Game gains
//     demoShown, demoKind ('first' | 'faster'), playDemo(kind) (from Help), closeDemo() (Skip, Start building, Esc)
//     helpOpen, setHelp(open)
//     offerShown, closeOffer() ("Not now")
//     tick(seconds): time the game has been in sight, from the app's frame loop;  touch(): a press or a key, anywhere on the page
//   localStorage 'bridge-game.seen' gains 'demo', 'hint-offer:<level ID>' (offered there). 'hint-offer' on its own means never again (the tests' start
//     helper writes it). A hint you've used is already in the progress, so the game needn't write it; a custom level's hint saves nothing (AC-M8-02)
export interface Finding {
  readonly demoShown: boolean;
  readonly demoKind: 'first' | 'faster';
  playDemo(kind: 'first' | 'faster'): void;
  closeDemo(): void;
  readonly helpOpen: boolean;
  setHelp(open: boolean): void;
  readonly offerShown: boolean;
  closeOffer(): void;
  tick(seconds: number): void;
  touch(): void;
}
export type Slice2Game = NewGame & Finding;
