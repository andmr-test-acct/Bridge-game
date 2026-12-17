# Architecture notes

Design notes from the architect agent (`.claude/agents/architect.md`): one file per question, named `YYYY-MM-topic.md`. Each gives options with a recommendation; the user decides, and the decision is recorded in the milestone's criteria or `docs/design/decisions.md`.

| Note | Question | Status |
|---|---|---|
| [2026-12-level-packs.md](2026-12-level-packs.md) | How to build new level packs (first M18, "Bridges of the world") apart from the first ten, so a pack-only change re-runs a small, named set of tests, and a pack could later be an optional extension | Proposal, 2026-12-17: recommends a pack registry with the main pack frozen at ten (Option B); awaiting the user's decisions |
