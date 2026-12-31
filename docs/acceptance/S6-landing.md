# S6: the landing (phase 1, plan row D)

**Approved by the user · 2026-12-26 (all seven questions as recommended) · one slice, one PR.** *Revised 2026-12-26 after the main lane's review (5 points, of `d01bec9`): the layout measured, a refused Carry on write, row pictures kept apart from the level pictures, the interface S4 must expose, and re-tests. The main lane agrees with all seven recommendations.* Plan: [phase1-plan.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/sandbox/phase1-plan.md) (row D). Design: [round-2/README.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/README.md) (your answers in §8), [round-2/screens.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/screens.md) §1 and §7, pictures `screens-01` to `03` (empty, example, saves; iPad and laptop). Round 1's landing pictures (`01a` to `01d`) and [options.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/options.md) are background only. Builds on [S2](S2-sandbox-screen.md) (today's screen), [S4](S4-destroy-it.md) (Destroy it) and [S1](S1-sandbox.md) (storage, AC-S1-21).

You press Sandbox and see two big doors, **Build it** and **Destroy it**, with **Your bridges** below. If you were last working on one of your saved bridges, **Carry on** at the top right takes you straight back to it, in the mode you were in. The starter bridge is always the last row of the list.

- **Depends on S4 (merged):** the Destroy it screen, `sandbox-destroy`, the starter (`STARTER`, `Place` `{ kind: 'sandbox-copy' }`) and opening Destroy it on a saved bridge (S4's shelf already does this). S5 (the monster) is independent: if it merges first, Carry on and the doors don't change.
- **Main lane:** no review expected. Everything is in `src/ui/sandbox/` and `src/sandbox/`. If the build finds it must change `src/game.ts` or `src/app.ts`, or reuse `src/ui/level-pictures.ts`, it tells the main lane first.
- **Recording the last bridge needs nothing new in `src/game.ts` for Build:** `mountRemixes`'s `update()` already sees each screen change and reads `game.place` (`src/ui/sandbox/remixes.ts`, main `f13825a`). **For Destroy it, S4's build must expose** (asked of S4 by the coordinator, 2026-12-26):
  - `game.place` equal to the bridge on show while `game.screen === 'destroy'`: `{ kind: 'sandbox-copy' }` for the starter, `{ kind: 'sandbox-save', saveId }` for a saved bridge, **updated when you choose another bridge on the shelf**, with a `'screen'` or `'change'` notification so `update()` runs;
  - a way in on a given bridge: `game.navigate('destroy', { kind: 'sandbox-save', saveId })` opening Destroy it as the shelf would (standing, ready, Severe, Traffic on), and `game.navigate('destroy', { kind: 'sandbox-copy' })` for the starter.
  - If S4 chooses other names, S6's Conventions follow them, with a dated note.
- **Leaves room for S7:** see "What S7 needs from S6" below.

**In:** the two doors with their pictures; Remix a level beside the list's heading; "Your bridges" with a small picture on each row and the starter as the last row; Carry on (remembered across a reload, in sandbox storage); Back, Escape, browser Back and Menu; focus and keyboard order; iPad landscape and laptop; the dated revisions of S2's screen criteria and S4's entry.

**Out (later):** "Try it in the sandbox", campaign bridges, temporary copies from the campaign, Save a copy and asking before you leave an edited copy (S7); Survive it (hidden until it's playable, round 2 recommendation 2); a picture of your free build on the Build it door; a "Shake it" action on each row (the shelf in Destroy it does that).

## Your decisions this rests on (2026-12-25 and 26)

- Round 2, all as recommended except 8. For this slice: **5** two doors with Your bridges below, revising S2 after AC-S2-07 (signed off 2026-12-25); **6** Carry on at the top right, naming the bridge and what you were doing; **7** the starter bridge as a row in Your bridges.
- screens.md §1 (recommended there, approved with answer 5): Build it does what Free build does today; Destroy it has earthquake pictures; rows keep S2's Open, Rename and Delete, newest first, and gain a small picture; the list scrolls on its own, so the doors stay put; Remix a level sits beside the list's heading and stays visible but disabled, with its reason, when you have no star; warnings keep S2's place above the list; the starter stays at the bottom once you have saves.
- S2's decisions still hold: never skip the Sandbox screen; Back, Cancel and Menu work without browser history (the iPad bug); Enter activates, Space pans (AC-M2-07); quieter row actions.
- S4's decisions still hold: the Destroy it entry opens the starter, standing, Severe chosen, Traffic on, the car waiting; starter edits are lost when you leave (until S7); your free build is not on the shelf ("S6's doors give it a home").
- Use "stretched", not "pulled", in any new text (none expected here).
- Phase 1's share: 30,000 bytes, of which 1,400 went to the monster, leaving 28,600 for S3, S4, S6 and S7. The plan gives S6 about 2,500; the prototype's landing measured **2,323** with schematic door pictures (`codex/sb-prototype`, `docs/sandbox/prototype-size.md`), and allowed 500 to 1,000 more for detailed door pictures.

## Settled in this draft (each with a question at the end where you might want otherwise)

| Topic | Recommended | Question |
|---|---|---|
| What Carry on opens | The last bridge you opened in the Sandbox, if it's one of **your saved bridges**, in the mode you left it in (Build, or Destroy it). Hidden after your free build or the starter, because the doors already do those | 1 |
| Across a reload | Remembered, in one small key inside sandbox storage | 2 |
| Free build and Remix a level | Build it **is** your free build (no extra page; still two taps). Remix a level is a normal button beside "Your bridges", opening today's chooser | (none; screens.md §1) |
| The starter row | Always the last row, after damaged rows. "Open a copy" opens it in Destroy it, as the door does | 3 |
| First visit and returning | The same screen. Differences: Carry on is hidden until you've opened a saved bridge; Build it's line says whether you have a free build; with no saves the list shows only the starter and a line | 4 |
| Focus and keys | First focus on Build it. Tab follows what you see: Back, Carry on, Build it, Destroy it, Remix a level, then the rows. Returning focuses the control you went in by | 5 (after a delete) |
| Layouts | Doors side by side; three rows fit below them at 1024 × 768 and on laptops; the list scrolls alone | (none) |
| Back and Escape | As S2: one layer at a time, the landing's Back goes to the opening; Menu goes straight to the opening | (none) |
| Earlier tests | Held as a patch in `tests/s6-updates/`, applied by the S6 build in its own commit, as S4 did | 7 |

## Conventions (the interfaces the tests rely on)

- **Files:** the landing stays in `src/ui/sandbox/remixes.ts` (`mountRemixes`; renaming the file is optional and costs nothing in tests). New, DOM-free: `src/sandbox/carry-on.ts`, so `[Logic]` tests can drive it. Row and Carry on pictures: `src/ui/sandbox/bridge-picture.ts` (name optional).
- **Carry on record:** one key, **`bridge-game.sandbox.last`**, inside S1's prefix, so AC-S1-21 holds without a change. JSON:
  - `{ "version": 1, "kind": "save", "saveId": "s3", "mode": "build" | "destroy" }` after you open a saved bridge;
  - `{ "version": 1, "kind": "free", "mode": "build" }` after your free build;
  - `{ "version": 1, "kind": "starter", "mode": "destroy" }` after the starter.
  - It is not a save: S1's index ignores it (save keys start `bridge-game.sandbox.save.`), it doesn't count towards the 100 saves, and it does count towards the 500,000 (AC-S1-05). *Checked 2026-12-26:* `SaveIndex` (`src/sandbox/save-index.ts`, main `f13825a`) reads every key under the prefix for space, and treats only `save.` keys as saves.
- **`carry-on.ts` exports:**
  - `recordFor(place, screen)`: the record for a bridge just opened, or `null` for anything else (campaign levels, custom levels, and S7's temporary copies later).
  - `writeCarryOn(storage, record)`: writes the key; on a refused write it tries to remove the key; returns `false` on failure, never throws.
  - `readCarryOn(storage, saves)`: given S1's loaded entries, returns `{ saveId, mode, name, levelName }` or `null`. `null` when the key is missing, unreadable, a version other than 1, not `kind: "save"`, or names a save that is missing, damaged or newer.
- **Test IDs:**
  - Kept: `menu-sandbox`; **`sandbox-free` moves to the Build it door** (so `tests/support/free-build.ts`, `openFreeBuild`, keeps working); **`sandbox-destroy` moves to the Destroy it door** (so S4's tests keep working).
  - New: `sandbox-carry-on` (the Carry on button), `sandbox-remix` (Remix a level; it also keeps its accessible name, so S1's role locators work), `sandbox-bridges` (the scrolling list), `sandbox-starter` (the starter row's Open a copy), `sandbox-row-picture` (each row's picture canvas, also inside Carry on).
  - Rows keep `role=group`, `data-save-id` and an accessible name with the save ID (AC-S1-27). **The starter row is a `role=group` named "Starter bridge…", with no save ID in its name and no `data-save-id`**, so S1's `rows()` locator (groups named `\bs\d+\b`) doesn't count it.
- **Test hook** (`window.__bridgeTest`, test builds only): `getSandboxPictures()` returns `{ drawn: string[]; ms: number[]; maxPerFrame: number }`, where `drawn` lists save IDs and `"starter"` in drawing order, like `getLevelPictures()`. Row pictures **don't** go into `getLevelPictures()`, so AC-M20-13's "none in the sandbox" stays true.
- **Words** quoted in criteria are decided where they come from S2, S4 or the pictures' headings ("Sandbox", "Build it", "Destroy it", "Your bridges", "Remix a level", "Starter bridge", "Open a copy", "Carry on building", "Carry on destroying"). Everything else is marked *(check in play-test)* and its tests check that the words exist and fit, not their exact text.

## Criteria

### The screen

- **AC-S6-01** `[Browser]` **Two doors, then your bridges.** Sandbox (`menu-sandbox`) opens the full screen headed **Sandbox**, in all three opening states, as AC-S2-01 requires (never skipped). From top to bottom:
  - **The top bar:** Back, the heading, and Carry on at the right when it shows (AC-S6-04).
  - **Two doors side by side, centred:** **Build it** (`sandbox-free`) on the left and **Destroy it** (`sandbox-destroy`) on the right. Each is one native button holding a picture, its name and one line.
    - Build it's line: "Start on an empty site · unlimited spending" when your free build has no pieces, "Your free build · unlimited spending" when it has (question 4) *(check in play-test)*. Reading your free build writes nothing. *Revised 2026-12-27 (the user asked for a new subtitle): the line is **"Your free build, Unlimited spending, Experiment!"**, whatever your free build holds.*
    - Destroy it's line stays S4's "Shake a bridge until it breaks." *(check in play-test)*, so AC-S4-01's test is unchanged. *Revised 2026-12-27 (the user asked): the line is **"Earthquakes, monsters and more!"**.*
      - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* Destroy it's line is "Earthquakes, Monsters, Falling Rocks and more!" (AC-S13-05).
    - The pictures are decorative (hidden from screen readers), drawn by the game's code (no image file, web font or network request), and don't move.
  - **"Your bridges"** (an `h2`), with **Remix a level** (`sandbox-remix`) at the right of the same line, and the order label "Most recently changed first" beside the heading when there are saves.
    - Remix a level keeps AC-S2-03 whole: the line "A level you've cleared. Your campaign stays unchanged." (associated with the button), disabled with "Earn a star first. Help counts too." when no level is eligible, the chooser, the form and every message.
  - S2's warnings, read-only and recovery messages stay between the doors and the list, announced as today.
  - **Build it** does exactly what Free build does today (AC-S2-02): two taps from the opening to your free build, the same site and save, Menu and reload keep edits, nothing imported or copied.
  - **Destroy it** does exactly what S4's entry does (AC-S4-01): the starter, standing, Severe chosen, Traffic on, the car waiting.
  - The large Free build and Remix a level choices, and the heading "Your remixes", are gone from the page and the accessibility tree.
  - *Checked 2026-12-26:* today's screen (`src/ui/sandbox/remixes.ts` on main `f13825a`) has Back, the heading, `sandbox-free` "Free build", a "Remix a level" button with `remix-eligibility`, a fixed line, then "Your remixes". S4 adds `sandbox-destroy` as a third choice.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* Build it opens the site chooser (AC-S14-01), not your free build directly.

- **AC-S6-02** `[Browser]` **Your bridges: rows with pictures, and the starter last.** The list (`sandbox-bridges`) scrolls on its own; the doors and the top bar stay put.
  - **Your saved bridges** keep everything AC-S2-04 and AC-S1-16 to 20 and 26 to 28 say: the name and saved level on each row, newest first, then damaged and newer rows with their reasons, Open (the clear grape action, two taps from the opening), quieter Rename and Delete, read-only and refused-write behaviour.
  - **Each readable row gains a small picture** (`sandbox-row-picture`, about 80 × 45 CSS px *(check in play-test)*): the bridge's pieces over its own level's site. Damaged and newer rows show a plain empty box instead.
  - **The starter row is always last**, after damaged and newer rows: its picture, "Starter bridge", the tag "Ready-made example", a line such as "A bridge to shake. Changes aren't kept." *(check in play-test; S7 changes it when Save a copy arrives)*, and one button, **Open a copy** (`sandbox-starter`). It has no Rename or Delete. It opens the starter in Destroy it, exactly as the door does (question 3).
  - **With no saves**, the list shows the starter row and the line "Your own saved bridges will appear above this one." *(check in play-test)*. There's no separate "No remixes yet".
  - **The starter row shows whatever happens to storage:** with a read-only list, a failed read or blocked storage, it's still there and still opens, below S2's message and any recovered rows.
  - **Pictures cost little** (the same rules as the level pictures, AC-M20-13):
    - Rows, names and buttons work before any picture is ready. No frame draws more than one picture. Rows in view are drawn first.
    - Each picture is drawn once per page load, and again only after that bridge changes (an edit, not a rename). Opening the screen again draws none (`getSandboxPictures().drawn` has no repeats).
    - Two different designs on the same level give different pictures (their pixels differ).
    - None is drawn on the opening, in a level, in Build or in Destroy it.
    - **The level pictures stay exactly as they are:** row pictures have their own log (`getSandboxPictures()`), and `pictureLog`, `getLevelPictures()` and the level cards are unchanged, with AC-M20-04's and AC-M20-13's time limits. If the build reuses anything from `src/ui/level-pictures.ts` (`pictureView` or its queue), it tells the main lane first.
    - **Time limits in the browser tests:** each picture at most **60 ms** (median); the rows in view at 1024 × 768 all drawn within **1.5 s** of the screen opening; with **100 saves**, the screen (without pictures) is laid out within **150 ms** (median of 5). *Targets, loose for CI, copied from AC-M20-04 and 13; not measured for this screen yet.* **The build measures them with 100 saves early, before the rest of the screen,** and brings the numbers back if a target is missed. *Checked 2026-12-26:* `SaveIndex` already reads and parses every save on each visit (`src/sandbox/save-index.ts`), so the pictures need no new reads.
  - *Revised 2026-12-26 (S7a: the starter row’s line says you can save a copy; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*
  - *Revised 2026-12-29 ([S15-ready-bridges.md](S15-ready-bridges.md); the user agreed; applies from the S15 build):* five ready-made rows come last, the starter first of them, and the no-saves line changes to suit.

### Carry on

- **AC-S6-03** `[Logic]` **What Carry on remembers.** With `carry-on.ts` and an in-memory storage:
  - `recordFor` gives `kind: "save"` with the save's ID for `{ kind: 'sandbox-save' }`, with `mode: "build"` in Build and `"destroy"` in Destroy it (including Edit inside Destroy it); `kind: "free"` for `{ kind: 'sandbox' }`; `kind: "starter"` for the starter's `{ kind: 'sandbox-copy' }`; and `null` for campaign levels and custom levels.
  - **The last one wins.** Opening your free build or the starter after a saved bridge replaces the record, so `readCarryOn` returns `null` (question 1). Choosing another bridge on Destroy it's shelf replaces it too.
  - `readCarryOn` returns `null` for: no key; text that isn't JSON; a version other than 1 (a newer game's record is left alone until you next open a bridge); `kind` other than `"save"`; a save ID that's missing, damaged or newer. Otherwise it returns the save's **current** name and level name, so a rename shows at once.
  - `writeCarryOn` writes only `bridge-game.sandbox.last`: no other key is written, removed or cleared.
  - **A refused write** (full or blocked storage): it then removes the key (removing works when storage is full), so Carry on hides rather than offering an older bridge. It returns `false` and throws nothing. **Checks:** a storage whose `setItem` throws leaves no `bridge-game.sandbox.last` and `readCarryOn` gives `null`; one whose `setItem` and `removeItem` both throw leaves the old record and still throws nothing.
  - **Read-only list** (a newer index, AC-S1-19): nothing is written; Carry on keeps the record it had.
  - **Deleting** the save the record names removes the key. (If S1's index ever has to be rebuilt, a deleted top ID can be given out again, so a stale ID must not point at a new bridge. *Checked 2026-12-26:* `SaveIndex` takes `nextId` from the index when it's valid, otherwise from the highest save key left.)
  - The same sequence of opens gives the same record, every time.
  - *Revised 2026-12-29 ([S15-ready-bridges.md](S15-ready-bridges.md); the user agreed; applies from the S15 build):* the `starter` record is written for any ready-made bridge. Its shape stays.

- **AC-S6-04** `[Browser]` **Carry on on the screen.** Carry on (`sandbox-carry-on`) sits at the top right, in the top bar, in the same row as Back and the heading.
  - **Hidden** when `readCarryOn` gives `null`: on a first visit, after your free build or the starter, after the bridge was deleted, or with an unreadable record. Hidden means not in the page or the accessibility tree, and the top bar keeps its height.
  - **When shown,** it is one button with the bridge's picture, "Carry on building" or "Carry on destroying", and a second line with the bridge's name and its level *(check in play-test)*. Its accessible name says all of it. A long name (40 characters, unbroken) is shortened with an ellipsis on screen, never pushing the heading or Back; the full name stays in the accessible name *(check in play-test)*.
  - **Two taps to carry on:** Sandbox, Carry on. "Building" opens the saved bridge in Build, as its row's Open does. "Destroying" opens it in Destroy it, as choosing it on S4's shelf does: standing, ready, Severe chosen, Traffic on, the vehicle it was saved with.
  - **Across a reload:** open a saved bridge in Destroy it, reload, press Sandbox: Carry on reads "Carry on destroying" with that bridge (question 2).
  - Renaming the bridge updates Carry on's name when the list refreshes; deleting it hides Carry on at once.
  - **Campaign isolation:** visiting the landing, opening bridges by every route above and leaving keep AC-S1-21's check: zero writes, removals or clears outside `bridge-game.sandbox.`, and campaign progress byte for byte the same. Inside the prefix, only `bridge-game.sandbox.last` is new.

### Getting around, and for everyone

- **AC-S6-05** `[Browser]` **Back, Escape, browser Back and Menu.** Each route works with on-screen controls, Escape and the browser's Back, and again **without browser history** (AC-S2-05's init script making `history.back` and `history.pushState` do nothing):
  - From the landing, Back or Escape returns to the opening with focus on Sandbox.
  - From the chooser and the form, as AC-S2-05 (Remix a level gets focus back).
  - **Returning from a bridge, focus goes to the control you went in by:** Build it, Destroy it, a row's Open, Open a copy or Carry on. Carry on then names the bridge you just left; if it's now hidden (you came back from your free build or the starter), focus goes to the door you used.
  - **After deleting a row,** focus goes to the next row, or the row before if it was the last of your saves. When you delete your only save, it goes to the starter row's Open a copy (question 5).
  - From Build or Destroy it, Menu goes straight to the opening, as today.
  - Repeating entry and exit 10 times leaves no stale layer, and no picture still being drawn after you've left (`getSandboxPictures()` stops growing).
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* there is one more layer: from the chooser, Back returns to Build it.

- **AC-S6-06** `[Browser]` **Keyboard, screen reader, touch and layouts.**
  - On entry the Sandbox heading is announced and **Build it** has focus, whether or not Carry on shows.
  - Tab and Shift+Tab follow what you see: Back, Carry on (when shown), Build it, Destroy it, Remix a level, then each row's buttons in visual order, ending with Open a copy. Enter activates; Space stays the pan key (AC-M2-07). Keys underneath stay inactive.
  - Every control is a native button with a visible focus ring. Each row is a named group. A disabled Remix a level has its reason associated.
  - **Touch:** every target at least 44 × 44 CSS px, including Carry on and each row's buttons.
  - **Layouts,** with S1's wide test font: iPad landscape 1024 × 768 and 1180 × 820 at DPR 2 (touch), and laptop 1280 × 800, 1366 × 768 and 1280 × 720. In each:
    - Back, the heading, Carry on (with a 40-character name), both doors side by side, the "Your bridges" line with Remix a level and its reason, and **three single-line rows** all fit before anything scrolls. With three saves, the starter is the fourth row and may need the list scrolled.
    - The list scrolls on its own to row 100 and the starter row, while the doors and Carry on stay in place and reachable.
    - Nothing overlaps, is clipped (except Carry on's ellipsis) or scrolls sideways. Content is centred, at most 900 CSS px wide, as AC-S2-06.
  - iPad portrait (768 × 1024) may need scrolling, and the doors may stack, but nothing is cut off or unreachable.
  - *Measured 2026-12-26* with a layout trial: main's Sandbox screen (`f13825a`) rebuilt in the page as this landing, with the game's own CSS (`remixes.css`), in Chromium. The font drawn was **DejaVu Sans** (read from the page, through `tests/support/fonts.conf`). Worst case on every size: Carry on with a 40-character unbroken name, both doors, the order label, Remix a level disabled with its full reason, three saves (the first with the 40-character name) and the starter. Script: [`docs/design/sandbox-disasters/landing/measure-landing.mjs`](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/landing/measure-landing.mjs).
    - **Door pictures 150 CSS px tall** (as pictured; doors 224 px with name and line): at **1280 × 720** the list is 273 px tall and shows **4 rows** (63, 58, 58 and 58 px: the long name wraps to two lines), with no page scroll. At 1366 × 768 and 1024 × 768 the list is 321 px, at 1280 × 800 353 px, at 1180 × 820 373 px: 4 rows each.
    - **1024 × 768 touch, DPR 2:** every button at least 44 × 44 px; Carry on 414 × 57 px, its name shortened with an ellipsis, not touching the heading; the "Earn a star first. Help counts too." reason fully on screen; the doors side by side; no sideways scroll.
    - Margin: three rows need about 180 px, so at 1280 × 720 about 90 px are spare. Shorter door pictures (120 or 96 px) aren't needed; they gave 303 and 327 px of list.
    - Not in the trial: real door drawings and row pictures (stand-in blocks of the same size), a warning message above the list, and the 1180 × 820 and 1366 × 768 touch states beyond fit.

### Size, and you

- **AC-S6-07** `[Build]` **Small.** This slice adds at most **3,000 bytes** to the single file over its merge base (question 6), measured as in AC-S3-10 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded).
  - *Revised 2026-12-26 (the build measured +5,018 bytes, 512,426 in all, with nothing cut; under the user's rule of no shrinking until after S9 or S10, the user chose to keep the larger size for now):* this slice's limit is **5,100 bytes**, not 3,000. The overall limit of 531,000 stays; on the main lane's count the whole plan is about 426 over it if every later slice uses its full share, so a raise goes to the user when a measured slice needs it (most likely S9). The check in `tests/acceptance/s06/compare-size.sh` changes from 3000 to 5100.
  - The file stays within the overall limit (531,000; AC-M14-27, or whatever your review before M18c sets).
  - ~~Phase 1's total across S3, S4, S6 and S7 stays within 28,600 over 459,356 (AC-S3-10 as revised by S5).~~ *Revised 2026-12-26 (the user dropped phase 1's separate limit in the S5 tests review; the overall limit governs, 531,000 today): no phase 1 limit.*
  - Evidence: the prototype's landing measured 2,323 bytes with schematic door pictures; S6 also removes S2's and S4's large choices and S2's fixed line, and adds Carry on's record and the starter row.

- **AC-S6-08** `[Manual]` **You play it,** on a laptop and a real iPad in landscape (Safari and the Claude app recorded separately), starting with no saves and then with your own:
  - Find Build it, Destroy it, Remix a level and Your bridges without help. Say whether the doors' pictures and lines tell you what each does.
  - Open the starter from its row. Did you expect it to open in Destroy it?
  - Open one of your bridges in Destroy it, go back, and use Carry on. Then reload and use it again. Did it take you where you expected?
  - Open your free build, come back: is it clear why Carry on has gone?
  - Scroll to your last save and the starter. Do the doors stay put, and do the row pictures help you tell your bridges apart?
  - Rename and delete the bridge Carry on names.
  - Use Back at each depth, Escape, and Menu, inside the Claude app on the iPad. Note anything that leaves you stuck.
  - Keyboard only, touch and VoiceOver: is the order sensible, and is Carry on read out in full?
  - Note how long the row pictures take to appear on the iPad with your real saves.

## What S7 needs from S6 (leave room; don't build)

- **Temporary copies** from "Try it in the sandbox" are never recorded for Carry on: `recordFor` returns `null` for them, so S7 needn't touch Carry on. A copy you save with Save a copy becomes a saved bridge, and Carry on then works for it as for any other.
- **The starter row's line** ("Changes aren't kept") changes when S7 adds Save a copy of the starter.
- **The empty-list line** may add "and saved copies" in S7.
- The landing must not assume that every bridge in Destroy it is the starter or a save: S7 adds campaign copies, which return to the campaign result, not here.

## Approved criteria this touches (each needs your yes, dated)

S6 replaces S4's 2026-12-26 revisions of AC-S2-01, 04, 05 and 06 (not stacks on them). Each new note says "*Revised YYYY-MM-DD (S6: …; applies from the S6 build, whose tests are in `tests/s6-updates/`; the user agreed)*".

| Criterion | Change | Kept |
|---|---|---|
| AC-S2-01 | The screen shows Back, Carry on (when shown), two doors Build it and Destroy it, then "Your bridges" with Remix a level beside it. Replaces "two large side-by-side buttons Free build and Remix a level, then Your remixes" and S4's third choice | The opening's buttons and destinations; never skipped; unlimited spending (now on Build it's line) and "remixes leave the campaign alone" (Remix a level's line) explained |
| AC-S2-02 | "Free build (`sandbox-free`)" becomes the Build it door (same test ID). The fixed line "Open your last bridge or start on an empty site." becomes Build it's line (question 4). "Omit previews" stays true of Build it; rows and Carry on have pictures | Two taps; the same site and save; every storage check |
| AC-S2-03 | Remix a level moves beside the list heading | Its line, chooser, eligibility, form, names and messages |
| AC-S2-04 | "Below both choices" becomes "below the doors"; "Your remixes" becomes "Your bridges"; "No remixes yet" becomes the starter row and its line; rows gain pictures (reverses "without pictures"); the starter row is added last | Open in two taps, Rename, Delete, order, damaged rows, long lists, warnings, read-only |
| AC-S2-05 | Focus returns to the control you went in by; Carry on's two routes are added; after deleting your only save, focus goes to Open a copy instead of Free build | Every existing route, with and without history; Destroy it returns focus to Destroy it (S4) |
| AC-S2-06 | First focus is Build it. Tab order: Back, Carry on, Build it, Destroy it, Remix a level, rows. "Both choices and three saves fit" becomes "Carry on, both doors and three rows" | Enter only; Space pans; 44 px; the five sizes; 900 px; wrapping |
| AC-S4-01 | "A third large choice after Free build and Remix a level" becomes the Destroy it door, same test ID and line | Everything else, and its tests unchanged |
| AC-S1-20, AC-S1-28 and the empty-list message | *Added 2026-12-26 (found while writing the tests; part of the tests' approval):* their storage comparisons allow the one new Carry on key (opening a saved bridge or your free build records it); the old "No remixes yet" check becomes the starter row and its line | Everything else |
| AC-S1-30 | "Your remixes" in its heading checks becomes "Your bridges"; the "both empty messages" check uses the starter row's line | The order and read-only guarantees |
| AC-M22-05 | Wording only: "Sandbox then Free build" becomes "Sandbox then Build it". Its test (`m22/default-sandbox.test.ts`, logic) is unchanged | Everything |

**Not changed:** AC-S2-07 (signed off; AC-S6-08 adds the new checks), AC-S2-08 and 09, AC-S1-21 (Carry on's key is inside the prefix), AC-M20-02 (the opening), AC-M20-13 (row pictures aren't level pictures).

## How the earlier tests change without turning `main` red

As S4 did (`tests/s4-updates/`): S1 and S2 are done, so their tests run in CI on every full check, and they can't see the doors until the S6 build exists.

- **The S6 tests PR** adds S6's own failing tests (gated as `planned`) and **`tests/s6-updates/earlier-tests.patch`** with a README listing each file and criterion. The originals aren't edited.
- **The S6 build PR** applies the patch in its own commit (`git apply tests/s6-updates/earlier-tests.patch`), so the revised tests and the doors land together, and deletes the patch folder.
- **The patch is made after S4's build merges** (so it sits on top of S4's applied patch, not beside it). S6's tests are therefore written after S4 merges (question 7).
- **Provisional list** (the test writer recounts on `main`): `s02/routes.spec.ts` (the "Your remixes" heading, "No remixes yet", the fixed line, "Free build" as the accessible name), `s02/access.spec.ts` (Tab order and fit with doors), `s02/navigation.spec.ts` (focus after deleting the only row), `s01/finding.spec.ts` (AC-S1-30's "Your remixes" heading and empty messages). Probably unchanged, because test IDs and role names are kept: `tests/support/free-build.ts`, `s01/ui.ts`'s `sandbox`, `row` and `rows` locators, `s02/win-panel.spec.ts` (a comment only), S4's `routes.spec.ts`, `m20/opening-buttons.spec.ts`, `m20/selector-pictures.spec.ts`. *Checked 2026-12-26* with `git grep` on main `f13825a` for "Your remixes", "No remixes yet", "Free build", "Open your last bridge", `sandbox-free` and `sandbox-destroy`.

## Implementation tests expected

- **Logic (Vitest):** AC-S6-03 on `carry-on.ts`: each place and mode, last one wins, every unreadable case, rename, delete, refused write, read-only, determinism.
- **Browser (Playwright, fake clock):**
  - AC-S6-01: layout order, both doors' routes, Build it's two lines, Remix a level beside the heading, old choices gone.
  - AC-S6-02: rows with pictures, the starter last (no saves, saves, damaged rows, read-only, failed read), Open a copy, picture timing and no repeats, none drawn elsewhere.
  - AC-S6-04: hidden and shown, both modes in two taps, reload, rename, delete, the zero-writes recorder.
  - AC-S6-05: each route with and without history, focus on return, after deletes, 10 repeats.
  - AC-S6-06: Tab order, first focus, names, 44 px, five layouts plus portrait.
- **Build:** AC-S6-07, the size script as in S3.

*CI time budget:* about **5 minutes** of new tests: about 14 browser tests at 15–30 s, and logic tests in seconds. It joins the shortest acceptance group when its failing tests land (with `"S6": "planned"` in `tests/milestones.json` and the group in `ci.yml` in the same commit); if every group is already past about 7 minutes, it gets its own. The patched S1 and S2 tests take about the same time as today.

## Re-tests

S1 and S2 (the patched tests, entry, saves, zero writes), S4 (the door entry, the shelf, Back to the landing), M21 (always opens), M22 (the free build and its older save), plus `openFreeBuild`'s callers through one main-lane spec. S5 too, if it has merged. Added after the main lane's review:
- **M20 as browser runs:** the opening (`m20/opening-buttons.spec.ts`, `m20/opening-picture.spec.ts`, `m20/opening-fit.spec.ts`) and the level selection (`m20/selector-pictures.spec.ts`, AC-M20-13's pictures and time limits).
- **M23's Force Analysis on a saved bridge opened through Carry on,** in Build and in Destroy it: the ordinary tags and views in Build, and S4's "Disaster moment" only in Destroy it.

## Questions for you (answered 2026-12-26: all seven as recommended)

Recommendations first. You can answer in one line, such as "all as recommended" or "yes except 3".

1. **What Carry on opens:** the last bridge you opened, **only when it's one of your saved bridges**, in the mode you left it (Build or Destroy it)? *Recommend yes.* After your free build or the starter it hides, since Build it and Destroy it already open those in one tap. The other option shows it for those too ("Carry on building · Your free build"), which repeats a door.
2. **Remember Carry on across a reload,** in one small key inside sandbox storage (`bridge-game.sandbox.last`)? *Recommend yes.* On the iPad the app is often closed between visits, so a this-visit-only Carry on would rarely show when you need it. It costs a few hundred bytes and no campaign data.
3. **The starter row's "Open a copy" opens Destroy it,** the same as the door, until S7? *Recommend yes.* Opening it in Build would let you work on it for minutes and then lose it silently when you leave, because Save a copy and the leave prompt come in S7.
4. **Build it's line changes** with your free build: "Start on an empty site · unlimited spending" when it's empty, "Your free build · unlimited spending" when it has pieces (as pictured)? *Recommend yes.* The other option keeps S2's fixed line, "Open your last bridge or start on an empty site. Unlimited spending.", which is longer on a door.
5. **After you delete your only save,** focus goes to the starter row's Open a copy (the next row)? *Recommend yes.* The other option is Build it, as S2 did when the list emptied.
6. **This slice's own limit of 3,000 bytes** (AC-S6-07), inside phase 1's 28,600? *Recommend yes:* the prototype's 2,323 plus about 700 for drawn door pictures. That leaves about 1,100 of phase 1's share spare, if S3, S4 and S7 come in at the plan's figures. The other option is the plan's 2,500, with schematic door pictures.
7. **Write S6's tests after S4 merges,** with the earlier-test changes held in `tests/s6-updates/earlier-tests.patch` until the S6 build? *Recommend yes.* Writing them sooner would mean a patch on top of a patch that isn't applied yet.
