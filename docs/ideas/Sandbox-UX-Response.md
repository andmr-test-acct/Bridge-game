# Bridge Builder | Updated feedback for the Sandbox team

[Shared decisions with Campaign](Shared-UX-Decisions.md) · [Campaign feedback](Campaign-UX-Response.md) · [Original Sandbox brief](https://github.com/andmr-test-acct/Bridge-game/blob/ca2b2e09b64ada427dade335f77d118acd0a6a69/docs/ideas/Bridge-Builder-Sandbox-Brief.md)

**Recommendation for owner review.** Keep the illustrated landing, immediate play, bottom controls and unscored summary. Bring back the actual Phase 1 screens and the two first visits below. After the owner selects the options, draft the milestones and criteria. The campaign review raises questions about the shared result, editor, colour key and timing of the size decision. The event order stands.

Reviewed the [team summary](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/sandbox/disasters-summary.md), [design options and all 25 images](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/design/sandbox-disasters/options.md), [architecture and measurements](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/architecture/2026-12-sandbox-disasters.md) and [decision log](https://github.com/andmr-test-acct/Bridge-game/blob/15726e65afcaed8a4bbf01f93eaeb8d74d3aec32/docs/sandbox/decisions.md) at `15726e6`. This is feedback on a proposal. Recommendations below are for owner consideration. No new player testing or production-build measurements are implied.

## My recommendations on the ten open decisions

| # | Recommendation | Design detail |
|---|---|---|
| 1 | A. Illustrated doors | Use one large target per activity. The crane, collapse and shield tell the story clearly. Keep saved bridges easy to reach. Label any Carry on action with the specific bridge and activity. |
| 2 | Hide Survive it until playable | Centre the two available doors. Show the actual Phase 1 layout before approval. Use earthquake imagery for Destroy it while the wrecking ball is unavailable. |
| 3 | Enter Destroy it directly | Start with a standing bridge, traffic on and the quake selected. Make changing the bridge discoverable through its thumbnail, name and a clear “Change” affordance. |
| 4 | One purpose-built example | Check that the intact bridge handles ordinary traffic repeatedly. Aim for a visible contrast between Strong and Severe. At Severe the road should be cut by the quake alone. |
| 5 | Severe for the starter | Give players a dramatic first action. Remember the setting on reset. Never weaken a player’s own bridge to manufacture the result. |
| 6 | Choose, then act, with the first event already selected | Phase 1 should need one press of “Shake it!” once the bridge is open. Make Earthquake a label while it is the only event. Compare event switching with one-tap launch once the monster is available. |
| 7 | Keep stress colours with a second cue | Restore a compact key for load relative to capacity. Outline the first break and label it. Let players recognise the materials again after reset. |
| 8 | A. Quiet third row in Phase 1, from the first Level 2 pass | Keep the guided first win focused on Next level. Once Level 2 is passed, allow the action on subsequent wins including replays of Level 1. Keep this separate from direct Sandbox availability. |
| 9 | Approve an S2 revision after its manual check | Complete AC-S2-07 on the existing screen. Propose explicit changes to AC-S2-01 to 05 and review 06 and 07 for fit, focus and new routes. Retain direct free build, older saves, remix management, Back and focus behaviour. |
| 10 | Include optional “Why did it break?” | Start with the first visible change, its location and a plain-language cause where supported. Offer the two bars and technical details on request. Avoid a generic repair lesson after a successful smash. |

## Two first visits need different outcomes

### Someone who came to break a bridge

The mock-up examples all held at Severe and Extreme with a car. The combined earthquake and meteor images demonstrate composition only. Capture a real quake-only sequence for sign-off, including the first break, road cut, replay and summary. Verify the tally matches the event.

Traffic loops continuously. Test the first press immediately, with the vehicle approaching, mid-span, leaving, and between crossings. Repeat after Put it back. If success depends on the instant someone presses, consider synchronising the first demonstration to approaching traffic with immediate visible acknowledgement. Preserve the underlying simulation. Give Traffic off a short explanation if it makes a quake much less dramatic.

### Someone who came to test their own work

“Experiment with this bridge” skips the example. The [earlier earthquake design round](https://github.com/andmr-test-acct/Bridge-game/blob/37d95c663ec8c6d1b57f06c2a62ec52a6d59a95c/docs/design/weather-design-round.md) reports that the ready-made First crossing and Wider gap bridges held even at Extreme in that trial. Include both as test cases for the new implementation. Other designs may behave differently.

Open the actual bridge that just crossed, even when Best is cheaper. Use a clear copy label and a direct route back to the campaign result. For an intact bridge, recognise the achievement and offer a next step. At Severe, “Your bridge held! Try Extreme?” At Extreme, “It held at Extreme! Try the starter bridge.” If a support came loose but the road stayed open, say so. A standing bridge can still be damaged.

Document which design is restored by Put it back, which changes persist after Edit and where Back goes. A recommended rule is to restore the design at the beginning of the current experiment, including deliberate edits made before the latest run. Keep the campaign original and any existing free build untouched. Avoid saving a duplicate for every experiment.

## What the campaign response changes

1. **One result panel.** Sandbox leads the experiment proposal. Main owns the shared screen and has proposed changing star and badge wording. Use that revised layout for 06a. The [shared decision table](Shared-UX-Decisions.md) defines the proposed eligibility and Back behaviour, including assisted passes, revisits, failures and over-budget crossings. Agree it before either team implements the entry. The first guided win stays simple.
2. **One familiar editor.** In Build it and Edit, reuse Main’s placement recovery, Mirror price preview, material selection, Erase, Undo and practical Help. Keep vehicle choice and unlimited spending clear. Show a cost without a campaign budget warning. During a disaster, hide the building controls and keep the status and event dock. Avoid adding campaign hint offers or repair prompts to a successful smash.
3. **One meaning for load colours.** Main proposes a simpler first view in Force Analysis. Share its capacity key, labels and non-colour cues. Keep pulling and squeezing distinct from danger. Ordinary analysis excludes earthquakes. Label the two comparison bars with the quantity, units or percentage, and conditions. Identify the recorded moment and where the evidence ends. Never infer quake resistance from ordinary analysis.
4. **Different reasons to replay.** In a campaign the player may want the next edit immediately. Here the highlight is part of the reward. Keep Skip, Watch again, real stills and captions. Disable event controls while viewing it. Give an accessible announcement at the start, first damage and road cut. No repeated countdown announcements.
5. **A clear route to saved work.** The proposed landing moves Remixes deeper. [S2](../acceptance/S2-sandbox-screen.md) currently promises two taps to a saved Remix and the old free build. Prefer retaining direct Open on saved rows. If a chooser adds a tap, show the trade-off and request approval. Keep creation, naming, warnings, Rename, Delete, long lists and recovery reachable. Check focus after Back, Escape and Menu, including in the Claude app without usable browser history. The campaign shortcut is a separate route from the opening menu.
6. **Temporary copies need their own behaviour.** A copied bridge should never silently become the existing free build or start overwriting the source Remix. Show a small “Temporary copy” label and explain how to keep edits. Show the return destination even after entering Edit. Demonstrate an unavailable save and a full library. Protect the original when an experiment is interrupted. Keep campaign achievements, progress, tutorial and hint state untouched.

## Specific design feedback

- **01a–d and 02.** A has the strongest hierarchy. The signposts compete with the scenery. The bridge-first option is attractive for a returning player, so borrow its thumbnail for Carry on. Show an empty-library two-door state and a one-example shelf. Seeing a truss or arch idea is acceptable. Protect the answers to actual unplayed campaign puzzles.
- **03a–c.** The bottom dock preserves both banks. In the ready view, the top purple “Shake it!” inside a sentence looks like another button. Remove it or make it act. In the laptop shaking view the status card overlaps the roof of the car. Check a tall vehicle, a high structure and a low support at 1024 × 768. Try removing the construction grid while destroying.
- **03d.** “Ice building up” above and “Call the monster” below is a good separation of active and selected. The two purple outlines are similar. Give active events a persistent running symbol and Stop action where relevant. If strength changes mid-quake, show “Now: Severe” and “Next: Extreme”. State whether Shake again restarts the clock on the damaged bridge. Keep restoring the bridge a separate action.
- **04a–c.** Keep the skippable replay, uncluttered scene and three stills. Guard against a rapid extra tap on Shake again skipping the highlight or triggering the next screen. “Put it back” is the right primary action. Hide Keep smashing when nothing left can react, or show what is still a target. Give the stills a visible first-break marker and captions based on the actual event.
- **05a–b.** Keeping the objective, previous attempt and Show me where visible is excellent. Lead the comparison with the outcome, then cost. “Last time the truck fell. This time it crossed. Two supports still need work.” Offer to locate the recorded failure again on request. Respect the campaign’s existing rule that returning to Build clears the outline. Test an optional marker separately. Make the ordinary-load limit clear beside Force Analysis. Offer “Make it survive that” only when the event sequence can actually be reproduced. Separate personal experiments from challenges verified as solvable.
- **06a–b.** Use A with the updated, quieter sizing described in the summary. The image still shows a wide button on Level 1. Review the revised Level 2 touch layout with a material unlock, engineer’s line and a separate world-bridge case. Keep generous touch targets. Where space is tight, a shorter label such as “Try in Sandbox” can work with copy reassurance.

## Delivery and scope

Retain the Sandbox lead, main-team review of shared code, event-specific wording, deterministic commands, ordinary-run fingerprint comparisons and bounded replay history. Campaign reuse is a useful option. Keep campaign disaster objectives out of the current scope.

Earthquake first is sensible. The monster earns its place next by testing the first aimed interaction and the appeal to younger families. Ice then tests continuous actions. Keep Ridiculous and repaired examples deferred. Before the event library grows, verify that an unchanged bridge can repeat the same quake with traffic at the same position. This preserves the future Survive it experience without bringing its screens forward.

Keep the accepted events option separate from static modifiers. Use event-specific wording in `src/learning/event-words.ts`. Preserve commands, timing and vehicle state for repeatable tests.

A short replay buffer alone cannot guarantee access to the first damaged part in a long session. Preserve the first relevant frame and cause separately. Distinguish the first damage from the later road cut, especially if several events were mixed. Avoid claiming one disaster caused everything when only the sequence is known.

**Size.** Keep one offline file and one measured decision about the cap. The architecture estimate of 540,500–569,500 bytes includes M18d but leaves out M17b and toolbar work. The landing screen is estimated separately at 4,000–6,000 bytes, and the monster appears separately at about 4,000. If both are incremental, the range becomes roughly 548,500–579,500 before other unpriced work. Reconcile overlap, the starter bridge, accessibility and campaign entry in one table. Do not treat 560,000 as a commitment. Use the [joint cost table and fallback](Shared-UX-Decisions.md). Campaign’s six fixes and simpler analysis also need room. Budget each early shared PR. If the agreed timing fails, ask the owner to move the single increase forward before any over-limit merge.

**Device check.** Compare the current and proposed builds in the same iPad Claude app. Time opening to the first responsive tap, then Sandbox to a usable Shake it button. Include repeated resets and a long session, Safari, keyboard, screen-reader and reduced-motion checks. Desktop load timing alone cannot answer those questions.

## What to retain for later

Keep the agreed sequence of earthquake, monster, ice, rockfall with meteor as its top setting, tornado, fire, then Survive it. Show targets and default aim for aimed events. Keep start, stop and reset distinct for continuous ones. Hold hurricane and ship until M18d and leave flood until last. No campaign disaster milestone is implied.

Survive it needs three clear outcomes. Everyone crossed intact, everyone crossed with damage, or the crossing failed. Celebrate partial progress while reserving full credit for an intact crossing. Define the goal, traffic, exposure, timing and target before a scored run. Hold them constant for retries. Verify curated challenges are solvable at sensible cost and invite a different design decision. Keep personal experiments and records separate. Leave rewards and whether Extreme is optional for later owner review.

## What to observe in playtesting

| Session | Watch for |
|---|---|
| Primary-school child and parent | Can the child choose destruction, trigger it and restore the bridge without adult instructions? Do they want another turn? |
| Casual visitor | Can they find a different bridge, understand a quake that leaves it standing and exit easily? |
| Independent solver after Level 2 | Do they understand what was copied, retain their solution and find their way back? |
| Curious beginner or older family | Can they point to the first failure, predict a change and try it without a solution being revealed? |
| Optimiser | Can they repeat identical conditions, edit one thing and trust the comparison? |

Observe the second choice after the spectacle. Resetting, editing, switching events, showing the replay to someone and stopping satisfied are different outcomes. Use them to decide whether the next investment should favour more effects or deeper experimentation.

## Please bring back next

A two-door landing with empty and populated saves, an authentic quake-only sequence including the first damage and the road cut, a copy that stays standing, and the revised Level 2 result through Edit, reset and return. Show the laptop and 1024 × 768 touch versions. Include the S2 impact list, measured size entries and outstanding decisions. These screens address the biggest uncertainties before investing in more events.
