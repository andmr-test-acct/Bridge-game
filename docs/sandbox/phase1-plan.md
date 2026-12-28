# Sandbox disasters: phase 1 plan (approved by the user, 2026-12-25)

> **History, not a to-do list.** What's left is on the backlog board (`CLAUDE.md`, "The backlog").

*25 December 2026. The order is the user's choice: A+B, C, the monster, D, then E last.* Design: `docs/design/sandbox-disasters/round-2/README.md`. Architecture: `docs/architecture/2026-12-sandbox-phase1-steps.md`. Measured sizes: `codex/sb-prototype` (`docs/sandbox/prototype-size.md`).

Nothing merges until the limit rises to 531,000, which happens after Force Analysis merges and before the toolbar. Each slice goes through the usual steps: criteria (the user approves), tests (Codex, reviewed by Claude), build (Codex, reviewed by Claude, with the main lane reviewing shared code), then merge on the user's yes.

| Slice | What you get | Criteria (about) | Bytes (prototype) | Depends on | Main lane reviews |
|---|---|---|---|---|---|
| **A+B: the engine** | Disasters in the simulation, deterministic; the earthquake (Strong, Severe, Extreme); disaster damage has its own cause and its own failure messages; replay and drawing of a disaster. Nothing a player can reach yet | 7 | about 6,000 | A: nothing. B: Force Analysis merged | Yes, both PRs (A, then B) |
| **C: Destroy it** | The Destroy it screen: the starter bridge, strength and Shake it, Traffic on/off with the empty-road line, Edit and Put it back, first break named, replay with Skip, end cards, the held ending with closest-call replay, paper confetti for Extreme, the "disaster moment" label in Force Analysis. Reached from the current Sandbox screen | 8 | about 13,000 | A+B | Confetti (`celebration.ts`), Force Analysis label |
| **The monster** | The second disaster, aimed (target and default aim), in Destroy it | 6 | about 4,000 (inside 531,000) | C; a short design round with real evidence, like the earthquake's | Only if shared code changes |
| **D: the landing** | Two doors (Destroy it, Build it) with Your bridges below; Carry on at the top right; the starter as a row. Revises S2's screen (AC-S2-01 to 07, dated) | 7 | about 2,500 | C | No |
| **E: from the campaign** | "Try it in the sandbox" on the victory screen (the shared rules); temporary copies; ask before leaving an edited copy; Save a copy (the `copy` start, AC-S1-01 revised) | 7 | about 5,500 | C, D | Yes: victory screen, `src/game.ts` return route |

Phase 1's share is 30,000 (measured 26,074, plus about 1,000 for door pictures and about 3,000 spare), approved by the user with A+B's criteria. The monster's 4,000 is separate, inside the 531,000.

## Re-tests (what CI's ready run adds to each slice's own tests)
- **A+B:** M5, M9, M13, M14, M18, M23 and determinism. The ordinary physics fixtures must stay byte for byte the same.
- **C:** S1, S2, M23 (Force Analysis label, confetti).
- **The monster:** C's tests, plus determinism.
- **D:** S1, S2, M20, M21, M22 (the opening and saves).
- **E:** M13, M23 (the victory screen), S1, M22 (saves).

## Still to settle as we go (no decision needed now)
- The monster's design round: its target, its default aim, and evidence that it works on the starter and on survivors.
- In C's criteria: whether the flag's small confetti also plays (the main lane suggests only the big one).
- A real-iPad opening-time check at phase 1's play-test (decided earlier).

## Changes, 2026-12-26 (the user)
- **E (S7) is split in two, so the campaign link isn't lost:** **S7a**, the sandbox part (Save a copy; ask before leaving an edited copy), before the play-test; **S7b**, "Try it in the sandbox" on the campaign's victory screen, after the play-test.
- **Added before the play-test:** S8, a monster truck (sandbox only); S9, rock fall with a meteor as its Extreme; S10, the snowstorm (deferrable if the rest takes long).
- **Size:** a limit raise, decided with the main lane from measured trials.
