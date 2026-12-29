# Architecture notes

Design notes from the architect agent (`.claude/agents/architect.md`): one file per question, named `YYYY-MM-topic.md`. Each gives options with a recommendation; the user decides, and the decision is recorded in the milestone's criteria or `docs/design/decisions.md`.

| Note | Question | Status |
|---|---|---|
| [2026-12-level-packs.md](2026-12-level-packs.md) | How to build new level packs (first M18, "Bridges of the world") apart from the first ten, so a pack-only change re-runs a small, named set of tests, and a pack could later be an optional extension | Proposal, 2026-12-17: recommends a pack registry with the main pack frozen at ten (Option B); awaiting the user's decisions |
| [2026-12-sandbox.md](2026-12-sandbox.md) | The expanded sandbox's seams before any code: typed save destination, the `sandbox-save` place, the read-only campaign accessor, storage format and measured caps, construction rules, import checks, lint and coverage, and what each slice re-tests | Proposal, 2026-12-23 (owner decision 7); awaiting the owner's decisions |
| [2026-12-size-cuts.md](2026-12-size-cuts.md) | Where the single file can lose bytes safely, Destroy it first (B-023) | Proposal, 2026-12-28: recommends leaving the level checker and test-only functions out of shipped builds (15,093 bytes); awaiting the user's decisions |
| [2026-12-building-rules.md](2026-12-building-rules.md) | Where the building rules are and aren't checked, and one shared check (B-026) | Proposal, 2026-12-28: recommends one shared check, with a rule-breaking saved bridge opening with a notice and Test waiting; awaiting the user's decisions |
| [2026-12-game-split.md](2026-12-game-split.md) | How to break up `src/game.ts` (B-086) | Proposal, 2026-12-29: five parts in `src/game/` now (1,530 to 1,127 lines, +4,535 bytes), places and saving after S15; awaiting the user's decisions |
