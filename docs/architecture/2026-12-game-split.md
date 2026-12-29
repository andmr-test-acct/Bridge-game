# Splitting `src/game.ts` (B-086)

**Status:** decided 2026-12-29 (the user): no split now, and no line limit. New features go in their own file in `src/game/` (CLAUDE.md). Split an existing part only when its code changes heavily anyway. Written against `main` at `06c8faa1` (547,498 bytes; `game.ts` 1,530 lines).

## The question

How do we make `Game` smaller without changing the game or any test, and how do we stop it growing back?

## Answer

1. Move **five** small parts, not three, each into its own class in `src/game/`. `Game` owns one of each and keeps its public names. `ToolState` (`src/learning/tool-state.ts`) already works this way.
2. Do it as **one pull request with three commits**: cards and compare; news and the guide; Help me fix it. `game.ts` goes from 1,530 to **1,127 lines**, for **4,535 bytes**.
3. After S15, and before the new opening screen (B-078), move a sixth part: **places and saving**. That is the part the coming work changes. It takes `game.ts` to about 1,036 lines.
4. Add a lint limit on the length of `game.ts`.

**What this doesn't do.** S14 and S15 change places and saving, which the first three commits don't touch, so the split won't make them easier. The gain is for later work on cards, messages and help.

## How it was measured

A throwaway script moved the members in a copy of the repo and rewrote every reference. Each stage was type-checked and built with `vite build --mode single`. The type checker found no new errors at any stage, so no test file needs an edit.

| Check in the copy | Moved | Result |
|---|---|---|
| Unit and integration | all six help parts, hints included | 913 passed, 38 s |
| The 63 acceptance logic files that create a `Game` | the same | 919 passed, 3 min 10 s |
| Unit and integration | the recommended five | 913 passed, 37 s |
| Eight browser files: M9 why and compare-materials, M18 card and bridge-book, M19 guide-path, M23 fix-strip, s1-card and s2-demo | the recommended five | 68 passed, 3.5 min |
| `eslint src` | the recommended five | clean |

Not run: the full browser suite, WebKit, and any test of the places step (it was only type-checked and built).

## How tangled each part is

"Lines" counts members of the class. "Private" is how many of its members are private today. No test, and not the test hook, reaches a private member: they use public names only.

| Part | Lines | Private | Reads | Writes outside itself | Who writes into it |
|---|---|---|---|---|---|
| Cards and book | 78 | 2 | `result`, `level`, `place`, `progress` | nothing | `resetTest`, `leaveResult` and `navigate` close it; `finishTest` starts the timer |
| Compare and Why this works | 71 | 6 | `level`, `editor`, `analysis`, `guide`, `hintsAvailable` | nothing directly; it opens and closes Force Analysis | `resetVisit`, `startTest`, `loadSolution`; `emit` calls `settle` |
| The guide on First crossing | 57 | 1 | `builder`, `editor`, `analysis`, `result`, `fixStep` | nothing directly; it sets `progress.guideDone` | `finishTest`, `resetTest`, `resetVisit`, `wire` |
| News: intros, demos, offers, badge, support cards, Help | about 230 | about 14 | almost everything, through the `news` getter | nothing directly; it opens a card and sets the tool | **the most:** `startTest`, `finishTest`, `resetVisit`, `wire`, the hint button and Fix |
| Help me fix it, with focus | about 185 | 6 | `test`, `result`, `resultScene`, `analysis`, `builder`, `losses` | `replay`, `lastSelection`, `offered`, `hintsCollapsed`, `hintAsked` | `startTest`, `resetTest`, `resetVisit`, `wire`, the constructor |
| Hints and the full guide | 140 | 4 | `place`, `level`, `progress`, `editor` | `offered`, `whyOpen` | `loadLevel`, `startTest`, `resetVisit`, Fix |

## Is a different cut better? Three changes to the first proposal

1. **Compare doesn't belong with Help me fix it.** Neither uses the other. Compare depends on hints: it only opens while the full guide is on. It gets its own file.
2. **The guide is separate from the news.** The news asks whether the guide is up; the guide never asks about the news.
3. **The tip in Build after a fall belongs with Fix**, which writes it, not with the news, which only decides when it shows. `canPickPiece`, `pickPiece`, `fixNote` and `closeFixNote` go with it.

