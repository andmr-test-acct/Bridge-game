# Earthquake and wind: research, a playable trial, then a design round

Brief for one chat, started 2026-12-24 by the design-review chat (session_017SqYsdqHNSCjpBk2Tk7GLh), which monitors it. Branch: `claude/weather-research`. It updates `earthquake-wind-planning-prompt.md` (2026-12-16): read that for the ideas and the physics notes, but **where the two differ, this one wins**.

## What the user decided (2026-12-24)
1. **Focus:** earthquakes in depth first. Then wind, more lightly. Then one page comparing snow, floods and heat.
2. **A trial you can play comes before any mock-ups.** Whether it's fun is the biggest unknown.
3. **Where it appears is open, and the user decides it later:** an extra on levels you've passed, its own set of levels, or the sandbox. Don't recommend one before the user has played the trial, and don't design as if it were settled. Do note what each would need.

Nothing else is decided. This work has no milestone number (**M17 is Replay, not this**). It's step 10 in the build order, where the user chooses between this and the Heavy loads pack; your findings should help with that choice.

## Limits
- **Research only.** Commit nothing under `src/`, `tests/` or `tools/`, and no criteria. Commit notes under `docs/`, and only to `claude/weather-research`. No pull request.
- **Trial code is throwaway.** Change the game in a scratch copy (a git worktree in your scratchpad). Save it as a patch in `docs/ideas/weather-trial/`, with the commit it applies to, so it isn't lost.
- Other chats are building the sandbox, and M18c comes later. Your notes must not edit files they use. Leave `docs/PLANNING-SESSION.md`, `docs/BUILD-SESSION.md`, `docs/REQUIREMENTS.md` and `docs/acceptance/` alone: report to the design-review chat, which records decisions.
- **Never show or describe solutions of main levels 9 and 10,** in chat, notes, pictures or the trial. The repo is public. You may run their designs and report only pass or fail and the margins.
- Quote measured numbers only ("Probe before you promise" in `CLAUDE.md`). Say plainly what you didn't check: you can't test a real iPad.
- Do the work yourself, one part at a time. Commit and push after each part.

## Part 1: the earthquake
Start with the assumptions in the old brief's step 0, checked against today's `main`. Then find out:
1. **The physics.** `src/physics/loads/modifiers.ts` gives a modifier only joint positions. Shaking needs each joint's mass. What is the smallest sound change? What about vehicles, soil anchors, piers and cables? Is pushing the joints really the same as moving the anchors here, vehicles included?
2. **The motion.** A seeded shake, side to side with a little up and down, and a few strengths. How does the result change with strength, length and rhythm? Does a bridge's own sway matter (resonance), or is only the peak force felt?
3. **Does it change how you'd build?** Run each level's reference design, and its cheapest known design where one exists, at each strength. Which survive, what breaks first, and what does the cheapest repair cost? Say honestly where it makes no difference. The rule used so far: the usual cheapest design fails, or costs clearly more.
4. **Fairness.** Does a tiny change in the design flip the result? Is the result the same every time?
5. **Same on every device.** Compare Node, Chromium and, if you can run it, WebKit. Use `src/core/trig.ts`, not the engine's own trig.
6. **Force Analysis.** Does an "equivalent static" sideways force predict what the shaking breaks? If it doesn't, say so: a view that misleads is worse than none.

## Part 2: the trial you can play
One HTML file that opens by double-clicking, with a small test menu: choose a level, choose a strength, try your own bridge or a ready-made one, and see it shake. Rough drawing is fine, but the shaking must be visible, and gentle when Reduce Motion is on. No main level 9 or 10. It must not touch the player's own save: use a separate storage key, or none. Test it in Chromium at laptop and iPad sizes, then send it to the user in your chat, with at most five short questions about how it felt. **Then stop and wait for the user.**

## Part 3: wind, more lightly
Do this while you wait for the user, once Part 2 is sent. Real wind mostly pushes a bridge sideways across the river, which a side view can't show. Look at gusts lifting and dropping the deck, and drag on tall towers and cables. Is there enough there to change how you'd build? Add it to the trial only if it's cheap. Then one page comparing snow, floods and heat: realism, what each would teach, the work and the risk.

## Part 4: the design round
**Only after the user has played the trial and answered.** Mock-ups of the warning before a test, the shaking, what failed and why (with new explanation cards), Force Analysis, and the Reduce Motion version. Follow `docs/design/brief.md` and `docs/design/m20c-design-round.md`. Then a numbered list of decisions with recommendations, including where it appears. Stop there: criteria wait for the user, and for M17's plan of how extras unlock and are saved.

## Reporting
- Notes go in `docs/ideas/2026-12-weather-research.md`: the answer first, then the evidence. Technical design goes in `docs/architecture/2026-12-weather.md`.
- Estimate the size each part would add to the single file (412,292 bytes now; the overall limit is 470,000, and about 464,000 is spoken for).
- Message the design-review chat with `send_message` after each part, in about 15 lines: what you found, what you pushed, and anything you need. Decisions come only from the user, in your chat or relayed as a quote.
- Style: plain English, British spelling, short sentences. Number the questions, and give each a recommendation (except where it appears, before the trial).
