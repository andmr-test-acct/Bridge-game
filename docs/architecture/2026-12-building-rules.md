# B-026: where the building rules are checked

2026-12-28. Investigation of commit `9b62f23`. **Status: proposal; the user decides.** Nothing in the repository was changed. Figures are measured unless marked "estimate".

## The answer

1. **The gap is real, but no way for a player to reach it was found, short of editing the browser's storage.** A campaign level and the free build open any saved bridge whose pieces connect. They don't check length, material or build area.
2. **When it happens, it counts.** One 8 m Road piece (limit 2 m) on First crossing passes, costs $800, earns 3 stars and the engineer's badge, and becomes the best bridge.
3. **Recommended:** one shared check in `src/core/`. A saved bridge that breaks a rule still opens, with a notice saying what is wrong. Test waits until it's fixed. Nothing is deleted. A prototype added **1,073 bytes**.
4. **Not urgent.** Do it before the first feature that moves bridges between sections, or before any change that tightens a level's rules.

M21 left this out on purpose: AC-M21-01 says "A readable design that breaks a building rule still comes back", and its scope names this work. So a fix adds to M21 and doesn't correct a mistake in it.

## The rules, and where the editor enforces them

All in `src/core/editor.ts`. The tolerance is 1e-9 m.

| # | Rule | Enforced in |
|---|---|---|
| 1 | The material is allowed on the level | `validateMember`, `setMemberMaterial` |
| 2 | A piece is within its material's `maxLength` | `validateMember`, `setMemberMaterial`, `validateMove` |
| 3 | Joints are inside the build area, or on an anchor or bought pier | `validateMember`, `validateMove`, `withSplit` |
| 4 | A piece has a length above zero | `validateMember` |
| 5 | Two points are joined only once | `validateMember` |
| 6 | Two joints can't share a place | `validateMove`; `withMember` reuses the joint there; `buyPier` merges |
| 7 | Pieces end on a known joint, an anchor or a bought pier | by construction; `sellPier` removes attached pieces |
| 8 | Piers are slots of this level | `buyPier` |
| – | Format: unique IDs, finite positions, known materials | `parseDesign` (`src/core/design.ts`) |

Budget isn't a building rule. You may go over it; `UnderBudget` in `src/scoring/registry.ts` then fails the run.

`Editor.restore()`, `loadSolution()` and `loadDesign()` replace the whole bridge. The first two check nothing. `loadDesign()` checks only the format, and only the test hook calls it.

**The editor itself held.** A random-press check drove the real `Builder` and `Editor` on every level and the sandbox, with mouse and touch radii: tap, drag, Mirror, Erase, undo, piers, Clear, Lay road, guide joints and Load into editor. Two runs, 5.3 million steps, bridges of up to 140 pieces: **no broken rule**. `checkImport` never refused one of those bridges.

## Every way a bridge arrives

Yes = checked. **No** = skipped. "Source" = safe because of where it comes from.

| Path | Check used | 1 material | 2 length | 3 area | 4 zero | 5 twice | 6 same place | 7, 8 ends, piers |
|---|---|---|---|---|---|---|---|---|
| Campaign last bridge, opened (`Game.enter`) | `designFits` | **No** | **No** | **No** | **No** | **No** | **No** | Yes |
| Free build, the old sandbox slot (`Game.enter`) | `designFits` | **No** | **No** | **No** | **No** | **No** | **No** | Yes |
| Continue, to a level or free build | as the two rows above | **No** | **No** | **No** | **No** | **No** | **No** | Yes |
| Campaign best bridge, read (`Progress.best`) | `isReadableDesign` | **No** | **No** | **No** | **No** | **No** | **No** | **No**, but it is only offered to Remix, below |
| Remix from best or last (`startOptions`) | `designFits`, then `checkImport` | Yes | Yes | Yes | **No** | **No** | **No** | Yes |
| Sandbox save: create, edit, rename, open, list | `readSave` → `checkImport` | Yes | Yes | Yes | **No** | **No** | **No** | Yes |
| Save a copy (free build, Starter) | `create` → `checkImport` | Yes | Yes | Yes | **No** | **No** | **No** | Yes |
| Destroy it with a save; Carry on | the save's own open | Yes | Yes | Yes | **No** | **No** | **No** | Yes |
| Destroy it with the Starter bridge | none; fixed in the code | Source | Source | Source | Source | Source | Source | Source |
| Test, replay, Force Analysis, compare, scoring | none; use the open bridge | as opened | as opened | as opened | as opened | as opened | as opened | as opened |
| Level reference, calibration and restricted designs | `checkReference` (`level-schema.ts`) | Yes | Yes | Yes | Yes | Yes | Yes, except on a bought pier | Yes |
| Load into editor, hints | the reference, checked at load | Source | Source | Source | Source | Source | Source | Source |
| Demos in Help | built through `Editor` | Source | Source | Source | Source | Source | Source | Source |
| Optimizer: its own moves | its own code | Yes | Yes | Yes | not examined | not examined | not examined | Yes |
| Optimizer: known designs (`tools/lib/known.ts`) | `parseDesign` | replaced | **No** | **No** | **No** | **No** | **No** | ends only |
| `npm run probe -- --design` | `parseDesign`, plus a length warning | **No** | warns | **No** | **No** | **No** | **No** | ends only |

