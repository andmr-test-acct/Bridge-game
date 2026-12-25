# Sandbox disasters, round 2: what changed after the UX review

*25 December 2026. For the user's decisions before phase 1's milestones and criteria. Everything here is a proposal unless it says "settled".*

Read this first. The detail is in two files:
- [screens.md](screens.md): the landing, Destroy it, the endings, the campaign route, copies, S2 impact and size.
- [destroy-evidence.md](destroy-evidence.md): a real earthquake-only collapse, and bridges that survive, from a throwaway trial build.

## 1. What the reviewer asked for, and where it is

| Asked for | Where | Status |
|---|---|---|
| The real two-door landing, with your saved bridges | screens.md §1 (empty, one save, several saves) | Done |
| A real earthquake-only collapse at Severe, at different traffic moments | destroy-evidence.md §2 and §3; images `destroy-01` to `06` | **Done: it falls at all five moments** |
| An equally good ending when your bridge survives | screens.md §3; images `destroy-07` to `09` | Done: a "held" ending with the closest call replayed |
| How copies, editing, Put it back, saving and returning work | screens.md §5 | Done: rules below |
| Victory screen and Force Analysis look agreed with the main team | §3 below | **Settled** with the main team |
| Size and timing agreed with the main team | §4 below | **Settled**: the raise comes before the toolbar |

Unchanged: the disaster order (earthquake, then the monster, then ice and the rest), and Destroy it stays unscored, separate from a later Survive it.

## 2. The earthquake evidence, in short

- **The starter bridge falls at Severe from the earthquake alone,** with ordinary traffic and no other event. In the trial it fell at 479 of 480 press moments (one per 1/60 s). In the pictured run 17 of 24 pieces broke and the road was cut 3.6 s after you pressed. At Strong it stands.
- **The survivors' experience is real.** First crossing held at every moment, even at Extreme. Wider gap held at Severe but fell at most Extreme moments (held 41 of 150). Those runs give the held ending and Extreme something to mean.

**What the evidence changed in my view:**
1. **The quake does its damage through the traffic.** With Traffic off, the starter stands even at Extreme. Real earthquakes are worse on a loaded bridge, so this is honest, but "Traffic off" must not look broken. Hence the line "A quake does much less to an empty road".
2. **A stronger shake is not always worse.** At some moments a bridge stands at Severe but falls at Strong. The words must never promise that Extreme always does more.
3. **The margin is thin.** One small physics change could stop the starter falling. The phase 1 build needs an automated test that the starter falls at Severe and stands at Strong. Having the car wait at the left until your first press makes the first demonstration the same every time.

## 3. Settled with the main team (25 December)

- **The victory-screen button is "Try it in the sandbox".** It shows on every pass once level 2 is passed, help and revisits included, never after a fall or over budget. It opens the crossing as a temporary copy, and Back returns you to the same result.
- **Colour key:** Force Analysis first shows the whole bridge in the test's green, amber and red. Blue for pulled and red for squeezed stay in its other two views. Pieces over 90% of their limit get white diagonal stripes, none on amber. Whether stripes also show in the test and replay is still with you, in the main lane's criteria. Destroy it follows whatever you choose there. *This replaces screens.md §6 and its picture, which used an older proposal.*
- **Force Analysis and disasters:** phase 1 adds a "disaster moment" label beside "From your test" and "Estimate", and estimates say they leave disasters out. The simulation gives disaster damage its own cause, so it is never blamed on "the bridge's own weight".
- **Today's toolbar stays** in our mock-ups. You're redesigning it yourself.

## 4. Size and timing

- Phase 1 (engine, earthquake, Destroy it, the landing, the starter and the campaign route): about **33,000 to 49,000 bytes**, estimated. Today `main` is 454,938 of a 470,000 limit.
- **The one limit raise now comes just before the toolbar** (moved again on 25 December; M18c is delayed), set from a measured phase 1 prototype. So the main lane's toolbar waits on our prototype being measured. The monster (about 4,000) follows phase 1.
- The size clean-up is skipped (your choice).

