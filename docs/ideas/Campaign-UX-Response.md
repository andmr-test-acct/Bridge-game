# Bridge Builder | Feedback for the main campaign team

[Shared decisions with Sandbox](Shared-UX-Decisions.md) · [Sandbox feedback](Sandbox-UX-Response.md) · [Team response](https://github.com/andmr-test-acct/Bridge-game/blob/e56f31e979afc6a68524ee76f7407c5c50b47e0f/docs/ideas/2026-12-campaign-review-response.md) · [Original brief](https://github.com/andmr-test-acct/Bridge-game/blob/f5dc12bd88589017ed697ee6ec7accaf9fdb1a71/docs/ideas/Bridge-Builder-Campaign-Usability-Brief.md)

**I recommend the proposed order.** Draft the six “Clear and honest” fixes now. Start the Force Analysis and toolbar mock-ups in parallel. Bring both back for owner review before implementation. The strongest idea in the response is to fix misleading feedback first, then observe whether players can use the tools that already exist.

Keep the first guide optional, locked levels a surprise, Play opening level selection and the question on the first fall followed by a tip from the second. Watch whether the question leads to an idea or just a repeat of the same failed test. Revisit first-fall advice if players stall. Keep onboarding changes small enough to tell what helped.

## 1. What the draft should cover

| Fix | What matters to a player | What to show in the draft |
|---|---|---|
| 1. One account of the crossing | A beginner should trust what they saw. | Use the actual vehicle state across the guide, bar, result, replay and repair. Test hanging, falling, a gap, folding with no break, a broken member, a loose support and an over-budget crossing. Separate physical outcome from puzzle success. |
| 2. One hint at a time | A solver can ask for a start without seeing the central idea. | From zero reveal only hint 1. Label review separately from revealing hint 2. Once both are seen, the repair route only reviews them. Keep guides 3 and 4 behind deliberate confirmation in the normal Hint flow. Reopening, cancelling, returning and switching entry points must preserve counts, credit and assistance status. |
| 3. Recover from a rejected piece | A player with a good idea can act on it. | In Soft ground, try the lower support after Lay road. Keep the starting point, show reach, give one actionable message and clear it on success or cancel. Suggest an intermediate joint only where valid. For a longer gap show a reachable first step. Leave the rest of the design to the player. |
| 4. Price before committing | An optimiser can predict the spend. | Show length, material, net additional cost and resulting budget in the preview. Include actual mirrored pieces once each. Check overlap, invalid placement, cancellation, Undo and touch without hover. Avoid obscuring the endpoint. |
| 5. Practical Help | Someone can change their mind without starting over. | Show Select → pick a piece → choose a material → Undo. Explain steel’s strength, extra weight, three-times price relative to wood and mixing. Show how to tap a pier price tag, connect to its top and sell with Erase. Keep piers optional. Use neutral examples. |
| 6. A finished goal feels finished | A player can enjoy the crossing and decide whether to improve. | Retire reached star targets at three stars. Below three, try the saving to the next attainable star. Distinguish this run, personal best, assisted credit and the optional engineer comparison. Keep the engineer gap based on Best. Preserve the primary action, vehicle and flag. |

Include the badge wording with result work. **See what’s new** when an unlock follows, **Got it** when dismissing. Reserve **Next level** for progression. Check badge, guide and unlock ordering before adding any Sandbox action. Keep these wording changes in the same review.

The [earlier build](https://github.com/andmr-test-acct/Bridge-game/tree/9e6c49e7bd044244262ab0449cc678cde9e7065f) road-only probe recorded “vehicles: car hanging” and “no member or anchor failed”. The [team’s current check](https://github.com/andmr-test-acct/Bridge-game/blob/e56f31e979afc6a68524ee76f7407c5c50b47e0f/docs/ideas/2026-12-campaign-review-response.md) independently found the conflicting messages. The player needs to understand that a road can fold even when every piece holds.

### Criteria that are easy to miss

- **Hints.** [AC-M23-44 and 49](../acceptance/M23-help-me-fix-it.md) both specify two hints, including what is saved offline. Review the M8 cross-reference, logic tests and browser checks for both. Keep the current eligibility rules for the strip’s hint button. No assisted guide from that route.
- **Win panel.** [AC-M17-36](../acceptance/M17a-engineers-badge.md) covers the engineer line. **AC-M17-37 and [AC-M20-34](../acceptance/M20b-test-and-results.md)** explicitly keep the three-star target and specify fit. Include [AC-M23-23 and 24](../acceptance/M23-learn-as-you-play.md) and existing M6, M17 and M20 result tests in the impact review. Removing text on the left will not necessarily make room for a button on the right.
- **Where.** AC-M23-45 limits the outline and AC-M23-48 deliberately clears it on return to Build. Keep the default clear. If people lose the location, mock up an explicit “Keep this mark” for just the observed failure, clearing on edit or dismissal. Seek approval separately before changing that rule. No automatic list of weaknesses.

## 2. Mock-ups to start now

Use one real failed attempt across all views, plus the unstable road-only example. Show the route **Help me fix it → Where → optional Open Force Analysis → edit → Test**. Where itself locates the problem. The extra action is where the player currently meets a dense diagram.

1. **How close is it to the limit?** Start with a readable capacity scale, a selected piece, load position and a short sentence. If the structure moves freely, explain what can move. Avoid a misleading percentage. Keep the recorded failure distinct from a static estimate.
2. **Is it being pulled or squeezed?** Add labels and direction cues for tension, compression and slack. Red currently signals over 90% used in Test and compression in analysis. Use one capacity convention with a key and a second cue. Compression can be safe.
3. **How do the forces balance?** Make the free body diagram, vectors, kN, reactions and load cases quick to reach on demand. Preserve expert inspection. Compare with Sandbox’s recorded-quake view side by side.

Group Build, Select and Erase separately from materials. Make the active combination obvious. Keep Test, Lay road, Undo, Mirror, Help and Hint easy to find. Show selected, disabled and highlighted states. Include a crowded joint on touch and the state after Try it → Lay road with Steel active. Observe accidental all-steel building before changing the default.

Build the simplest useful analysis view before M18c once tested and approved. Let M18c test preparation continue. The whole toolbar and advanced analysis redesign can follow independently.

## 3. Eleven observations and the checks still owed

The response covers all eleven. Several are hypotheses about improved discoverability. Check those with fresh players before closing them.

| Earlier finding | Keep or change | Watch without prompting |
|---|---|---|
| 1. Easy tutorial | Keep guide, skip, return and safe failure. | Can they repeat the idea independently? |
| 2. Wider gap comes quickly | Compare demo-first with changed goal first. | Do they recognise the vehicle, direction, load and destination and make a first move? |
| 3. Mirror missed | Keep M23 demo and control highlight. | Do they choose Mirror later, preview both sides and undo? |
| 4. Analysis overwhelming | Prototype simpler entry. | Can they point to a problem, predict a change and return to edit? |
| 5. Steel uncertainty | Improve Help and show selected material. | Can they replace one piece and explain the trade-off? |
| 6. Hints missed | Keep count, optional offer and scoring reassurance. | Can they discover, review and stop at the depth intended? |
| 7. Lower supports | Fix reach feedback. | Can they connect after a rejection without being shown the solution? |
| 8. Pier purchase | Retain visible prices, rings and feedback. | Try road-first and pier-first. Can they buy, connect, Undo and sell? |
| 9. Erase on touch | Test before adding a magnifier. | On a real iPad, erase one intended piece in analysis and undo it. |
| 10. Little Replay use | Keep full Replay optional. | Does short Rewatch change the next edit? A quick retry is fine. |
| 11. Explain missed | Keep Help me fix it, optional Why and The physics. | Does the first question help? Can they find an action and still see the relevant area when building? |

## 4. Leave these on the campaign list

- **After the fixes**, reconcile the owner’s Help and repair checks (AC-M23-39 and 52). Start with two or three new adults covering independent, casual and curious play. Record the first unaided action, point of hesitation, exact words, help given and next edit. Distinguish a control problem from a challenging puzzle. Use this small group to spot problems. Estimating prevalence needs more evidence.
- **Next day**, resume a partial bridge and revisit an earlier win. Continue names the first open unpassed level. Test finding the last edited bridge when that differs. Protect Best and Last. Observe offline reload and interruption recovery.
- **Next groups**, let a younger child point, predict and press Test. Let an older pair each propose a change and compare results. Check voluntary optimisation separately. Defer specialist conclusions until those players are available.
- **Later work**, keep M17b targets optional, the successful vehicle in frame, the result uncluttered and the Bridge book tied to what was built. Use M18c to introduce different design decisions. Retain the family cost challenge as a playtest idea.

**Please bring back** the six drafts with affected criteria and tests, laptop and small-iPad mock-ups, observation sheet, and one cost and ownership table with Sandbox. Use the [shared round trip and size decision](Shared-UX-Decisions.md) before committing either team to a release sequence.
