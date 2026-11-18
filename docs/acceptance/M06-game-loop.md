# M6: Game Loop, Acceptance Criteria

**Status:** Draft, awaiting approval
**Goal:** a playable loop. It covers loading levels, the menus, terrain features, objectives and stars, the result screen, the failure banner and saving progress (§2, §7, §13).

## Levels and terrain
- **AC-M6-01** `[Logic]` (§7.3, §11).
  - Every level bundled with the game passes the level schema.
  - Each of the deliberately invalid level fixtures is rejected with an error that names the field at fault, for example "anchors[1].type: unknown value 'clay'".
- **AC-M6-02** `[Logic]` (§11). A level fixture saved with an older `schemaVersion` is upgraded to the current version, and the upgraded copy passes the schema.
- **AC-M6-03** `[Logic]` (§14.2). Levels are built into the bundle, and the game makes no `fetch` or `XMLHttpRequest` calls while it runs. A test fails if either is called.
- **AC-M6-04** `[Logic]` (§7.1). Buying a pier slot adds the pier's cost to the design and adds a fixed anchor at the slot. Selling it again removes both. Both actions can be undone.
- **AC-M6-05** `[Logic]` (§7.1). A level's anchors keep their type (rock or soil) and their pull-out capacity all the way into the simulation.

## Flow and progression
- **AC-M6-06** `[Browser]` (§2). Main menu → Level select → Build → Test → Result → (Retry | Next | Level select) all work. The browser's Back button, or Esc, takes you back one screen.
- **AC-M6-07** `[Browser]` (§2). On a fresh profile, only level 1 is unlocked. Passing level N with at least ★ unlocks level N+1. Locked levels can't be opened.
- **AC-M6-08** `[Browser]` (§2). Level select shows, for each level, the best number of stars earned, whether it's locked, and the space reserved for the assisted badge (used in M8).

## Objectives and scoring
- **AC-M6-09** `[Logic]` (§13). Both `VehicleCrossed` and `UnderBudget` are required. If either fails, the level isn't passed and earns 0 stars.
- **AC-M6-10** `[Logic]` (§13). `CostTier` gives:
  - ★ for passing;
  - ★★ when the cost is at or under the level's ★★ threshold;
  - ★★★ when the cost is at or under the ★★★ threshold.

  A cost exactly equal to a threshold earns that tier.
- **AC-M6-11** `[Logic]` (§13). A new objective that only exists in a test can be added to the registry and named in a level fixture, with no changes to the engine. It is then evaluated correctly.
- **AC-M6-12** `[Browser]` (§13). A design that's over budget can still be tested, so the player can learn from it. The result is "Not passed — over budget by $X".

## Result screen and failure banner
- **AC-M6-13** `[Browser]` (§2, §5). After a win, the result screen shows the stars earned, the cost compared with the ★★ and ★★★ thresholds, and the Retry, Next and Level select buttons.
- **AC-M6-14** `[Browser]` (§5). On a failure, the banner text follows this exact pattern: "{Material} member #{id} failed in {mode} at {utilisation}% of capacity when the {vehicle} was at {position}% of the span." The values match `SimResult.failure`, rounded to whole numbers. Anchor and mechanism failures use their own wording.

## Saving progress
- **AC-M6-15** `[Browser]` (§2). The following are saved to `localStorage`, and reloading the page restores them all:
  - the stars earned and which levels are unlocked;
  - the last design for each level;
  - the best design for each level.
- **AC-M6-16** `[Logic]` (§2). The best design is replaced only when a new result is better: more stars first, then a lower cost when stars are equal.
- **AC-M6-17** `[Browser]` (§14.3). If `localStorage` throws an error or isn't available, the game still runs. It shows one notice, "Progress can't be saved in this browser", and doesn't crash.
- **AC-M6-18** `[Logic]` (§11). Saved data that is corrupt or unreadable is put aside, and the game starts with a fresh profile and no crash. Saved data from an older version is upgraded.

## Implementation tests expected
- **Unit:**
  - the level schema validator and the version upgrades;
  - each objective;
  - working out stars;
  - the comparison that picks the best design;
  - reading and writing saved data, and upgrading it;
  - formatting the banner text.
- **Integration:**
  - level loading, then the editor, then the simulation, then the objectives, then the result;
  - a result feeding into progress, the unlocking of levels and saving;
  - pier purchase, the cost and the anchors.
- **E2E:**
  - **WF-03**, extended with the result screen;
  - **WF-04** (first-time player);
  - **WF-05** (progress survives a reload);
  - **WF-06** (over budget);
  - **WF-09** (pier trade-off), using a test fixture level;
  - **WF-10** (offline single file).

## Manual sign-off
- [ ] The whole loop feels smooth on your laptop using the single file.
- [ ] The result and banner text are clear.