The proposal said about 500 lines move out. More than that do, but the class only shrinks by 403: **67 public names need a three-line forward each**, about 200 lines.

## Options

| | A. Owned classes with forwards | B. Owned classes, callers changed | C. A chain of base classes |
|---|---|---|---|
| What changes | `game.ts`, five new files | Also about 25 `src` files and dozens of test files | `game.ts`, a file for each layer |
| `game.ts` after | 1,127 lines (measured) | about 930 (estimate) | about 900 (estimate) |
| Bytes | +4,535 (measured) | fewer than A (estimate) | close to 0 (estimate) |
| Tests edited | none | many approved ones, with your agreement | none |
| Risk | Low: the type checker catches a missed name | Medium: a large change | Low now |
| Later | New names go in the parts, not in `Game` | The cleanest result | Nothing is really separate: every layer can still reach everything |

**Recommended: A.** C only spreads the same tangle over more files. B can follow a part at a time, if ever, when its tests change for another reason.

## The shape

Each file holds one class that takes the game, imports `Game` as a type, and calls `game.poke()` (which exists) to announce a change. The object names avoid `fix`, `tour` and `news`, which `Game` already uses.

| File | Class and field | Moves | Forwards |
|---|---|---|---|
| `src/game/cards.ts` (90 lines) | `BridgeCards`, `game.cards` | `cardView`, `bookPack`, `bookPage`, the timer, `openCard` to `bookAtEnd`; `CardSource`, `CARD_DELAY_MS` | 12 |
| `src/game/compare.ts` (92) | `Compare`, `game.comparing` | `why`, `whyOpen`, `compareOpen`, `compareData`, `settle`, three caches; `CompareData` | 8 |
| `src/game/tour.ts` (62) | `Tour`, `game.guided` | `tour`, `tourOn`, `tourShown`, `tourStep`, `startTour`, `askTour` | 7 |
| `src/game/news.ts` (236) | `News`, `game.whatsNew` | the `news` getter, `losses`, `building`, `still`, `found`, `offered`, `earned`, `badge`, `helpOpen`, `tick`, `touch`, `discover`; `OFFER`, `DISCOVERY_MS` | 23 |
| `src/game/fix-it.ts` (208) | `FixIt`, `game.fixIt` | `fix`, `fixStep`, `tip`, `focus`, `openForces`, `openMoment`, `showHint` | 17 |
| later: `src/game/places.ts` (124) | `Places`, `game.places` | `Place`, `inSandbox`, `destinationOf`, `enter`, `saveDesign`, `writeSave`, `adoptSave`, `resume` | 4 |

```ts
export class BridgeCards {
  cardView: { levelId: string; from: CardSource } | null = null;
  constructor(private readonly game: Game) {}
  closeCard(): void { /* as today, then this.game.poke() */ }
}
// In Game
readonly cards = new BridgeCards(this);
get cardView() {
  return this.cards.cardView;
}
```

- **Game keeps:** the level, editor, builder and analysis; the vehicle choice; starting, resetting and finishing a test; the replay; `navigate` and `back`; the level lists; hints; clearing; `resetVisit`; `wire`; `emit`; `tool` and `poke`.
- **Setters:** a forward needs one only where something outside assigns the name. In these five parts a test assigns `focus`. The type checker reports any that are missed.
- **Two members of `Game` stop being private:** `revealNext` and `lastSelection`, which Fix uses.
- **`game.ts` re-exports** `CardSource`, `CARD_DELAY_MS` and `CompareData`, so no import changes.
- **`tour`, `news` and `fix-it` need `inSandbox`,** which stays in `game.ts` for now. That is a circular import at run time. It's safe, because it's only called inside methods, and it goes away with the places step.
- **Hints stay for now.** Moving them saves 81 more lines for 1,263 bytes, and 32 test files use their names.

## Order, size and lines