## 5. The reviewer's ten recommendations: where I agree and differ

| # | Reviewer | My view |
|---|---|---|
| 1 | Illustrated doors; Carry on names the bridge | Agree. Carry on goes at the top right |
| 2 | Hide Survive it until it's playable | Agree: two doors, centred |
| 3 | Go straight into Destroy it, bridge standing, quake chosen | Agree |
| 4 | One purpose-built example, cut by the quake alone at Severe | Agree, **now proved** in the trial. Trade-off: it needs traffic (§2) |
| 5 | Severe for the starter; never weaken your own bridge | Agree |
| 6 | One press of Shake it; Earthquake as a label while it's alone | Agree |
| 7 | Stress colours with a second cue; outline the first break | Agree. **Settled differently in detail:** stripes over 90%, as the main team and you chose, instead of my "Easy, Working hard, Near its limit" words with bars |
| 8 | A quiet row on the result, from the level 2 pass | Agree. **Settled** as "Try it in the sandbox" |
| 9 | Revise S2 after its manual check | Agree: AC-S2-07 first, then revise AC-S2-01 to 07 (08 unchanged) |
| 10 | Optional "Why did it break?" | Agree. The first break is shown and named; the bars and detail come on request. No repair lesson after a smash you wanted |

**Where we really differ:** only on the detail of 7, and that's now your decision. **A trade-off the reviewer didn't see:** they ask to protect an interrupted experiment. Our copy rules protect the original bridges, but not unsaved edits to a copy if you reload (question 11).

## 6. How copies work (the rules in screens.md §5)

- "Try it in the sandbox", a campaign bridge and the starter all open a **temporary copy**. The original is never changed.
- **Edit** changes the copy. **Put it back** restores the copy as it was at your last shake, keeping your edits.
- **Save a copy** is the only thing that saves; it goes into Your bridges.
- **Leaving an edited copy** asks first. Leaving an unedited one doesn't.
- **Back to the campaign** returns you to the same result screen, with nothing awarded again.
- **A reload loses the copy** (phase 1).

## 7. Decisions still needed from you

Recommendations first. You can answer in one line, such as "all as recommended" or "yes except 4".

**From the evidence**
1. **Starter bridge:** the pictured one (falls at 479 of 480 moments), or the alternative, whose post visibly crushes before the road goes (444 of 480)? *Recommend the pictured one.*
2. **The car waits at the left until your first press** on the starter, so the first demonstration is the same every time? *Recommend yes.*
3. **Traffic off:** show "A quake does much less to an empty road"? *Recommend yes.*
4. **Accept that the quake does its damage through traffic** for phase 1, rather than ask the physics to shake an empty bridge harder? *Recommend accept.* It's honest and already works. Changing it would put the survivors' results and the thin starter margin at risk.

**From the screens**

5. **Landing:** two doors with Your bridges below, revising S2 after your AC-S2-07 check? *Recommend yes.*
6. **Carry on** at the top right, naming the bridge and what you were doing? *Recommend yes.*
7. **The starter bridge** also as a row in Your bridges? *Recommend yes.*
8. **The held ending** with its closest-call replay (about 1,000 to 2,000 bytes)? *Recommend yes.* It's what survivors get.
9. **In Destroy it's replay, drop tap-anywhere-to-skip** (keep the Skip button)? *Recommend yes.* A stray tap would skip the collapse.
10. **Ask before leaving an edited copy?** *Recommend yes.*
11. **Keep a temporary copy across a reload?** *Recommend no in phase 1.* It needs a new kind of save.
12. **Allow Save a copy of the starter bridge?** *Recommend yes,* if the store change is small (the architect checks).

Once you've answered, I'll draft phase 1's milestones and criteria for your approval, with the S2 revision as a separate small slice.

## 8. Your answers (25 December)

All as recommended except 8. **8:** surviving Extreme earns a confetti celebration (until a higher setting arrives); surviving Strong or Severe gets the held ending with the closest-call replay. Next: measure a phase 1 prototype, then criteria.
