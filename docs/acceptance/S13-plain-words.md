# S13: Plain words first, the Destroy it door, and a clear Back button

**Draft for the user's approval, 2026-12-28.** Backlog cards B-072, B-073 and B-016. Written against `main` at `e1a96547` (single file 559,208 bytes).

- When a disaster breaks your bridge, **Why did it break?** says what happened in everyday words first. The engineering figures come last.
- The Destroy it door names all three disasters.
- In Edit, nothing covers **Back** or **Back to Destroy it**.

**In:** the Why did it break? card for the earthquake, monster, rock fall and meteor; the door's line; where the note and its Hide button sit in Destroy it's Edit.
**Out:** the end cards, the status strip and the replay's words (they have no piece numbers or kN today); Force Analysis; the campaign's explanations; physics, seeds, saves and levels.

## Decisions to make

Recommendations first. AC-S13-01, 03 and 05 are written as recommended.

1. **The door's line.** You chose, when approving S9, that the meteor stays a surprise and the buttons never mention it. B-073 asks for rocks *and* meteors.
   - **1a. "Earthquakes, monsters and falling rocks!"** *(recommended: names all three and keeps the surprise)*
   - 1b. "Earthquakes, monsters, rocks and meteors!" (gives the surprise away; S9's decision 6 gets a dated note)
   - 1c. Your own words. Up to about 45 characters fit on one line.
2. **The figures on the Why did it break? card.**
   - **2a. Keep them, last and in smaller text** *(recommended: no extra tap, and no approved test changes)*
   - 2b. Hide them behind a "Show the figures" button.
   - 2c. Remove them. See it still opens Force Analysis.
3. **A fault found while probing: the card can blame a monster or meteor that hasn't touched the bridge yet.** Send a monster truck over the starter bridge and call the monster: the road snaps under the truck, about 0.8 s before the first thump. The card still says "The monster thumped the road".
   - **3a. Fix it here** (AC-S13-03) *(recommended: this sentence moves nearer the top in this slice)*
   - 3b. Leave it out, and make a new backlog card.
4. **The revisions listed at the end, and an allowance of 900 bytes?** *Recommend yes.*

## Conventions

- **`DestroyRoom.whyWords()`** (DOM-free, `src/ui/sandbox/destroy-room.ts`) returns `{ lines: string[]; figures: string }`: the card's paragraphs in order, then the figures sentence. It's called only when `run.firstBreak` is set.
- **New words** go in `DESTROY_WORDS` (`src/learning/destroy-words.ts`). `diagnose()` and its words don't change.
- **Test IDs:** the new `destroy-why-figures` is the figures paragraph. `destroy-why-card`, `destroy-see-it`, `sandbox-destroy`, `destroy-back`, `destroy-done-edit`, `left-rail` and `left-rail-toggle` stay.
- **Everyday words** means: no piece, support or joint number (`M5`, `A3`), no "kN", no "%", and none of "member", "capacity", "tension", "compression" or "buckling".

## Criteria

### Why did it break?

- **AC-S13-01** `[Browser]` **What happened, then why, then the figures.** After an earthquake, a monster, a rock fall and a meteor, the card reads from top to bottom:
  1. the heading "Why did it break?";
  2. **what happened:** the first break's own sentence, the same words as in the replay's strip, such as "The road was stretched too far and snapped.";
  3. **why:** today's explanation of the disaster, word for word (AC-S3-06, AC-S5-06, AC-S9-05), unless AC-S13-03 applies;
  4. today's line about there being no disaster moment, when it broke at once (AC-S4-08);
  5. **the figures** (`destroy-why-figures`): today's "What happened" sentence, word for word, in smaller text *(size: check in play-test)*;
  6. **See it**, which works as today.
  - Back returns to the end card, as today. The end card, strip and replay keep today's words.
  - *Probed 2026-12-28:* on the starter with a car at Severe, the card opens today with "Road member M5 failed in tension at 100% of its capacity (120.0 kN against 120.0 kN) during the earthquake, …". The end card has only "19 of 24 pieces broke. 1 support came loose."

- **AC-S13-02** `[Logic]` **Everyday words for every kind of break.** For each case below, every entry in `whyWords().lines` uses everyday words only, the first is `run.firstBreak.name`, and `figures` is exactly `diagnose()`'s `card.what`.

  | Bridge | Call | First line |
  |---|---|---|
  | Starter, car | Severe earthquake | The road was stretched too far and snapped. |
  | Starter, car | Severe monster | The road was stretched too far and snapped. |
  | Starter, car | Severe rock fall | The road was stretched too far and snapped. |
  | Starter, car | Extreme rock fall (meteor) | One of the upright pieces was squeezed too hard and gave way. |
  | S4's `support.json` on `l02`, car | Extreme earthquake | A soft ground support carried too much and pulled out. |
  | S4's `damaged.json` on the Stone arch, car | Extreme earthquake | A stone was stretched too far and snapped. |

  - **It's always about the first break.** Damage a bridge with one disaster, then finish it with another: the card still explains the first, as today.
  - The same call gives the same words every time.
  - *Probed 2026-12-28:* a script running `DisasterRun` and `diagnose()` over seven bridges, three disasters, three strengths, and traffic on and off (`npm run probe` can't run disasters). All six rows printed exactly this.

- **AC-S13-03** `[Logic]` **It doesn't blame a disaster that hasn't landed** *(question 3)*. When the first piece breaks after you call the monster or the rocks, but before anything has reached the bridge, the "why" line is replaced by one of these *(words: check in play-test)*:
  - "It broke before the monster thumped it."
  - "It broke before the first rock landed."
  - "It broke before the meteor landed."
  - **Reached the bridge** means the monster's first thump has begun (1.6 s after the call), or a rock or the meteor has touched your bridge.
  - It applies only if no earlier monster or rock call has been made since the bridge was last whole. Otherwise today's explanation stays.
  - **When it broke on the first frame** after a monster or rock call, the next line reads "It broke at once, so there's no disaster moment to show. See it shows the estimate." Today's says "as the shaking began". The earthquake keeps today's line and today's explanation.
  - The figures keep today's words, including "during the monster's visit" or "during the meteor strike" *(check in play-test: does that jar?)*.
  - *Probed 2026-12-28 (same script):* the starter at Extreme. With the monster truck the road snaps at frame 49, for the monster and the meteor alike. With the train it's frame 56. The first thump is at frame 96. With the car it's frame 100 for the monster and 97 for the meteor, so today's explanation stays.

- **AC-S13-04** `[Browser]` **The card fits, and works for everyone.** At 1024 × 768 and 1180 × 820 (touch), and 1280 × 720, 1280 × 800 and 1366 × 768, with the tests' wide font, for the starter's earthquake and for the longest card (a first-frame break):
  - The whole card shows without scrolling, and it stays clear of the top bar.
  - The figures are at least 11.5 px with contrast of at least 4.5:1. See it is at least 44 × 44 px.
  - The text is read in the order shown. Focus goes to See it, as today.
  - *Probed 2026-12-28 (the new order mocked up in the built game):* the starter's card grows from 217 to 242 px tall, at 1024 × 768 and at 1280 × 720. The first-frame card is **to be probed**.

### The door

- **AC-S13-05** `[Browser]` **The door names all three disasters.** Destroy it's line reads **"Earthquakes, monsters and falling rocks!"** *(question 1)*.
  - It's on one line at every size in AC-S13-04, and the two doors stay the same height as each other.
  - The door's name, picture and destination don't change. Build it's line doesn't change.
  - *Probed 2026-12-28:* the door is 444 px wide. Today's line is 239 px, 1a is 287 px and 1b is 307 px. All fit on one line, and the door's height doesn't change.

### Edit

- **AC-S13-06** `[Browser]` **Nothing covers Back or Back to Destroy it** (B-016). In Destroy it's Edit, on saved bridges at River crossing, Heavy river and Stone viaduct (the three sites with a note about piers), at every size in AC-S13-04:
  - With the note open and with it hidden, **Back**, **Back to Destroy it**, the **Hide** or **Show** button and the note never overlap. A press anywhere on a button works that button.
  - Back and Back to Destroy it stay where they are on every other site, and don't move when you press Hide or Show. **The note and its button move down, below them** *(check in play-test)*.
  - The note and its button cover no part of the bridge or its supports when Edit opens.
  - Force Analysis open or closed makes no difference.
  - Everywhere else, including the campaign, a named save's Build and free build, the note stays where it is today. On sites with no note, nothing changes.
  - *Probed 2026-12-28 (the built game, Chromium, `deviceScaleFactor` 1):* **the fault still happens, on all three sites and at every size tried.**

    | Size | Note open | Note hidden |
    |---|---|---|
    | 1024 × 768 and 1180 × 820 touch | Hide covers the last 39 px of Back to Destroy it's 147 px | The Show arrow covers 32 px of Back's 56 px |
    | 1280 × 720 and 1366 × 768 | The note covers the bottom 16 px of both buttons | The same as touch |

    Moving the note down by 52 px cleared every overlap in the same runs.

### Size and play-test

- **AC-S13-07** `[Build]` **Size.** At most **900 bytes** over the merge base with `main`, measured as AC-S12-08 (same tools, both byte counts recorded), and within the overall 580,000. The estimate is about 450 bytes. It's a guess until built.

- **AC-S13-08** `[Manual]` **Your play-test,** on an iPad in landscape and a laptop:
  - Break the starter with each disaster and open Why did it break? Do the first two lines tell you what happened? Do the figures get in the way?
  - Call the monster with the monster truck on the road. Does the card make sense?
  - Read the door. Does it make you want to go in, and is the meteor still a surprise?
  - Open a Heavy river bridge in Edit. Press Hide, Show, Back and Back to Destroy it. Is the note easy to find, and out of the way?

## Implementation tests expected

- **Logic:** AC-S13-02 and 03 on `DestroyRoom` and `DisasterRun`, with no browser.
- **Browser:** AC-S13-01 (one per disaster), 04, 05 and 06, with the fake clock. Loop over sizes inside a test, as the page needs no reload.
- **Build:** AC-S13-07, with a size script like S12's.

*CI time budget:* about 4 minutes of new tests (an estimate: about 12 browser tests). No job passes 20 minutes because of it.

## Changes to approved criteria and tests

Each needs your agreement and a dated "Revised" note. IDs don't change.

| Criterion | Where | What changes |
|---|---|---|
| AC-S4-01 | `S4-destroy-it.md:42` | The door's line |
| AC-S6-01 | `S6-landing.md:69` | The door's line |
| AC-S4-08 | `S4-destroy-it.md:152` | The card gains the plain sentence, and the "What happened" sentence moves last |
| AC-S4-08 | `S4-destroy-it.md:171` | The first-frame line has its own words after a monster or rock call (question 3) |
| AC-S5-11 | `S5-monster.md:187` | The new order, and AC-S13-03's line before the first thump |
| AC-S9-11 | `S9-rock-fall.md:190` | The new order, and AC-S13-03's line before anything lands |
| AC-M13-01 | `M13-usability.md:80` | In Destroy it's Edit only, the left rail starts below the Back buttons (the campaign coordinator reviews this) |
| S9's decision 6 | `S9-rock-fall.md:24` | Only with 1b: the door mentions meteors |

- **Tests that must change:** `tests/acceptance/s04/routes.spec.ts:17`, and `tests/acceptance/s06/screen.spec.ts:155` and `159` (the door's line).
- **Tests that read the card and should still pass** (checked by reading, not run): `s04/edit.spec.ts:67`, `s05/room.spec.ts:236`, `s09/cards.spec.ts:78`, and `tests/integration/sandbox/destroy-screen.test.ts:185`. With 2b or 2c, the first three change too.
- **Unchanged:** AC-S3-06, AC-S5-06 and AC-S9-05, because `diagnose()` keeps its words.
- **For the test writer, with the tests:**
  - `tests/milestones.json`: add `"S13": "in-progress"`. It has no `built` entry until its first criterion is built (an empty list is refused).
  - `.github/workflows/ci.yml`: add S13 to one acceptance group. Group i (S8, S11) was the shortest on 27 December; measure again.
  - `tests/unit/tools/ci-workflow.test.ts` names each group's milestones, so its line for that group changes too.