There is no file import, export or share link today. "Import" in the code means `checkImport`. The test hook's `loadDesign` and `loadLevel` aren't in production builds.

## Reproductions

Throwaway scripts using the real `Game`, `Progress` and `SandboxStore`, plus Chromium on the real single file. The bad bridge was written into storage by hand.

| Case | Today |
|---|---|
| First crossing, one 8 m Road piece | Opens, no notice. Passes: $800, 3 stars, badge, saved as best |
| First crossing, 5-piece frame with long Steel (Steel is locked there) | Opens. Passes: $2,187, 2 stars, saved as best |
| A piece from A1 to a joint 6 m below the build area | Opens. Passes: 2 stars, saved as best |
| Every piece doubled; a piece of no length | Open with no notice. Failed the test, on cost or physics, not on a rule |
| Free build, one 12 m Road piece, or a Stone piece | Opens, no notice |
| Remix from that long-piece bridge | Refused: "Member M1 is too long." The campaign bridge is untouched |
| Sandbox save with doubled pieces, or one of no length | **Accepted**, and opens |
| Sandbox save with a long piece | Refused. The list says "This save can't be read." The row offers only **Delete** |

In the editor, a too-long piece blocks moving its joints ("Max length 2.0 m for Road"). Deleting it works. So a player can always repair such a bridge.

## Can a player get there without editing storage?

| Way in | Result |
|---|---|
| Building in the editor | No: 5.3 million random steps found nothing |
| A level or limit changed after you saved | **Not so far.** All 30 merges to `main` that touched levels, materials or `level.ts` were compared. Every rule change made things looser: anchors, pier slots, materials and Stone were added; no limit, build area or material list shrank |
| Moving between sections | No. Remix and Save a copy go through `checkImport`. Nothing goes from the Sandbox back to the campaign |
| Another version, or an edited save | Possible, and outside our control |

**One old case can exist: rule 6 on Soft ground.** Ledge anchors were added at (0, -2) and (8, -2) on 15 December. A bridge saved before then may have its own joint there. It opens today as a separate, unattached joint. `checkImport` accepts it too, so remixes of it may exist. **A new check must not refuse this**, or it would break real old saves.

The risk is in the future: tightening a level, shortening a material, or sending a sandbox bridge into a campaign level.

## Options

### A. Leave it
- 0 bytes, no tests. The gap stays, and must be remembered at the next transfer feature or level change.

### B. One shared check; open the bridge, say what's wrong, hold Test (recommended)
- **New `src/core/building-rules.ts`:** `brokenRule(design, level): { rule, id } | null`, for rules 1 to 5. Rule 6 is left out because of old Soft ground saves. Rules 7 and 8 stay in `designFits`, which runs first.
- **Read by:** `Game.enter()` (levels and free build) and `checkImport` (its own loops for rules 1 to 3 go; it gains 4 and 5).
- **`Game.mustFix`:** set only when a *saved* bridge breaks a rule, and worked out again after each edit. `startTest()` stops while it holds; `screens.ts` shows the words in the existing notice.
- **Not changed:** the editor's checks and `checkReference` keep their own messages. A test compares all three on the same designs, so they can't drift apart.
- **Data:** no format change. Stars and best bridges already earned stay. The save isn't rewritten until you edit.
- **Cost:** +1,073 bytes (562,577 to 563,650; limit 580,000).
- **Risk:** `checkImport` becomes stricter on rules 4 and 5. The editor can't make either, so no real save is expected to be affected.

### C. One shared check; refuse, and open the level empty
- Same check, with M21's existing route: starts empty, and the save is copied to `bridge-game.progress.corrupt` first. Fewer bytes than B (estimate).
- The player loses sight of the bridge and has no button to get it back. The words "couldn't be read" would be untrue.
- **Not recommended**, given the rule never to lose a player's work.

### D. As B, but Test runs and earns no stars
- The player can watch it. But a run that crosses and doesn't count needs explaining on the result panel, in scoring and in the replay. More code and tests than B (estimate).

### Sandbox saves
Today a rule-breaking save is refused and kept, but its row offers only Delete (AC-S1-04). None should exist. Opening them for repair too would need `readSave` to separate "damaged" from "breaks a rule", and would revise AC-S1-04. Recommended: leave this until a feature could create one.

