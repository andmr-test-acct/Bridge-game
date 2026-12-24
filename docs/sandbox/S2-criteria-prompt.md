# Prompt: S2 Sandbox screen, criteria (Codex)

Read AGENTS.md (Sandbox milestone), CLAUDE.md, docs/sandbox/decisions.md and STATUS.md, docs/acceptance/S1-sandbox.md, AC-M20-02 in docs/acceptance/M20-visual-redesign.md, and docs/design/sandbox-menu-options.md (option B).

**The user's decisions (2026-12-24):**
- **Option B.** Sandbox on the opening opens its own Sandbox screen with **Free build** and **Remix a level**, and your saved remixes below. The separate **Remixes** button on the opening goes.
- **Keep it flexible and cheap.** The user expects to revisit this as the sandbox grows. Reuse S1's panel pieces where you can; don't invest in new visuals.
- **No place for earthquakes yet** (decided in the weather chat), but don't make one hard to add.
- From the design review: Free build becomes two taps; Menu inside a sandbox returns to the opening.

Write S2's criteria in a new `docs/acceptance/S2-sandbox-screen.md` (AC-S2-01 onwards), one slice of about 6 to 8 criteria. Cover: the opening's buttons (revising AC-M20-02 with a dated note), the Sandbox screen and its two choices, your remixes on it (keeping S1's AC-S1-24 to 30 behaviour), Back and the browser's Back button, existing free-build saves untouched, keyboard and screen-reader use, layout on a laptop and an iPad in landscape, and size.

List every approved criterion and test it changes, by file and title, with the proposed change (at least AC-M20-02, AC-S1-14, 22 and 23, and the tests that press `menu-sandbox` or `menu-remixes`). Count them. Propose a size allowance.

**Questions for the user,** numbered, each with a recommendation: at least (1) which of the design review's list ideas, if any (a level picture per row, rows as cards, quieter actions), given "don't invest too much"; (2) whether the Free build card shows anything about your current free-build bridge.

Wait until `codex/sb-fix-build` has merged before you start writing in earnest only if you need its code; the criteria can be drafted from `main` and S1's approved criteria now. Push to `codex/s2-criteria` for Claude's review. No PR. Give the full base and pushed SHAs.
