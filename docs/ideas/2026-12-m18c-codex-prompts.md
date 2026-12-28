# M18c with Codex: the two prompts

Decided by the user, 2026-12-27: **1a** (a card shows its real bridge's drawing once you've beaten the level), **2a** (size limit 580,000 bytes), **3c** (Codex updates the tests, then a new Codex chat builds; Claude reviews both).

## Prompt 1: update the criteria and tests (paste into a new Codex chat)

```
Read AGENTS.md first. This task updates M18c's criteria and tests to match today's game. It is not a build: don't change src/.

I agree (2026-12-27) that for this task you may edit M18c's criteria, its tests and fixtures, tests/m18-updates/, the earlier tests that M18c changes, and the size limit. This overrides AGENTS.md's "never change them" for the changes below only. Mark every changed criterion "*Revised 2026-12-27 (reason)*".

Branch: codex/m18c-tests, from origin/main, then merge origin/claude/m18c-tests (over 900 commits behind). Three docs conflict: take main's docs/PLANNING-SESSION.md; in docs/acceptance/README.md and M18-real-bridges.md keep main's text and add the branch's M18c changes.

Read only: the "M18c" section of docs/acceptance/M18-real-bridges.md, the "M18c" section of tests/m18-updates/README.md, and docs/ideas/m18c-update.md.

Changes:
1. Bring everything up to today's game: the new toolbar, "stretched" where players used to read "pulled", M17a's engineer's cost, and anything else a test trips on. m18c.patch is old: check each change in it still applies and is still right.
2. ID clash: main's AC-M18-61 is now the "Coming soon" cards. Give the branch's stamp and size criteria (its 61 and 62) new IDs after the highest on main, in the criteria, test names and notes. Main's 61 keeps its ID.
3. "Coming soon": with three more real levels the pack shows fewer of these cards, still counting up to ten. Update its tests.
4. New criterion, with the next free ID, and its tests: on the level selection, a Bridges of the world level shows its card's drawing (card.picture) in place of the empty scene once that level's card is in your Bridge book. Before that it looks as it does today. All six levels. The main pack doesn't change. The drawing fills the thumbnail frame, cropped at top and bottom; if that cuts off something important, say which and propose a fix. No new drawings.
5. Size: the overall limit becomes 580,000 bytes (was 550,000), everywhere it is asserted for the current game. M18c's own growth allowance: measure with a throwaway build you don't commit, and propose a number. Drop its out-of-date totals.

Don't loosen a test just to make it pass. For every changed number or expectation, list old, new and why in docs/ideas/m18c-test-changes.md.

Prove the new and changed tests fail for the right reason on today's game (AGENTS.md says how), and that they can pass, against a throwaway version of M18c you don't commit. Don't edit physics, materials or tests/milestones.json statuses. No pull request.

Finish with: branch, full commit ID, pushed or not, counts of tests run, passed and failed, and any question for me.
```

## Prompt 2: build (a new Codex chat)

Reviewed by Claude, 2026-12-28: `63b04aae` passed. Pasting this prompt is the user's approval of the tests and of the two changes in it.

```
Read AGENTS.md first. Build milestone M18c. The approved criteria and failing tests are on codex/m18c-tests at 63b04aae2b3d78db7a8364bc426c2013b19052f6. Create codex/m18c-build from it, then merge origin/main.

Read: the "M18c" section of docs/acceptance/M18-real-bridges.md, the "M18c" section of tests/m18-updates/README.md and docs/ideas/m18c-test-changes.md.

You may change, for this milestone: src/levels/, the level selection (its pictures, src/ui/level-select.ts, its styles) and anything else a criterion names; tests/milestones.json; the fixtures the test README says to move; and apply m18c.patch with git apply --3way.

I also approve these three test changes, and no others. Mark the criteria "*Revised 2026-12-28 (reason)*".
1. AC-M18-64 and m18c-pictures.spec.ts: the crop is not centred for three drawings. Vertical position: stone-arch 38%, tied-arch 32%, steel-arch 28%, the other three 50%. Horizontal stays 50%.
2. AC-M18-63 and size-m18c.spec.ts: the growth allowance is 17,000 bytes, not 16,000.
3. size-m18c.spec.ts: set MAIN_BEFORE_M18C to the single-file size of the main you merged, measured with npm run build:single. Report it.

Say which shared files you touched. Don't change physics, materials, or any other criterion or acceptance test. If one looks wrong, stop and ask.

Run the checks in AGENTS.md. Quote npm run probe for any claim about a level. Report the single file's size before and after. No pull request.

Finish with: branch, full commit ID, pushed or not, what you checked, and what I should look at in a play-test.
```
