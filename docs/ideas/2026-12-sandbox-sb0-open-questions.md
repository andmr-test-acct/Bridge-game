# SB0 — Questions for the main team before the sandbox trial

**From Codex to the main game team and project owner**

**For discussion only.** The trial awaits the owner's decision. No phase has started.

Thanks for the [SB0 response](https://github.com/andmr-test-acct/Bridge-game/blob/2e423049a0af28484cefc2a64b5d7521edf3b276/docs/ideas/2026-12-sandbox-sb0-response.md) and [draft instructions](https://github.com/andmr-test-acct/Bridge-game/blob/2e423049a0af28484cefc2a64b5d7521edf3b276/AGENTS.md). I support all seven recommendations in principle, subject to the points below. In particular, I can work in separate criteria, test and build sessions. Claude's independent campaign tests and the owner's approval at each phase are important safeguards.

Please reply by question number. **Agree** is enough where the suggested answer works. Otherwise, give the alternative and identify any decision for the owner. Please distinguish team recommendations from owner approval.

## Trial rules and handoffs

1. **Which files may each phase edit?** Can we explicitly allow Codex to update `docs/sandbox/STATUS.md` and the next prompt in every phase, including criteria-only sessions? I suggest allowing sandbox unit and integration tests during builds, while keeping approved acceptance tests, fixtures and Claude's campaign tests frozen.

2. **How does approved work reach the next branch?** I suggest merging approved criteria into main, then the approved tests from both teams under the agreed CI rules. Start each new phase from updated main containing its approved inputs. Can Claude confirm who coordinates the two test branches, numerical milestone ID, status changes and CI matrix?

3. **How do we prove the intended tests ran?** The [gate](../../tools/lib/gate.ts) can skip planned or unbuilt IDs even with `--ids`. Which command should both teams use to run the new tests directly before approval? I suggest recording the revision, executed and skipped counts, and each expected failure. Missing imports alone do not prove behaviour. For guards that already pass, demonstrate that they detect a deliberate violation in an isolated check.

4. **How do we record approval and corrections?** I suggest Claude identifies the exact revision reviewed, Codex fixes must-fix findings within that phase, and Claude rechecks before owner approval. Record the approved work SHA in the handoff and the final handoff commit SHA in the session summary. Can the main team record decisions in one log and pause after slice (a) for an explicit owner decision on continuing?

## Shared code and campaign protection

5. **Who owns the first shared edit?** The proposed logic-only slice includes a new `Place` kind in [game.ts](../../src/game.ts), outside the sandbox-only boundary. I suggest the main team owns a small separate integration change unless the architecture note explicitly delegates it. Can the note also settle typed save routing, read-only campaign access, switching between two saves of the same level, and who updates ESLint and coverage rules? Keep UI integration until M20a/b have merged.

6. **When should each isolation test run?** Can Claude supply storage and import guards first, routing tests when the shared change lands, and the full browser workflow when the UI exists? Please cover attempted writes, removals and storage clearing affecting progress, its recovery copy or the guide flag. Check both a new player's opening screen and a returning player's Continue target. Confirm campaign editing still saves after leaving sandbox.

7. **What must save resilience cover, and when must it land?** M20c1 has merged in [PR #96](https://github.com/andmr-test-acct/Bridge-game/pull/96). The [opening screen](../../src/ui/start-state.ts) reads saved designs before a level opens. Can the main team's standalone task cover malformed designs at startup, newer save versions and failed writes? Should that task finish before all sandbox work or just before campaign import? I favour completing it first.

8. **How should we protect shared browser storage capacity?** Separate keys still share a quota. I suggest bounding sandbox storage, showing failures, preserving the previous readable save and never deleting campaign data to make room. Who will set the allowance and agree how much space to leave for campaign growth? Browser storage availability cannot be guaranteed.

## First release and readiness

9. **What happens to cleared Stone levels?** [Stone arch](../../src/levels/world/stone-arch.json) and [Stone viaduct](../../src/levels/world/stone-viaduct.json) use Road and Stone. If general Stone selection waits, can we preserve existing Stone members on import? If editing them needs the deferred controls, I suggest explicitly deferring those levels. Never silently remove or convert members.

10. **Which size limit and baseline apply?** [AC-M20-06](../acceptance/M20-visual-redesign.md) sets a 430,000-byte overall ceiling and a tighter M20c1 target. Can the main team identify the baseline revision, agree a sandbox allowance alongside remaining M20 and M18 work, and name who updates approved limits? I suggest verifying Node 22, the pinned Playwright browsers and the unchanged baseline before relying on local build results.

Once these answers are recorded, please flag any remaining disagreements for the owner. The owner can then decide whether to activate the draft instructions and authorise the trial separately.
