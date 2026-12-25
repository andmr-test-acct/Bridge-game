# S3 tests, review 1 (Claude)

*25 December 2026. Tests written by Claude's test-writer agent, standing in for Codex while Codex is out of usage. Branch `claude/s3-tests` at 067f4ef, from main 13d5842.*

## Verdict
Good to approve once the user answers question 1. The tests cover all ten criteria and fail for the right reasons. AC-S3-01 passes on today's code, as expected, because no events means no change.

- Commits: the approved criteria alone (155b950); a stub that never throws (28f96a1: `event-plan.ts`, `events/engine.ts`, `replay/event-history.ts`); then the tests (067f4ef). S3 is "planned" and in CI group e. No `node_modules`.
- Results: logic 98 run, 86 failed, 12 passed; browser 6 run, 5 failed, 1 passed. Lint, typecheck, `npm test` (845 of 845) and trace (S3 10 of 10) all pass.
- Already passing, for good reason: AC-S3-01 (ordinary runs unchanged); the ordinary-words, rule-list and static-solver guards; the existing import bans; ordinary replay frames; and ordinary pixels. The pixel guard was shown to catch a 1 px change, which was then reverted.

## Assumptions I accept
- Names the architecture note doesn't give: `events.command({ type: 'shake', strength })`, `EventHistory` for the 1,200-frame cap, `ReplayFrame.event { offset, acceleration, acting }`, and hooks `openEventReplay`, `getReplayEvent`, `getDrawnGround`. The build may refine them with Claude's agreement.
- The starter uses seed 1. The 480-frame sweep keeps traffic repeating from frame 0 and starts the shake at frame k, matching the evidence's press moments. (With a waiting car, every run would be the same.)
- The mechanism card may speak in an event run without "during the earthquake", since it describes no moment.
- AC-S3-07's "PR A changes nothing in ui/render/replay/game/storage" is checked in review, by diff, not by a test.

## For the user
1. **The event explanation is wrong when the car isn't on the bridge.** It says "while the bridge was carrying the car". Proposed revision: keep that clause only when the vehicle was on the bridge. Otherwise: "The earthquake shook the ground under the supports. A bridge that is fine for ordinary traffic can still break when the ground moves." This changes an approved criterion (AC-S3-06), so it needs a dated revision with the user's agreement.

## For the build
- WebKit isn't covered for `hashes-events.json`, because acceptance CI installs Chromium only. The build adds a spec in `tests/determinism/` that runs the event fixture in both browsers, as AC-S3-03 asks.
- The sweep is capped at 600 s; expect 1 to 2 minutes once built.
- AC-S3-10's spec checks the overall limit, still 470,000 on main, so it passes only after the raise. That's expected: S3 merges after the raise.

## Outcome
The user agreed the revision and approved the tests (2026-12-25). The criterion and `messages.test.ts` are updated on both branches.
