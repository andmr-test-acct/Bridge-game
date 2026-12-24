# Prompt for the M18c tests chat (Covered wooden truss, Tied arch, Steel arch)

The user, 2026-12-23: "Yes for m18c tests", to run beside the M20b build.

---

You are a planning chat for three more world levels, M18c (AC-M18-28 to 32). Task: bring the approved criteria up to date with today's game, get the user's answers, then write the failing tests. No building, and never change `src/`.

**0. Branch.** Work on `claude/m18c-tests`, started from `origin/claude/modest-pasteur-46ep1k` (the latest `main` plus planning notes). Push only there. Other chats are working at the same time: M20b (Test bar, win panel, hint panel) and the sandbox. Don't touch their files. In `docs/PLANNING-SESSION.md` change only M18c's own lines.

**Read, narrowly:** `CLAUDE.md`; in `docs/acceptance/M18-real-bridges.md` the M18c part ("## M18c: approved 2026-12-18" to "## Pass 2 probes (M18c"), and by grep AC-M18-16 (cards), 25 and 26 (the latest level, as the pattern) and 46 to 60; `docs/ideas/2026-12-review-direction.md`, "M18 resume checklist"; `docs/ideas/m18b2-hint-wording.md` and the rules at the top of `m19b-hint-wording.md`; `docs/ideas/m18-bridge-facts.md`; `src/levels/world/`; the Railway truss's tests in `tests/acceptance/m18/`; `tests/m18-updates/README.md`; `.claude/agents/test-writer.md`.

## Part 1: what has changed since the approval
The criteria date from 2026-12-18. Later decisions the user has already made apply to these levels too. Check at least:
- **Numbers.** Write the three draft level files and designs in your scratch folder and probe them again on today's code (`npm run probe`, with `--margin`, `--heavier`, `--wrong`). Quote what it prints. If a number has moved, say so; don't quietly change it. The Tied arch depends most on its soil limit.
- **Hints.** They must be in the plainer style from the start, with a "Why?" for hints 1 and 2. Draft them, and probe every claim in them. M18b2's review found two approved hints that were wrong or misleading.
- **Cards** (M18b3, M18b2): each now has a drawing, an `about` text and a link. Draft them. Facts come only from verified rows of `m18-bridge-facts.md`. The Sydney Harbour Bridge's "why" and "more" still need a source: this blocks shipping, not the tests. `en.wikipedia.org` can be reached.
- **The level selection** (M20c2): picture cards, locked levels as a number and a padlock with no name, and room for six world levels on a laptop and an iPad. The Bridge book doesn't name locked levels.
- **The toolbar and grid** (M20a): the Tied arch and the Steel arch open on the 0.25 m grid, so the short grid message shows there; the Covered wooden truss opens on 0.5 m. Lay road is hidden or greyed out by the rules of AC-M20-17.
- **M20b** (approved, not built: `docs/acceptance/M20b-test-and-results.md` on `claude/m20b-requirements`): the longest level name, "Covered wooden truss", is the next level after the Stone arch and must fit on the Next button.
- **New order in the pack:** what happens to a player who already has stars on the Stone viaduct or the Railway truss. Check it, don't assume it.
- **Size:** measure a throwaway version, and suggest a target. `main` is 395,071 bytes, M20b may add 3,600, and the overall limit is 430,000. Say what is then left for M18d.

Write what you find in `docs/ideas/m18c-update.md`: the hint and card wording as the player will read it, the changed criteria side by side with today's, and mock-ups of the level selection with six world levels. Changes to approved criteria are proposals until the user agrees.

**Then stop and ask the user** in this chat: numbered questions, each with a recommendation, so they can answer in one message. Keep it short.

## Part 2: the failing tests (after the user's answers)
Tests that don't depend on the answers (geometry, designs, physics) can be written while you wait.
- Follow the pattern of the Railway truss's tests. Read counts and the last level from `WORLD_LEVEL_JSON`, so M18d won't have to change them.
- Hint and card words live in one file, as `tests/fixtures/m18/wording-b2.json` does.
- Changes to earlier tests go in a **patch**, `tests/m18-updates/m18c.patch`, never whole-file copies. M20b will be merged before M18c is built, so say what to check again then.
- **Prove them:** they fail on today's code for the right reason, and pass against a throwaway version in your scratch folder (not pushed). Run the earlier tests the levels touch against it too.
- Prefer logic tests to browser tests. Use the fake clock; never wait for a crossing in real time. Give a test that runs whole crossings its own time limit: GitHub's slower machines take about eight times as long as here.
- Where a browser test measures to the drawn letters, leave 1 px spare: CI's font hinting rounds differently.
- Mark agreed changes "*Revised YYYY-MM-DD (reason)*". IDs never change.

**Save as you go:** commit and push after each part. Long runs (over about 2 minutes) go through `npm run test:frozen` as tracked background tasks. At most 3 browser workers at once.

**Rules:** no pull request, merge or build; the user decides those. Never show or describe solutions to main levels 9 and 10; the repository is public. (World levels' reference designs are already in the criteria.) Plain English, British spelling, short sentences.

**Message the design-review chat** (it started you) twice: when your questions are with the user, and when the tests are ready. Say the commit, what you found, and what you didn't check. It checks your work, but the user's answers come only from the user, in this chat.
