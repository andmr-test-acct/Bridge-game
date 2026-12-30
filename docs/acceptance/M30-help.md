# M30: the new Help, in the levels (B-098, first slice)

**Status: built and signed off 2026-12-30** (you played it, AC-M30-10). Criteria approved the same day.

Words: approved 2026-12-30 in the Help redesign chat, section 1 of `docs/design/2026-12-help-and-forces-wording.md` on `claude/bold-archimedes-f3ne9j` (read at 5e46c20). Findings: [2026-12-help-review.md](../design/2026-12-help-review.md). Built after the sandbox's B-077.

## Decisions (you, 2026-12-30, all three as recommended)
1. "Other keys" reads **"Delete removes the piece you selected. During a test, P pauses and S is slow-mo"** (new words; the buttons' own rows show their keys).
2. The How hard? key and the buckling card are in this slice (AC-M30-07 and 08).
3. Plain words in All the forces are not here: their own slice after the result lines.

## Not in this slice
Help in Create, Discover and Survive; the "What does this mean?" links (and so hiding Demos when Help opens from a result); the result lines; the support peak; All the forces.

## Criteria
Sizes as before: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the test font. "Tap" reads "Click" by mouse.

- **AC-M30-01** `[Browser]` (revises AC-M23-34). **Four tabs:** How to build, Materials, What the buttons do, Reading the forces. Help opens on How to build. With everything unlocked, no tab scrolls at any of the three sizes, and the sheet keeps one size from tab to tab. No text wraps under its picture.
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* Help opens on How to build from the Help button; "What does this mean?" links open Reading the forces (AC-M32-06).
  - *Measured 2026-12-30* on a rough version with these words (and a longer "Other keys" row), Suspension: about 491 px tall at both mouse sizes, no scroll. By touch, How to build is 518 px and the rest 504, so the build must even them.
- **AC-M30-02** `[Logic]` + `[Browser]` (revises AC-M23-35). **How to build,** in this order, at most 12 entries: **The goal**, "Get all the traffic across without going over budget"; **Stars and the badge**, "Spend less to earn more stars. Match our engineer's cost for the badge"; Road first, Triangles, Build taller, Mirror, Change a piece, Building below, Piers (words as today); **Bridges of the world**, "Some start with towers in place. Keep the ship channel clear"; **Demos**; Moving around (as today, still last before "Still to come"). The goal and Stars are there from the start; Bridges of the world from when Cable-stayed is open; the rest open as today. No picture shows a level's answer.
- **AC-M30-03** `[Browser]` (revises AC-M23-36). **Demos is one entry in How to build,** not a tab: two buttons, "Your first bridge" and "Three ways to build faster", on every level from the start. Each plays and returns as today.
  - *Revised 2026-12-30 (M32; the user agreed), [M32-result-lines.md](M32-result-lines.md), from its build:* no demo buttons when Help opens from a result or Help me fix it (AC-M32-08).
- **AC-M30-04** `[Logic]` + `[Browser]` (revises AC-M23-57). **Materials** say how long a piece can be, and each number equals the materials table's:
  - Road: "The only one wheels can roll on. Up to 2 m a piece"
  - Wood: "Light and cheap. Up to 2 m a piece"
  - Steel: "Much stronger than wood, at three times the price and weight. Up to 4 m a piece"
  - Cable: "Pulls, but never pushes. Up to 10 m a piece"
  - Stone: "Strong when it's squeezed, weak when it's stretched. Up to 2 m a piece"
  - What unlocks each, and the "Unlocked" label, stay as today.
- **AC-M30-05** `[Browser]` (revises AC-M23-15). **What the buttons do** keeps its three columns and adds or changes:
  - Cancel: "Stops the piece you are placing". Levels: "Goes back to the levels. Your bridge is kept".
  - "Speed" becomes **Normal or Slow-mo**: "The test's speed. Tap it to change".
  - Force Analysis: "Shows which pieces work hardest, before or after a test".
  - With a mouse only, the key follows the name: Build (B), Mirror (M), Select (V), Cancel (Esc), Undo (Ctrl+Z), Redo (Ctrl+Y), Erase (E), Test (T), Force Analysis (F). View's words end "changes the grid (G)". There is also an **Other keys** row: "Delete removes the piece you selected. During a test, P pauses and S is slow-mo".
  - By touch, no key and no Other keys row.
- **AC-M30-06** `[Logic]` + `[Browser]`. **Reading the forces** has these seven entries, each with a picture, all there from the start:

  | Entry | Words |
  |---|---|
  | Stretched or squeezed? | Blue is stretched, red is squeezed. Neither is bad |
  | How hard? | Striped red is near its limit. Yellow is working hard. Green is far from reaching the limit |
  | Long pieces bend | Squeeze a long piece and it bends. The longer it is, the less it holds |
  | Estimate or test? | Estimate is a normal crossing. From your test is the moment it broke |
  | This bridge can move | Ringed joints are free to swing. Triangles hold them still |
  | Help me fix it | If you don't pass: what to try, where it went wrong, why, and a slow Rewatch |
  | Pause and replay | Pause a test any time. Then replay it slowly, or step by step |

- **AC-M30-07** `[Browser]` (revises AC-M23-65). **The How hard? key** reads, in this order: Near its limit, Working hard, **Far from its limit** (was "Easy"), with today's colours and stripes. The strip doesn't scroll at any of the three sizes.
  - *Measured 2026-12-30:* the key is 262 × 81 px at all three sizes, on level 1's reference bridge with no piece picked; no scroll.
- **AC-M30-08** `[Logic]` (revises AC-M9-10 and AC-M13-19; you agreed, 2026-12-30). **The buckling card:** "The longer the piece, the less it can take" replaces "twice as long holds only a quarter as much". In its physics text, only the middle sentence changes ("The compression it can carry falls with the square…" to "…a quarter as much."): it becomes "The longer a strut is, the less compression it can carry before it bends." The sentence before it ("A long, slender member…") and the one after it ("Wood is weaker…") stay. The formula "∝ 1/L²" goes, and the card's key phrase becomes "The longer a strut is".
- **AC-M30-09** `[Logic]`. **Size.** At most **4,000 bytes** more than `main` when the build starts, and at most 650,000 in all. *Measured 2026-12-30* on the rough version: 3,093 bytes more than `main` 4627307 (635,694).
- **AC-M30-10** `[Manual]`. **You play it,** on the laptop and the iPad, before the merge: open all four tabs on an early and a late level, and play both demos.

## Old tests this changes
The test-writer updates them with a patch: `tests/fixtures/m23/words.json`, the M23 and M24 Help tests, and, for AC-M30-07 and 08, `tests/fixtures/m23/forces-words.json` and the fixtures that pin the buckling card (`tests/fixtures/m13/m9-cards.json`, `tests/fixtures/m18/diagnosis-baseline.json`, `tests/support/cards-m13.ts`), plus `tests/acceptance/m09/cards.test.ts` and `tests/acceptance/m13/cards.test.ts`.

*CI time budget:* about 1 minute of new browser tests. No job goes past 20 minutes.