| Step | Contents | `game.ts` after | Bytes added | Total added |
|---|---|---|---|---|
| 1 | Cards; compare | 1,440 | 1,262 | 1,262 |
| 2 | The guide; news | 1,263 | 2,130 | 3,392 |
| 3 | Fix, tip and focus | 1,127 | 1,143 | 4,535 |
| 4, after S15 | Places and saving | 1,036 | 479 | 5,014 |
| Optional | Hints | 955 | 1,263 | 6,277 |

All measured, except that S14 and S15 will change step 4's figures. After steps 1 to 3 the file is about 552,033 bytes, with 27,967 left of 580,000. Step 1 goes first because it's the simplest and sets the pattern; steps 2 and 3 give most of the gain.

## The coming work

- **S14 and S15** change `Place`, `openSandbox`, `navigate`, `enter` and saving. Steps 1 to 3 move none of those, so either can merge first. Small conflicts are likely in the import lines, `navigate` and `resetVisit`.
- **Their size limits** count from their own base. If this merges while S14 is open, S14 updates from `main` and measures again, or the split's bytes count against its 2,600.
- **B-078** changes navigation. Do step 4 before it, so it starts from a separate places file.

## Risks

1. **The order inside `resetVisit`.** It calls `closeCompare`, which announces a change halfway through the reset. Collecting each part's lines into a `reset()` would change what listeners see at that moment. Move the lines as they are; tidy later, if at all.
2. **The order of the `news` getter** decides which message shows. Move it whole.
3. **The order of fields.** Parts are created before the constructor sets `progress`, so a part may not read the game while it's being created. `ToolState` follows the same rule.
4. **Parts can still write each other's fields.** The move doesn't cure that; it makes each such write visible, as in `this.game.whatsNew.offered = false`.
5. **No physics, saved data or level changes,** so determinism and old progress aren't affected.

## What to re-test

**Every step:** lint, types, `npm test`, `npm run trace`, `npm run build:single`, and the acceptance logic files that create a `Game` (about 3 minutes). Then the milestones below with `--only`, found by searching the tests for the moved names and the panels' test IDs.

| Step | Milestones | End to end |
|---|---|---|
| 1 | M18, M20 (cards); M9, M13 (compare). Single files: M14 `chrome-panels`, M19 `lay-road-button`, M24 `ringed` | WF-08 |
| 2 | M19, M23; the M11, M21, M22, S1 and S4 files that use the names | none by name |
| 3 | M9, M23, S4 (Destroy it opens Force Analysis through `openMoment`) | WF-07, WF-08 |
| 4 | M6, M21, M22, M24, S1, S2, S4, S6, S7, S12, S14, S15 | WF files that save or reload |

M23 is the largest milestone, so with one pull request run it **once**, after step 3. CI's ready run is then the full regression, once instead of three times.

**Skip:** `test:determinism`, `calibrate-check`, `lessons` and `validate-levels`. Nothing in `src/physics`, `src/core` or `src/levels` changes. CI still runs its usual checks.

## Stopping it growing back

1. **A lint limit.** `max-lines` for `src/game.ts` only, in `eslint.config.js`, set to **1,175** after step 3 (48 lines spare for S14 and S15) and lowered after step 4. CI's quick job runs lint already, even on drafts. ESLint's `max-lines` was tried in the copy and counts as `wc -l` does. Raising the number needs the coordinator's yes.
2. **A rule for `docs/BUILD-SESSION.md`:** "A new panel, card or message gets its own class in `src/game/`. `Game` gets one field for it, and no new forwards: callers use `game.<part>.<name>`."

## Decisions for the user

1. **Do the split?** (a) Steps 1 to 3 now, step 4 after S15; (b) only step 4, after S15; (c) leave it. **Recommended: a.** If bytes or CI minutes matter more than tidiness, b is the cheapest useful step.
2. **How to deliver it?** (a) One pull request, three commits; (b) three pull requests. **Recommended: a**, for one full CI run.
3. **Accept about 4,600 bytes for steps 1 to 3?** **Recommended: yes.**
4. **Add the lint limit and the rule?** **Recommended: yes**, whatever you choose in 1. With c, set the limit at 1,575.

## Also noticed

- `src/physics/dynamic/simulation.ts` (838 lines) and `src/ui/builder.ts` (706) are the next longest files. No action proposed.