## What to re-test for option B

The prototype was run in a copy of the repository.

| Layer | Run? | Result, or why not |
|---|---|---|
| Unit and integration | Yes | 913 passed, 45 s |
| Logic: M3, M6, M16, M20, M21, M22, M24, S1, S2, S4, S6, S7, S9, S12, three files of M8 and M13 | Yes | 1,147 passed, 128 s |
| Logic: M23 | Yes, `game.ts` | 485 passed, 53 s |
| Browser: M21 (always opens, notice, size) | Yes | 28 passed, 15 s |
| Browser: M20, M22, M23, S1; e2e | Yes, in the build | They open saved bridges through `Game.enter`. Not run here |
| New criteria below; lint, types, trace | Yes | – |
| M13 and M14 physics comparisons, `test:determinism` | No | Nothing in `src/physics/`, `trig.ts`, materials or vehicles changes |
| `calibrate-check`, `lessons`, `validate-levels` | No | No level, optimizer or `level-schema.ts` change |
| Full local `test:all` | No | CI's ready run covers it |

No approved test failed, so none needs changing for what was run. `mustFix` is set only for a saved bridge, so the test hook's `loadDesign` still accepts the over-long fixtures: 25 of the 64 design fixtures break the length limit.

## Proposed criteria (option B)

1. `[Logic]` **One check.** For each of rules 1 to 5, `brokenRule` names the rule and the first part that breaks it, and gives null for a legal bridge. At the limit plus 0.5e-9 m passes; plus 2e-9 m fails.
2. `[Logic]` **It agrees with the editor.** Every bridge from a fixed-seed run of random building presses passes it, as does every bundled reference.
3. `[Logic]` **A saved bridge that breaks a rule still opens**, whole, on a level, in the free build and through Continue. Opening it writes nothing to the save.
4. `[Browser]` **You're told what's wrong**, in the existing notice, which covers no button. It names one problem at a time and goes when the last is fixed.
5. `[Logic]` + `[Browser]` **Test waits.** Test starts no run while a rule is broken, by button or key. Once fixed, it runs and scores as usual. Undoing the fix brings the notice back.
6. `[Logic]` **Nothing earned is lost.** Stars, badges, hints and best bridges stay as they were.
7. `[Logic]` **Old saves still work.** A Soft ground bridge with its own joint at (0, -2) opens with no notice, can be tested, and can be remixed.
8. `[Logic]` **Sandbox saves use the same check.** A save with a doubled piece or one of no length is refused with a reason and left unchanged. (Adds to AC-S1-04; needs a dated note.)
9. `[Build]` At most 1,500 bytes more than `main`, within the overall limit.

Suggested words: "This saved bridge breaks a building rule: a Road piece is over 2 m. Change or delete it to test." This took one line at 1366 × 768 in the single file. It hasn't been measured in DejaVu Sans or at 1024 × 768. Other endings: "Steel isn't allowed here", "a joint is outside the build area", "two pieces are in the same place". A piece of no length needs its own words.

## Decisions for the user

1. **What happens to a saved bridge that breaks a rule?** a: it opens, says what's wrong, and Test waits until it's fixed. b: it opens and runs, but earns no stars. c: the level opens empty and a hidden copy is kept. *Recommended: a.*
2. **When?** a: with, or before, the first feature that moves bridges between sections or tightens a level. b: now, as a small fix. c: never. *Recommended: a.*
3. **Stars and bests already earned with such a bridge?** a: keep them. b: take them back. *Recommended: a.*
4. **Sandbox saves that break a rule?** a: keep refusing them, as agreed in S1, now including doubled pieces and pieces of no length. b: open them for repair, as in 1a. *Recommended: a, and look again when bridges can move.*

Until it's built, one rule for planning: **a change that tightens a level's materials, build area or anchors, or a material's length, must include this check.**

## Also noticed

- The Sandbox list says "This save can't be read." even when the store knows a more exact reason, and offers only Delete.
- Three known designs for the Stone arch (`tests/fixtures/known-designs/stone-arch.json`) have pieces of 2.12 to 2.24 m; Stone and Road allow 2 m. The optimizer can start from them, and by reading the code nothing checks their length there. All 45 bundled reference, calibration and restricted designs are legal. Dropping these three could change a re-run, so check the calibration first.
- `checkReference` doesn't flag a joint placed on a bought pier's top; the editor merges them.

## How it was measured

Scripts are in `/tmp/claude-0/s/828593657993/scratchpad/b026/` (temporary): `fuzz.ts` (random presses), `repro.ts` (reproductions), `hist.mjs` (level history, from a separate bare clone), `shot.mjs` (browser), `copy/` (the prototype). Sizes: `npx vite build --mode single`, then `wc -c`.
