# Architecture notes

Design notes from the architect agent (`.claude/agents/architect.md`): one file per question, named `YYYY-MM-topic.md`. Each gives options with a recommendation; the user decides, and the decision is recorded in the milestone's criteria or `docs/design/decisions.md`.

| Note | Question | Status |
|---|---|---|
| [2026-12-level-packs.md](2026-12-level-packs.md) | How to build new level packs (first M18, "Bridges of the world") apart from the first ten, so a pack-only change re-runs a small, named set of tests, and a pack could later be an optional extension | Proposal, 2026-12-17: recommends a pack registry with the main pack frozen at ten (Option B); awaiting the user's decisions |
| [2026-12-sandbox.md](2026-12-sandbox.md) | The expanded sandbox's seams before any code: typed save destination, the `sandbox-save` place, the read-only campaign accessor, storage format and measured caps, construction rules, import checks, lint and coverage, and what each slice re-tests | Proposal, 2026-12-23 (owner decision 7); awaiting the owner's decisions |
| [2026-12-sandbox-disasters.md](2026-12-sandbox-disasters.md) | Sandbox disasters (Destroy it, Survive it): measured size and headroom, cost of each disaster, how to pay for it (limit, second file, compressed chunk, scope), where the event engine lives so campaign levels can reuse it, and what each step re-tests | Proposal, 2026-12-25: recommends phases (earthquake first) and one limit raise with phase 1 (working figure 560,000); awaiting the user's decisions |
