# Bridge Builder | Where the two plans meet

[Campaign recommendations](Campaign-UX-Response.md) · [Sandbox recommendations and ten answers](Sandbox-UX-Response.md)

**Recommendation for owner review.** Proceed with campaign criteria drafting and parallel mock-ups. Refine the Sandbox designs while the owner considers the ten choices. Both teams can do that now. Settle the shared decisions below before the affected work is built. No new criteria, expenditure, cap change or merge is authorised by this review.

The plans agree on the product. The campaign rewards solving a puzzle. Sandbox lets people build, enjoy destruction and eventually test resilience. A player can try all three without making disasters a requirement for campaign progression. One scheduling decision conflicts. Several details need a single answer across both designs.

## 1. Resolve the size decision together

The [Sandbox decision log](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/sandbox/decisions.md) places the one increase **with Phase 1**. The [campaign response](https://github.com/andmr-test-acct/Bridge-game/blob/e56f31e979afc6a68524ee76f7407c5c50b47e0f/docs/ideas/2026-12-campaign-review-response.md) anticipates needing it **before Phase 1**. The difference matters even if the small fixes fit today.

| From the teams’ estimates | Bytes | Interpretation |
|---|---:|---|
| Current single file including S2 | 454,938 | Against 470,000, that leaves 15,062. |
| M18c alone | ~15,600 | Projected total 470,538. The nominal shortfall is 538 before the six fixes or simpler analysis. |
| Phase 1 | 26,000–38,000 | Part of the later disaster totals. Count shared work once. |
| Existing longer-term projection | ~540,500–569,500 | Includes M18d and survival. The [architecture note](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/architecture/2026-12-sandbox-disasters.md) excludes M17b and toolbar work. |
| If landing and monster are both additional | ~548,500–579,500 | A sensitivity check only. Verify the 4–6 KB landing and ~4 KB monster before adding either. |

**Main coordinator** should keep one table by merge order. **Sandbox** supplies measured changes for its simulation, replay, starter, landing, copy route, event controls and results. Price the campaign fixes, analysis, common toolbar, accessibility, later bridges and planned optimisation work. Mark estimates, overlaps, measured savings and outstanding items. Use the same clean base, build command and Node version. Refresh after each merge. The source-map attribution to level-schema needs checking before budgeting savings.

1. Keep one offline file. Retain the agreed timing if measured savings cover everything due before the Phase 1 increase, including any earlier shared PRs.
2. Otherwise, bring the owner a choice **before the first over-limit merge**. Prefer moving that same single increase earlier, with a measured Phase 1 prototype and remaining costs. The alternative is to move a non-essential item or find verified savings. Keep the current cap until the owner decides. 560,000 is provisional.
3. Keep per-change limits. At Phase 1 compare opening to first responsive tap in the same iPad Claude app, then Sandbox to a working Shake it! Check repeated resets and a long session. Desktop timing cannot establish device performance.

## 2. Agree one round trip

**Main owns the result, eligibility and return. Sandbox leads the experiment and supplies the entry proposal.** Use one integrated mock-up and one implementation of the campaign panel. The six fixes can simplify it now. The new action appears only when Destroy it and the return route work.

| Situation | Recommended behaviour |
|---|---|
| New game | Direct Sandbox works immediately. No campaign puzzle solution in the starter or locked-level previews. |
| Guided first win or Level 1 before passing Level 2 | Keep the win focused on progression. No experiment action. |
| First successful Level 2 result | Show **Experiment with this bridge** on this result, after any overlay sequence. Give it the same visual weight as Replay. Preserve the primary progression action. |
| Subsequent passes | Include Level 1 revisits. Count assisted passes consistently with existing Remix eligibility. Preserve assistance status. Confirm both policy choices explicitly. |
| Failed or over budget, even with a prior win | No entry. Never substitute an older successful bridge. |
| Open, edit, reset and return | Copy the exact crossing just seen, even if Best is cheaper. Show that the copy is temporary. Reset restores the intact design used to start this experiment, including intentional pre-run edits. Back from the experiment returns to the same result and focus without awarding again or replaying unlocks. |

Keep the existing free build, Remixes, campaign Last, Best, stars, badges and Continue destination safe. Carry the campaign return route through nested Edit and Replay screens. Close the current layer first. Ordinary Sandbox entry still returns to Sandbox. Offer explicit saving for a temporary copy. Existing named Remixes retain their normal autosave when opened for ordinary editing. Show where edits go and what happens on leaving, interruption or a failed save. Preserve the last readable version. Test full, unavailable and read-only storage. No silent replacement or duplicate on reset.

**Prove it with one journey.** Start with an existing free build and a saved Remix. Pass Level 2 with a design different from Best on a repeat run. Enter, edit, shake, reset, save a copy, return and choose Next level. Reopen both earlier saves and the new copy. Repeat without saving and with the write refused. Check on-screen Back without browser history, browser Back where supported, focus, reload and next-day return. A separate first-pass run should cover the unlock and badge sequence.

## 3. Share meanings across different screens

| Main responsibility | Sandbox responsibility | Joint check |
|---|---|---|
| Building tools, materials, cost, Mirror, touch, Undo and common Help | Reuse in Build it and Edit. Replace building tools with the event bar during destruction. | A familiar change works in both. Unlimited spending never looks like a campaign budget failure. |
| Ordinary Test, Force Analysis, repair and hints | Event evidence, quake comparison and optional Why | Label ordinary estimates and recorded events. A static view excludes shaking. Use consistent capacity colours plus words or symbols. Show pulling and squeezing separately. |
| Campaign failure, optional Rewatch and full Replay | Unscored destruction, skippable highlight and stills | Share accurate vehicle, road, support and member states. A loose support can matter with zero broken pieces. Preserve first damage separately from a later road cut. |
| Campaign discovery and earned progress | Starter, safe copies, Remixes and later survival records | No solutions from unopened levels, compulsory disaster lessons or campaign scoring side effects. |

**Review together.** Show laptop and 1024 × 768 touch layouts, a tall bridge, low supports, purchased pier, long text, engineer line, badge plus unlock, assisted win and world-bridge card. Check the flag and vehicle stay visible. Test 44 px touch targets, keyboard, visible focus, VoiceOver, non-colour cues, Reduce Motion, Safari and the iPad Claude app. Record actual device results separately from simulation.

Sandbox proposes the event work. Main reviews shared physics, playback, Force Analysis, navigation and the result. Keep the simulation and replay/drawing changes separately reviewable. Ordinary runs need matching fingerprints. Verify saves, scoring and navigation separately. Follow the agreed one-PR-at-a-time process, notify the other team and get owner approval before merging.

*Evidence comes from the two team responses, design and decision records, earlier walkthroughs and playtests, and a check of [main at 9209742](https://github.com/andmr-test-acct/Bridge-game/tree/92097425f56b7b11d89df86a1da2345b84447bed). Device, usability and future size checks here are proposed work.*
