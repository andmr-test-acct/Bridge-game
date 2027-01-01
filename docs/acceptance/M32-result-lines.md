# M32: a line about forces on the result, and "What does this mean?" (B-098, third slice)

**Status: approved by you, 2026-12-30.** Built after M31.

Words and look: approved 2026-12-30, sections 2 and 3 of `docs/design/2026-12-help-and-forces-wording.md` on `claude/bold-archimedes-f3ne9j`, with the mock-up `help-and-forces/rough-result-lines.patch`.

## Decisions (you, 2026-12-30, all three as recommended)
1. With one piece over, "Why" reads "Estimate: 1 of your 23 pieces goes over its limit during the crossing."
2. The support line shows only when the support's figure is higher than every piece's, as rounded. On a tie, it's the piece.
3. The pass line shows also after you used hints or help.

*Revised 2026-12-30, after the redesign chat's check (the user agreed to all): AC-M32-01, 04 (Marsh), 05, 06 and 08.*

*Revised 2026-12-30, from writing the tests (the user agreed): "Hints used" stays left with the note about help (05); AC-M13-19 and AC-M23-58 noted below; the size limit is 4,000, was 3,500 (09: a trial build was 3,503).*

*Revised 2026-12-30, after the coordinator's check of the build (the user agreed): "Estimate:" replaces "By our estimate," (03); the support line may take two rows (05); by the label "Estimate" or "From your test", the link is a small "?" (06).*

*Revised 2026-12-30, after your play-test (the user agreed): the "?" is large, bold and circled (06); new AC-M32-11; the size limit is 4,300, was 4,000 (09).*

## Not in this slice
Lines or links in Create, Discover or Survive; plain words in All the forces.

## Criteria
Levels only. Sizes as before: 1366 × 768 and 1280 × 720 with a mouse, 1024 × 768 with touch, in the test font. "Estimate" is Force Analysis's whole crossing. "Over" means above 100% in it, leaving out only what broke first.

- **AC-M32-01** `[Logic]` + `[Browser]`. **After a failure,** one line under today's message:

  | What the estimate shows | Line |
  |---|---|
  | A piece broke, and other pieces are over | Other pieces would probably have broken later. **See which in Force Analysis** |
  | A support gave way, and some pieces are over | Some pieces would probably have broken later. **See which in Force Analysis** |
  | No piece is over, but another support is | Another support would probably have given way later. |
  | A piece broke, and nothing else is over | That was probably the only weak spot. |
  | A support gave way, and nothing else is over | The support was probably the only weak spot. |
  | Nothing broke, or the bridge can move | No line |

  The line never says which piece, and nothing is marked on the bridge for it.
- **AC-M32-02** `[Browser]`. **See which in Force Analysis** goes to Build with Force Analysis open on **How hard?**, on the **Estimate**, not the moment it broke. Its touch area is at least 44 px high and covers no other button.
- **AC-M32-03** `[Logic]` + `[Browser]`. **Why,** in Help me fix it, adds "Estimate: 5 of your 23 pieces go over their limit during the crossing." (the numbers are your bridge's). It counts every piece over, the broken one included. With one over, it reads "1 of your 23 pieces goes over its limit". With none over, or a bridge that can move, there's no sentence.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* the count sentence also shows in Create and Discover.
- **AC-M32-04** `[Logic]` + `[Browser]`. **After a pass,** one line:
  - "Hardest-working piece: 74% of its limit", from the test's own peaks, as they stood at the result.
  - "Hardest-working support: 88% of what it can hold", when a soft-ground support's figure (M31) is higher than every piece's.
  - On the reference bridges that's the support on Soft ground (89%) and Marsh (86%), and the piece on Last crossing (89%) and Tied arch (87%).
    - *Revised 2027-01-01 (B-035; the user agreed): Marsh's support line reads 92%.*
  - It shows also after a pass with hints or help.
  - No line after "it cost too much": nothing broke.
- **AC-M32-05** `[Browser]`. **It fits.** At the three sizes, nothing on the result scrolls, and the line takes one row, except the support line, which may take two. After a failure the panel is wider so it can, except while level 1's guide shows a card beside it; after a failure it may be up to 830 px wide, and after a pass it stays at most 680. On River crossing, at all three sizes, a bought pier stays clear with 0 or 4 hints (AC-M24-03: at most 1 px covered) and the price tags stay clear. "Hints used" moves under the result's buttons to make room, except when the note about help is there: then it stays on the left.
  - *Revised 2027-01-01 ([M37](M37-bring-your-bridge.md); the user agreed):* by touch, when Save a copy to Create and Try in Survive show, the panel may be as wide as the screen.
  - *Measured 2026-12-30 on the mock-up:* failed, 100 → 105 px by mouse and 115 → 121 by touch; passed, up to 128 px. The support line's width isn't measured yet.
- **AC-M32-06** `[Browser]`. **"What does this mean?"** is a small link, with a touch area at least 44 px high. Next to Force Analysis's label it shows as **"?"**, large and bold inside a circle (read out as "What does this mean?"), 44 px by touch. It opens Help on Reading the forces with that entry outlined (the Help button still opens How to build). Close puts you back where you were.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* "What does this mean?" also shows in Create and Discover (not in Destroy it's Edit).

  | Where | Opens |
  |---|---|
  | Why, for a squeezed piece that bent (not one that was crushed) | Long pieces bend |
  | Why, for a piece or road that was stretched | Stretched or squeezed? |
  | Why, for a bridge that folded | This bridge can move |
  | Force Analysis: How hard? | How hard? |
  | Force Analysis: Stretched or squeezed? | Stretched or squeezed? |
  | Force Analysis: its label (Estimate, From your test) | Estimate or test? |
  | Force Analysis: this bridge can move | This bridge can move |

- **AC-M32-11** `[Browser]`. **The suggestion comes with you.** After Open Force Analysis from Where, or See which in Force Analysis, closing Force Analysis shows Try this's title and text as a card, on the first fail too. It's the card of AC-M23-48: it stays until **Got it** or Test, nothing on the bridge is marked, and it doesn't count as a hint. *Added 2026-12-30, from your play-test. A Back to Help me fix it button is card B-100; building it may replace this.*
- **AC-M32-07** `[Logic]`. **No link where Help has no entry:** a hole in the road, a steep road, a slack cable, soft ground, stone.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* the same links, and the same places with none, in Create and Discover.
- **AC-M32-08** `[Browser]`. When Help opens from a result or from Help me fix it, How to build has no demo buttons (a demo would leave the result).
- **AC-M32-09** `[Logic]`. `bridge-game.html` grows by at most **4,300 bytes** over `main` at the start of the build, and stays within 650,000. *The mock-up's lines alone add 1,672; the links aren't measured.*
- **AC-M32-10** `[Manual]`. **You play it,** on the laptop and the iPad: fail and pass a few levels, one with soft ground, and follow the links. Watch: is the line understood, and does anyone use the link?

## Approved criteria this changes
Dated notes, added 2026-12-30: AC-M13-19 (Why's text is followed by the count), AC-M23-58 (a pass may be one line, 22 px, taller), AC-M20-34 (the hints move under the buttons; wider after a failure), AC-M23-34 and AC-M30-01 (How to build is for the Help button; links open Reading the forces), AC-M23-36 and AC-M30-03 (no demos from a result), AC-M23-33 (the links open Help on a result), AC-M23-45 (a second way into Force Analysis), AC-M23-46 (Why's new sentence), AC-M23-67 (the line is an estimate, says "probably", and opens the view labeled Estimate).
