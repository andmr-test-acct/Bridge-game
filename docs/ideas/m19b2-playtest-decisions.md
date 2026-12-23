# M19b2 play-test: decisions (2026-12-23)

Brief: `docs/ideas/m19b2-playtest-feedback.md` on `claude/bridge-m19b2-build`. Mock-ups: `docs/design/m19b2-guide-card.md`.
Work branch for the criteria and the test patch: `claude/zen-babbage-k1ajse`. **The criteria (AC-M19-17 to 21, 23) and the test patch (`tests/m19-updates/slice6.patch`) are written.**

## Agreed by the user
- **1 (C):** a welcome card first ("Show me how" / "I'll work it out"), then the card at the top centre, near the bridge (A).
- **2:** only the button to press next pulses; still with reduced motion. The marks on the bridge don't pulse.
- **3:** numbered marks 1, 2, 3 (tops 1 to 4), the next one emphasised, done ones ticked.
- **6:** the wording below.
- **7:** "Close!" points at Explain, then Back to build once Explain is open. Back in Build: "One piece gave way. Make your triangles taller, then press **Test**."
- **9:** size limit 362,000 bytes; M18b2's goes from 364,400 to 369,500. The overall limit (370,143) must be decided before M18b2, not M18c.
- **10:** `guide-fit.spec.ts` inspects on `joined-1.5m` first.
- **12:** the welcome card shows only while nothing is built. "I'll work it out" does the same as Skip. "Show me again" goes straight to the steps.

| When | Text (touch says "tap") |
|---|---|
| Road | Your car needs a road. Press **Lay road**. |
| Road partly laid by hand | Keep going: lay road all the way to the other side. |
| Test | Will it hold? Press **Test** to find out. |
| After a fall | It didn't hold. That's normal! Press **Back to build**. |
| Triangles, Wood not chosen | The road needs holding up. Press **Wood**. |
| Triangles, Wood chosen | Make a triangle: click 1, 2 and 3. (then "Now click 2.", "Now click 3.") {n} of 4 done. |
| Tops | Now join the tops: click 1, 2, 3 and 4. (moves on in the same way) |
| Forces | The triangles are done! Press **Force Analysis** to see how hard each piece is working, or press **Test**. |
| Force Analysis open | Point at any piece. Darker means closer to breaking. |
| Retest | Now press **Test**. |
| Retest, over the limit | One piece is working too hard. Try taller triangles, or press **Test** and see. |
| Passed | You built a bridge! Triangles kept it from folding. |

- **4:** the wood ends by itself when the road, the last triangle or the last top is finished.
- **5:** a second line while wood is being laid: "press **Esc**" by mouse, "tap **Cancel**" by touch, outlined.
- **8 (a):** over budget stays "Not passed": "It held, but it cost too much. Press **Back to build** and take some pieces out." After a pass, "Press **Next level** to carry on", outlined.
- **11:** the count is out of the road pieces laid. The user worries that it may confuse someone who tries something strange: tests cover odd bridges, and it's one to watch in the play-test.
- **13 (new, AC-M19-23):** a level always opens in the normal view.

- **AC-M14-30:** its test hides "Show me again" before measuring (in `slice6.patch`).
- **Three short texts** for states the table didn't cover: "Now join the tops. Press **Wood**."; "Take some pieces out, then press **Test**." (back in Build after going over budget); and `forces` without "The triangles are done!" for a stable bridge of another shape.

Nothing is waiting for the user. The build hasn't started (2026-12-23).

*Checked 2026-12-23 on `d6f95fe`:* pass First crossing with Force Analysis open, go to Wider gap by Next level, by Level select, or by Back to build and Levels: it opens with Force Analysis on every time, with the guide or without it. `Game.navigate` resets the tool, hints and guide, but not `analysis.open`. A doubled truss ($2,842 of $2,750) holds: "Not passed — over budget by $92", no Next level, and the guide still shows its step 5 text.
