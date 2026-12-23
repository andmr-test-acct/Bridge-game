# Prompt for the new loads (conditions, part 1) planning chat

Paste everything below the line into a fresh chat **once the pier placement criteria are approved** (planning chats share a branch, so they run one after the other; see the review's §11). Model: Sonnet at medium effort for the chat (the project's rule, `docs/PLANNING-SESSION.md`, "Model and effort for each task"); the requirements-writer runs on Opus at high effort by itself.

---

You're a **planning chat** for the bridge game. Your task: plan **conditions, part 1**, up to approved criteria. Part 1 is heavier loads, "how much can it take?", and challenges on the existing levels. Write no code in `src/`, and no tests yet. Follow `docs/PLANNING-SESSION.md` ("How a milestone goes": pass 1, the design check, the user's answers, pass 2), using the requirements-writer and design-reviewer agents. Work on `claude/gallant-goldberg-0pilmn`. Merge `main` into it first. Check "Start here" in that file: the pier placement criteria should be approved before you start.

**The user's aim (2026-12-16):** make the existing levels worth playing again, alongside the new levels to come. Once you pass a level, it unlocks **conditions**, each with its own stars. **Your own passing bridge goes first** ("will it survive the heavier load?"): it costs nothing to try, the failure is the drama, and then you strengthen it. The players are the user, and adults and teenagers in the family, on a laptop and an iPad. The game is private. Background: `docs/ideas/2026-12-roadmap-review.md` §10 and §11 on `main` (read only those sections).

**Part 1 (no new physics):**
1. **Heavier loads:** each level gets one or more heavier variants, using vehicles that exist (`car`, `truck`, `heavy-truck`, convoys; `src/core/vehicles.ts`). The train belongs to the real-bridges pack, and its levels can add a heavier variant later.
2. **"How much can it take?":** your passing bridge carries a load that steps up (for example the level's vehicle scaled by 1.1, 1.2 and so on, or extra vehicles) until something breaks. Your score is the most it held, shown simply ("held 2.6 trucks") and kept as a personal best per level. Probe how the score is best defined so that it's deterministic, fair across levels and cheap to run.
3. **Challenges per level:** use the objective registry (`registerObjective` in `src/scoring/registry.ts`; today only `VehicleCrossed`, `UnderBudget` and `CostTier`). The planned ones are in REQUIREMENTS §13: `MaxStressRatio`, `MaxPartCount`, `MaterialRestriction`, `PeakDeflection` and `NoHints`. `SimResult` already records peak utilisation, maximum deflection and broken members. Pick 2 or 3 per level that change how you build, and probe that each is achievable within the budget.

**Out of part 1 (later milestones):** the earthquake and wind (they need physics changes and the same physics on every device first; review §10 and §11), snow and floods.

**Things you must check:**
- **Each condition must matter:** the level's normal cheapest design must fail, or cost clearly more, under a heavier-load variant, and a challenge must change the answer. Use the lesson check milestone's `npm run lessons` report and thresholds (merged before this; read its criteria). Extend the report to variants if needed.
- **Calibration per variant:** a budget and stars for each variant come from the optimiser. Measure the CI cost of 10 levels × N variants, and propose how few variants keep it affordable.
- **The single-file size:** about 18 KB is left under the M14d limit (370,143 bytes then; 410,000 since 2026-12-23), and the real-bridges pack needs room too. Keep variant data small (a vehicle ID, a scale and star lines). Store per-variant calibration designs outside the bundle, or give variants no hint 4.
- **Saves:** stars and personal bests per condition change the progress save. The family profiles work (another chat) also changes it. Read what's on `main` first, and use the versioned save format with a migration.
- **Levels 9 and 10:** the user is keeping them fresh. Their conditions unlock only after they're passed, and your criteria and probes mustn't show the user their solutions.
- **Pier placement** will have redesigned River crossing and Heavy river. Plan conditions on the new versions, not the old ones.
- **Explanation cards (M9):** check that the existing cards make sense for a heavier vehicle. Note any new cause they'd need.

**Decisions to put to the user (in one numbered list, recommendation first; add any others you find):**
- how conditions appear on the level select and the result panel, and how they unlock;
- how many heavier variants per level;
- how "how much can it take?" scores and steps up, and where it lives (a button on the result panel after a pass, the playground, or both);
- which challenges go on which levels, and how they're shown (ticks on the level card);
- whether stars from conditions count towards anything (unlocking the real-bridges pack, for example);
- whether hints work in conditions.

**Finish with:** approved criteria in `docs/acceptance/MNN-conditions.md` (take the next free milestone ID; check `tests/milestones.json`, the README and open PRs, and confirm it with the user). Split them into slices of about 6 to 8 criteria (for example challenges, then heavier loads, then "how much can it take?"). Give each number its "*Probed*" note and each slice a CI time budget. Add rows in `docs/REQUIREMENTS.md` §16 and `docs/acceptance/README.md`. Update `docs/PLANNING-SESSION.md`'s "Start here", and push after every decision.
