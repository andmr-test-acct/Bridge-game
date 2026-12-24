# M17a: the engineer's badge and the gap to the engineer's cost. Planning brief

Brief for one planning chat, started 2026-12-24 by the coordinator chat (session_017SqYsdqHNSCjpBk2Tk7GLh), which monitors it. Branch: `claude/m17a-planning`. Where older notes differ, this brief wins.

## What the user decided (2026-12-24)
1. M17 is slimmer (`docs/ideas/2026-12-m17-slim.md`) and is built in **two slices**. **This chat plans only the first, M17a:**
   - the **gap to the engineer's cost**: how far your best bridge is from it;
   - the **engineer's badge**, for matching or beating that cost;
   - on **levels 1 to 10 and the real-world bridges**.
2. **M17b, the bonus challenges, comes later.** Don't write criteria for it. "Your best bridge already in place" belongs to it too. Only note anything in M17a that would make M17b harder.
3. Weather is its own milestone. There is no Heavy loads pack.

**Agreed earlier (2026-12-18, `docs/acceptance/M17-parked.md`) and still the starting point:** the gap shows only with three stars and a cost above the engineer's. The engineer's cost is one fixed figure per level, shipped in the game, and it doesn't follow later calibration.

## Find out first, on today's `main`
1. **The engineer's cost for each level that's in the game** (ten main levels and the three real-world bridges). What does each level's `calibration` hold, how fresh is it, and does the design still pass? Can a player reach that cost with the game's own grid and tools? Quote what `npm run probe` prints. If a cheaper bridge turns up easily, the badge is worth less: say so.
2. **How far three stars is from the engineer's cost** on each level. Where the two nearly meet, the gap hardly ever shows.
3. **What's saved today** (`src/storage/progress.ts`): is the best cost enough to work out the badge, with no new saved data? What about a best cost earned with help, or with the shown solution? And saves from before M17a: do players get badges at once?
4. **Where it would show:** the win panel (M20b's best-cost line, `src/scoring/best.ts`), the level selection cards and the Bridge book. Check there's room on a laptop and on the iPad (1024 × 768).
5. **Size:** `main` is 418,639 bytes, the limit is 470,000, and M17 as a whole has about 5,000 in the plan. Estimate M17a's part.

## Then write
1. **Draft criteria** in `docs/acceptance/M17a-engineers-badge.md`, in the style of `docs/acceptance/M20b-test-and-results.md`: about 6 to 8, each marked `[Logic]`, `[Browser]`, `[Build]` or `[Manual]`. Check which AC-M17 numbers may be used in `docs/acceptance/M17-parked.md` ("IDs"): withdrawn ones are never reused.
2. **Mock-ups:** the win panel and the level selection, on a laptop and the iPad, made from the real game in a throwaway copy. Show the user pictures at 2x; keep compressed copies in `docs/design/mockups/`.
3. **Which approved criteria and tests would change,** as a list. Leave the originals alone until the user agrees.
4. **Questions for the user,** numbered, at most 10, each with a recommendation. Include: the words for the gap and the badge; whether help rules out the badge; what happens to a badge if we ever change a level's engineer's cost; and whether the gap shows a figure or only a hint of how close you are.

**Then stop and wait for the user.** No tests until they approve the criteria, and nothing in `src/`.

## Limits
- Commit only documents under `docs/`, and only to `claude/m17a-planning`. **No pull request.** Nothing under `src/`, `tests/` or `tools/`.
- Leave `docs/PLANNING-SESSION.md`, `docs/BUILD-SESSION.md`, `docs/REQUIREMENTS.md` and `docs/acceptance/README.md` alone: the coordinator chat keeps them. Other chats are working on the sandbox (S1 and S2) and M18c.
- **Never show or describe solutions of main levels 9 and 10,** in chat, notes or pictures. The repository is public. Report only costs and pass or fail for them.
- Search for cheaper designs in short runs (about a minute each). Don't start long optimiser runs without asking.
- Follow `CLAUDE.md`: plain English, British spelling, short sentences. Work through it yourself, without subagents. Commit and push after each part.

## Reporting
Message the coordinator chat with `send_message` when the draft and the questions are ready, in about 15 lines. Decisions come only from the user, in your chat.
