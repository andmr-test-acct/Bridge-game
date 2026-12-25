# The campaign usability review: what we checked, and our answer

*Coordinator, 2026-12-25. Review: `docs/ideas/Bridge-Builder-Campaign-Usability-Brief.md` on `codex/campaign-usability-brief-8f4795e` (f5dc12b). Checked on `main` 9209742 in Chromium. **Nothing here is agreed yet:** the user decides.*

**In short:** a good review, and it fits what the user has asked for: players work it out themselves, with help when they want it. Six of its points are real and small enough for one slice. Its largest point is Force Analysis, which we already planned to redesign. Five ideas go against decisions the user has made.

## Checked and true

| # | What | What we saw |
|---|---|---|
| 1 | **Two stories about one fall** | Road only on level 1: the bar says "Failed: a vehicle fell", the result says "The car was left hanging off the edge." The guide leads every new player to this fall. `outcomeText` in `src/ui/test-session.ts` doesn't look at the vehicle's state |
| 2 | **"Show me a hint" gives two at once** | `showTwoHints()` in `src/game.ts`, as approved (AC-M23-44). On level 3, hint 2 says "use it only in the middle of the top". That's nearly the answer the user took the outlines out for |
| 3 | **A dead end on level 4** | After Lay road, a piece from a lower support to the nearest inner road joint is 2.83 m. The game refuses it: "Max length 2.0 m", twice on screen, with no way forward. The start is kept. A joint halfway works, but the old message stays up through both good pieces |
| 4 | **No price while placing** | The tag by the pointer shows the length and the material, not the cost, with or without Mirror |
| 5 | **Gaps in Help** | Select doesn't say it changes a piece's material. "Piers: Supports you can buy" doesn't say how. "Steel: Stronger and dearer than wood" leaves out the weight and mixing |
| 6 | **A target you've already met** | With three stars, the result still shows "★★★ at $1,910 or less" (AC-M17-36 keeps it on purpose) |
| 7 | **Where to Force Analysis is a big jump** | One press on Where, even after a first fall, gives force arrows, member names, kN and a free body diagram |
| 8 | **Red means two things** | In a test, over 90% used. In Force Analysis, squeezed |
| 9 | **Steel stays picked** | After Try it on level 3, then Lay road, Steel is still the material |

## The eleven play-test points

| # | Point | Answer |
|---|---|---|
| 1 | First tutorial easy | Keep |
| 2 | Wider gap too early | Watch with new players: goal first, or the demo first |
| 3 | Mirror missed | Built in M23. Watch for use without a prompt |
| 4 | Force Analysis too much | Design round: a simple first view, the detail on request |
| 5 | Wood or steel | Help words now (5 above); watch 9 above |
| 6 | Hints unnoticed | Built in M23. One hint at a time (2 above) |
| 7 | Lower supports | A way forward when a piece is too long (3 above) |
| 8 | Piers | Built in M23. Help words; check with new players who lay the road first |
| 9 | Erase in Force Analysis | Check on a real iPad, on a crowded joint |
| 10 | Replay little used | Keep as it is. Watch whether Rewatch helps |
| 11 | Explain unnoticed | Replaced by "Help me fix it". Tip on the first fall: see below |

## Against a decision already made

| Idea | The decision | Suggested |
|---|---|---|
| Preview the next locked level | Locked levels stay a surprise (AC-M20, the user likes it) | Keep the surprise |
| A practical tip on the first fall | A question first, a tip from the second (the user, 2026-12-25) | Keep; ask the new players |
| One hint at a time from "Help me fix it" | Hints 1 and 2 together (the user, 2026-12-25) | Change it: the user's own aim is not to give the answer |
| "Got it" on the badge card, not "Next" | "Next" when it brings up an unlock (AC-M23-24) | Change it in the same slice: "Next" sits near "Next level" |
| Play opens level 1 directly | Play opens the level selection (AC-M20) | Watch new players first |

## Later, or not now
- **With the toolbar design round:** its grouping, quieter secondary buttons.
- **With new players:** short sessions, returning the next day, families.
- **With M17b:** optional goals while you edit.
- **Already so:** Continue names its level; the start is kept when a piece is refused; Lay road and Test stand out; the first two hints never affect your stars.
- **Not planned:** a finger magnifier, unless the iPad check shows a need.
- **Post-win "Experiment with this bridge":** from level 2 on, as we suggested to the sandbox chat; it leads.

## Suggested way forward
1. **A small slice, "Clear and honest" (points 1 to 6),** with criteria approved by the user first. It changes AC-M23-24, AC-M23-44 and AC-M17-36.
2. **Then new players** (two or three adults who haven't seen it), with that version and the review's table of what to watch.
3. **Alongside, a design round for Force Analysis and the toolbar,** mock-ups first, on real screens for the laptop and the iPad (points 7 to 9).
4. **Build Force Analysis's simple view before M18c,** because players who are lost on level 3 never reach the new bridges. M18c's tests can be updated meanwhile.
5. **Size:** 15,062 bytes are left and M18c alone may need 15,600. The slice and Force Analysis come on top, so the limit will probably have to rise before the sandbox's first phase. Measure each design, then ask once.
