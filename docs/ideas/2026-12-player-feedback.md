# Player feedback: what players said, and what to do about it

**Status (2026-12-24):** batch 1 is sorted. **The user's direction: solve the themes, not single issues.** The user agreed "The themes" below: the shape, its place after M17a and before M18c, and a design round (answered in the coordinator chat, passed on by it). **No criteria until the user has seen mock-ups and a text on enjoyment and onboarding.** Both are in the walk-through, `docs/design/onboarding/index.html`, ready for the user to look at (2026-12-24). The three slices are a proposal: the user hasn't commented on them. Proposals A to D, the Level 4 card's own slice and decisions 0 to 7 further down are replaced, and kept as raw material.
Brief: `docs/ideas/player-feedback-prompt.md`. Branch: `claude/player-feedback`. This list feeds the feedback checkpoint in "Build order (current)", `docs/PLANNING-SESSION.md`.

## The themes (the user's direction, 2026-12-24; the plan is proposed)
The user's three themes hold for every finding. Two small placings of ours: hints join the built-in aids (theme 3), and "how do I start Level 2?" (F2) joins theme 2, because it's about reusing what Level 1 taught.

| Theme | Findings | What lies behind it (checked on `main`, iPad size) |
|---|---|---|
| **1. Finding the tools** | F3 Mirror, F13 Undo and Redo, F9 Erase | Nothing offers a tool at the moment it would help. The buttons do have explanations, but only on mouse hover. These players were on a laptop, so they could have seen them and still missed Mirror and Undo: hover text isn't enough. An iPad doesn't show it at all |
| **2. Understanding materials and mechanics** | F2, F5 steel, F7 and F12 lower supports and building below, F8 piers | Only Level 1 teaches on the bridge. Everything newer gets a line in the side note at best. Tapping a support tells you nothing |
| **3. Using the built-in aids** | F4 Force Analysis, F6 hints, F10 Replay, F11 Explain | Four separate buttons for one need, "help me fix this". The player must know which to pick, and each explains before it says what to do |

**F13 (added by the user, 2026-12-24):** players didn't see Undo and Redo until told. Since the version they played, both have had borders (PR #123). That makes them easier to see; it doesn't introduce them.

### It will come back: what each level brings in today
| Level | New | How it's introduced |
|---|---|---|
| 1 First crossing | Road, wood, triangles | The guide, on the bridge |
| 3 Stronger stuff | Steel | "Steel is allowed." |
| 4 Soft ground | Soft soil, needing the lower supports, the truck | Side note |
| 5 River crossing | Piers | Side note |
| 6 Cable stays | Cable, high supports | Side note: "they only pull" |
| 8 Heavy river | Heavy truck, several piers | Side note |
| Railway truss | The train | Side note |
| Stone arch | **Stone** | The note says "as on a stone bridge", but not how stone behaves |
| Planned | M18c and M18d's bridges, towers, earthquakes | Not planned as introductions |

Levels 6 and up are untested by players. The table says how things are introduced, not that players got lost there.

### The plan: one approach for each theme, and a rule that keeps it going
1. **Tools: offered when they're useful, and findable at any time.**
   - A tip the first time a tool would help, once each, one at a time: Mirror after your first triangle on Level 2, Undo after your first mistake.
   - A "?" button that names and explains every button on the screen, by touch too.
2. **Materials and mechanics: meet it, then look it up.**
   - The first time a level brings in something new, a card with a small picture says what it is, what it's good for and how to use it, and the thing itself is ringed on the bridge.
   - Tap that thing later (a support, a pier, a material) to see its card again. All the cards you've met are kept in one place, a builder's guide.
   - The Level 4 card (mock-up A) is the first example.
3. **Aids: one way in, "Help me fix it".**
   - After a failed test, one button leads in steps: what to try; where (Force Analysis with that piece marked, and nothing else open); why (the physics); watch it again (Replay).
   - While building, the same way in leads to the hints. The rules on "assisted" don't change.
   - Force Analysis opens simple, with the detail behind "More".
4. **The rule for anything new.** A new tool, material or mechanic isn't finished until it has its introduction: a name, a picture, what it does, how to use it, and when it first shows. These are data, so adding stone or towers means adding an entry, not new code. A test fails if a level uses something with no introduction.

**How we'd know it works:** a new player gets through levels 1 to 5, on an iPad and laptop, with nobody telling them anything. We watch whether they find Mirror, Undo and hints, and build below the road, by themselves.

### Found in the design round (2026-12-24)
- **Level 3, all wood, probed:** steel for only the first piece to break still fails (`M25 at 135%`); steel for all four overloaded pieces passes (`M4 at 74%`, $3,790). So "Try this" must name every overloaded piece, and each tip needs probing.
- A "?" fits beside View at 1024 px. On the failed-test panel, one "Help me fix it" replaces Explain and Replay. The win panel hasn't been drawn.
- The help panel covers half the bridge on an iPad, as Explain does today.
- File size still isn't measured.

### The user's reaction to the walk-through (2026-12-24)
"Going in the right direction." Their points, and what version 2 of the page does with them:
| The user | Version 2 |
|---|---|
| The toolbar is very busy; revisit **later in this milestone** | Noted as open, together with the new Help button |
| Players should feel achievement, and unlock things as they progress | Unlocks for materials and skills: on the win panel, on the cards, collected in Help |
| Likes the Mirror and Undo/Redo guidance; maybe one recorded video at the start of Level 2 for everyone | One 12 s demo instead of two tips. **Proposed: the game acts it out itself.** A sample video is 81 KB (about 109 KB in the single file) against about 50 KB spare |
| Likes the steel card; stress that a material is "unlocked"; wording later | Done, wording is a placeholder |
| Likes "Help me fix it"; keep Replay on the result and as "Rewatch" in the panel, for now | Both |
| Force Analysis: needs to see more in the detail, and what "More" means | Marked as not settled; "More" explained |
| Likes levels 4 and 5; the wording needs work | Marked |
| "What does this do" should probably be a Help button | Help |
| Look at levels 6 to 10 too, for example cables | **6:** a full unlock card (cable). **8:** a small card (heavy truck; its note says "a heavy truck" but not how heavy). **7, 9 and 10:** no card; 10's note should mention its two trucks. No player has tried them |

Checked for levels 6 to 10: steel and cable stay available on every later main level (not on the world levels, or when replaying level 1). Cables used as props fail at once (`cable-slack-collapse`, 0.35 s). Several piers can already be bought on level 5, so level 8 doesn't "unlock" that.

### Decided by the user (2026-12-24, in the coordinator chat, passed on by it)
"yes to all 3, but let's revisit the toolbar later but in this milestone. I want to see how we make it more approachable"
1. **The game acts out the Level 2 demo itself,** not a video.
2. **Levels 7, 9 and 10 get no card.** (Level 10's note mentioning its two trucks was in the page, but wasn't asked separately.)
3. **"Unlocked" is the right feeling for steel and cable.** Building below the road is called a discovery, because it was always possible.
4. **The toolbar gets its own round later in this milestone:** how to make it more approachable. Inputs: Steel and Cable appearing only once unlocked, Help's place, Force Analysis. Not to be mocked up now.

**How it's planned (the user, 2026-12-24):** an outline of the whole milestone first, then detailed criteria one slice at a time. The outline is `docs/ideas/2026-12-onboarding-outline.md`, approved the same day, with slices 1 and 2 to be built together after M17a. The criteria are drafts in `docs/acceptance/M23-learn-as-you-play.md`, waiting for the user's yes.

### Checked: the unlock card on River crossing (level 5)
A pass there unlocks cable. Measured on `main` with the stored bridge (one pier, 4 m from the left bank), with 0 and 4 hints used, and a card 122 px high:
| Where the card goes | iPad, 1024 × 768 | Laptop, 1366 × 768 |
|---|---|---|
| Above the win panel, as in version 2's mock-up | **Covers the pier** | Clear |
| At the top centre, where the level cards go | Clear of all three pier places | Clear |

So the card should go at the top centre. M17a's badge line isn't built yet, so it wasn't in this check; it replaces a line, so it shouldn't make the panel taller (AC-M17-37).

### For the next round (the coordinator's review of version 2, 2026-12-24)
1. **Unlocks could calm the toolbar (for the toolbar round).** Steel and Cable are greyed out from level 1 today. If each appeared only once unlocked, the first levels would have a shorter toolbar and the unlock would be visible. It changes approved behaviour ("Locked on this level").
2. **The unlock card and the piers on level 5:** checked, above. Check again once M17a's badge line is built.
3. **"Unlocked: You're building below the road!" isn't true:** it was always possible. Keep "Unlocked" for materials and call this a discovery. Decide what happens if someone does it on level 1 or 2.
4. Stars, badge and an unlock can all arrive at once: decide the order, so that one leads.
5. Players who passed levels before this milestone get no parade of cards.
6. Measure the first slice's size early.

### Changes to make to the walk-through (the coordinator's review, 2026-12-24)
To work in together with the user's points, once the user has reacted. **All are in version 2** except a card picture that moves.
1. **Hints are the biggest gap (F6).** Only the "?" mentions them, and "Help me fix it" comes after a test. A player stuck before testing, as on Level 4, has nowhere to go. Offer Hint once at that point, and say the first two never affect stars.
2. Step 2, "Where", leaves the panel: no tabs, and no way on to "Why". Keep the steps together.
3. The help panel hides two of the four overloaded pieces. Try it along the bottom, or move the bridge clear.
4. Red means overloaded in a test but squeezed in Force Analysis. Mark the overloaded pieces themselves with an outline or ring.
5. Level 2 can show three cards. Hide or shorten the side note while a card shows; hold Undo back if two have shown. The "bought" picture still has the long note.
6. Every new moment is a text card. Try a small reaction the first time you do the new thing, and a card picture that moves (still with Reduce Motion).
7. "Try this": vague after the first fall, exact after the second (its recommendation, and ours; the user to choose).

### Meets earlier decisions
- Decision 19 (Mirror stays as it is): kept; it's only introduced. The rework stays in the backlog.
- Decision 8 (both Force Analysis colour modes): kept, behind "More".
- AC-M16-11 (a pier's outline builds, its tag buys): kept; the pier's card and tag say so.
- The result panel (M20b), Explain (M9, M13), Force Analysis (M4, M13, M19b) and the level notes (AC-M19-10) would need revised criteria. That's the main cost.
- File size: not measured. The bridge pictures and the Level 1 guide's card can be reused.

### Decisions for the user (these replace 0 to 7)
1. **Is this the right shape:** the three approaches and the rule? Recommended: yes.
2. **Where does it go?** (a) A milestone of its own, designed now and built right after M17a, before M18c, so M18c's new bridges arrive with their introductions (recommended); (b) after M18c, which then needs introductions added later; (c) at the checkpoint, as planned.
3. **Next step:** a design round with mock-ups of one example for each theme, before any criteria. Recommended: yes.

**Suggested slices** (the coordinator's idea, 2026-12-24; this chat agrees; the user hasn't answered). Each is built and play-tested on its own:
- **(a) Materials and mechanics:** introductions as data, cards for levels 3 to 5 (Level 4 first), clearer pier messages, the rule and its test. The test starts with a list of what has no introduction yet (levels 6 to 10 and the world levels); the list may only shrink.
- **(b) Tools:** the tips and the "?".
- **(c) Aids:** "Help me fix it". It revises the most approved criteria, so try (a) with new players before designing it in detail.

M18c needs only (a), so it could start after that, with (b) and (c) around it. That would change decision 2's recommendation to: (a) before M18c, then (b) and (c).
**For the design round:** show where the "?" fits in the full toolbar at 1024 px and how the result panel copes; measure the file size (the coordinator: `main` is 420,087 bytes, limit 470,000, with M17a, M18c, M18d and S2 to come).

**Level 4 is still the serious one** (F7, F12). It isn't patched on its own; it would be the first thing built in this milestone.

## Batch 1 (2026-12-24)
**Who:** a couple of players, **both on a laptop** (the user's correction, 2026-12-24; the first message said iPad): Player 1, first time; Player 2, second time. The user watched, helped them a bit, and passed on combined notes. So we can't say which player each point came from, and the user's own views are mixed in.
**Version:** about 24 hours old. That is probably `main` after the new toolbar (M20a) and just before the new test and result screens (M20b, merged 19:42 UTC on 23 December). It's certainly older than PR #121 (24 December).
**Levels covered:** 1 to 5 only (the user, 2026-12-24). Nothing here says levels 6 to 10 or the real-world bridges are fine: they haven't been tried. More feedback on later levels may follow.
**How strong this is:** two people, both helped. Good for finding where people get lost; too few to say how common it is.
**Checked on:** `main` at 263f280, test build, at 1024 × 768 with touch and, for piers, erasing and Force Analysis, 1366 × 768 with a mouse. Emulated, not a real iPad.

### Every point
| # | What players did or said (summary) | Today's game (checked) | Sorted |
|---|---|---|---|
| F1 | The Level 1 guide is easy | Same guide today | **No change.** Good news, but see F2 |
| F2 | Level 2 comes quickly. Casual players don't know how to start, though it's Level 1 but longer | The guide stops after Level 1. Level 2's note says the gap is 12 m and the bridge needs to be taller. It doesn't say the steps are the same (hint 1 does) | **Worth doing** (A) |
| F3 | Nobody knew Mirror exists. Once told, they found it fun and quick | Mirror is a plain button. Nothing introduces it. Turning it on draws a thin dashed centre line and says nothing | **Worth doing** (A) |
| F4 | Force Analysis is a lot to take in, though the colours help | Still true. On the iPad it opens with a load case menu, a legend, two colour modes and a paragraph that runs out of its bar | **Worth doing** (D) |
| F5 | On Level 3 casual players can't tell whether to use wood or steel. Experienced ones can | The note only says "Steel is allowed". Where to use it is in hint 2 | **Worth doing** (B) |
| F6 | Nobody is told about hints, or that there are four. With them, building is easy | Same. The button says "Hint (4 left)"; the guide never mentions it | **Worth doing** (A) |
| F7 | On Level 4 some didn't know what to do with the lower supports. Hint 2 told them to use them, but not how | Same. The note and hint 2 both mention them; only hint 3 shows how, and it makes the pass "assisted" | **Serious** (B, Level 4 first) |
| F8 | On River crossing they didn't know they could buy a pier, how to, or how it joins the bridge. Then the level was very easy | Same, and there's a trap: see "Piers" below | **Worth doing, first** (B, C) |
| F9 | Erasing was tricky, above all in Force Analysis (on the older version) | **Fixed for Force Analysis** by PR #121: Erase took one piece away with Force Analysis open (27 to 26), by touch and by mouse | **Already covered.** Watch it with the next players |
| F10 | Little use of Replay | It's one of four buttons on the result | **Not now.** Nobody missed it, and it isn't in the way |
| F11 | Nobody used Explain until told. Casual players want to know how to build it, not why it failed | Explain is still a plain button beside "Back to build". The card puts what to do last | **Worth doing** (D) |

**Serious: F7 and F12, Level 4** (the user, 2026-12-24). A player could just as easily have quit there, not knowing that they could build below the road, or what that looks like. The players did get through, slowly, but only after the user had pointed them to the hints; a player alone doesn't have that. *This corrects an earlier version of this file, which called it not serious and wrongly gave that as the user's view.* By the plan's rule, serious problems are fixed straight away, not kept for the checkpoint.
**F8 (piers) may be the same:** players didn't know they had to buy one. The user hasn't said; asked.

**F12 (added by the user, 2026-12-24):** players don't naturally think of building below the road, and don't know what it would look like. **Serious** (B, Level 4 first). It helps explain F7: the lower supports only make sense once you know you can build down there.

### What we found when checking
- **Piers: most of the outline doesn't work.** The dashed outline runs from the road down to the river bed. With the Build tool, tapping it at the road or 1, 2, 3 or 3.9 m below buys nothing and starts a road piece instead. Only the part near and in the water, or the price tag, buys. The same happens with a mouse. *This is the rule the user chose for M16 (AC-M16-11, Q1), so that you can still build in front of a pier.* The players may not have hit it; we don't know.
- **Buying a pier can be silent.** With a road joint already at its top you get "Pier bought. Your joint at its top is now attached to it." With no joint there, no message shows, so nothing says how to join on to it.
- **River crossing's note is the longest of levels 1 to 5.** How to buy comes after the depth and price rule.
- **Levels 1 and 2 teach you to ignore the lower supports.** Both have them, and neither stored solution uses them. On Level 4 they suddenly matter. (Our reading, not something a player said.)
- **Level 3: wood or steel?** The probe agrees that it's a real question:
  - all wood: `governs: member M25 at 132%`, `lose (vehicle_fell)`, cost $2,990 of $5,550;
  - all steel (the stored solution's shape): `win (reached_goal)`, but `Cost $6,170 of budget $5,550 (111%)`;
  - so the answer is a mix, and neither simple choice passes with that shape.
- **Level 3's Explain card** opens with "Wood member M24 failed in buckling at 100% of its capacity (61.7 kN against 61.7 kN)". Its first tip is to add a joint and brace the middle; steel comes second, and it doesn't say where.
- **Level 4, without the lower supports:** the usual wood bridge fails with `anchor A1 at 114%`. The solution, with them: `anchor A1 at 87%`.

### Three causes behind the points
1. **Help exists, but nobody is told** (F3, F6, F11, and F2 in part). Players liked Mirror and hints as soon as they knew about them.
2. **New things are introduced only in a side note** (F5 steel, F7 lower supports, F8 piers). Level 1 shows you on the bridge itself; after that, the game goes back to text at the side.
3. **When help opens, it explains before it says what to do** (F4, F11). Casual players want the next step.

The strongest pattern is 1 and 2 together: nothing carries on from the Level 1 guide.

## Proposals (replaced by "The themes"; kept as raw material)
Sizes are rough. File size isn't measured (418,080 bytes on `main`, limit 470,000).

- **A. Short tips, each shown once (medium).** They use the Level 1 guide's card and outline.
  - Level 2, on opening: the same steps as before (Lay road, triangles, join the tops), only longer and taller.
  - Level 2, after your first triangle: Mirror builds both sides at once.
  - After your first failed test from Level 2 on: point at Hint. Say there are four, and that the first two never affect your stars.
- **B. Show the new thing on the bridge (medium, or small on top of A).** One card and a ring on the scene, the first time you open the level.
  - Level 3: start in wood, then swap the pieces that break for steel.
  - Level 4: ring the two lower supports. Say plainly that you can build below the road too, from these supports up to it, **and show what that looks like** (F12): words alone aren't enough. See "The Level 4 card" below.
  - Level 5: ring a price tag. Say a pier is a support you can buy, and that the road joins on at its top.
  - Shorten River crossing's note to match.
- **C. Make piers easier to buy (small).** The tag says "Buy pier"; tapping the upper outline still builds, but tells you where to tap; buying always gives a message that says how to join on. The longer tag must still fit Heavy river's crowded tags and keep its 44 px tap areas (AC-M16-11; the coordinator's point): say so in the criteria.
- **D. Say what to do first (medium).** Explain opens with "Try this", in plain words, with what happened and why below. Force Analysis opens with the colours and one line, such as "4 pieces are overloaded", and the rest behind "More". The backlog's "show the most stressed piece" (review U5) fits here.
- **Not proposed:** a separate Learn to play level or ready-made roads (backlog, review U1 and U2). Try A and B first.

### The Level 4 card (mock-ups, 2026-12-24; not approved)
Drawn over the real game at 1024 × 768: `docs/design/mockups/level4-help-A.jpg` and `level4-help-B.jpg`. Both have the card and a ring on each lower support.
- **A (recommended): a small picture inside the card** shows a braced prop from a lower support up to the road. The player has to work out where it goes. It's still a strong clue.
- **B: a faint example on the bridge** at the left support.

Probed on `soft-ground`, with the stored bridge above the road:
| Below the road | Result |
|---|---|
| Two wood pieces in line each side, no brace (wood is at most 2 m) | `NOT stable (mechanism)`, `lose (vehicle_fell)` |
| One steel piece each side | `anchor A3 at 123%`, `lose (vehicle_fell)` |
| A braced triangle, left side only | `win (reached_goal)`, $2,033, `anchor A3 at 98%` |
| A braced triangle, both sides (the stored solution) | `win (reached_goal)`, $2,245, `anchor A1 at 87%` |

So B gives the answer away: copying it, with Level 1's kind of bridge on top, passes at a three-star cost (★★★ is $2,350). A simpler example on the bridge would fail when copied. An earlier idea that the player "works out the right side" was wrong: the right side isn't needed.

For the criteria: the card never counts as a hint or marks a pass as assisted; a way to see it again; nothing for players who have already passed the level (to agree); the ring mustn't cover the "32 kN" tag (it clips the right one in the mock-ups).

### Where this meets earlier decisions
| Proposal | Earlier decision | Clash? |
|---|---|---|
| A, Mirror tip | Decision 19: Mirror stays as it is. Backlog: the user doesn't like how it works, and finds it awkward on the iPad | **Yes, the user to choose:** these players found it fun. The tip changes nothing about the tool |
| A, B | M19b: only Level 1 is guided (AC-M19-17 to 21) | Extends it |
| B, level notes | Approved wording (AC-M19-10; M16's notes) | Needs new wording agreed |
| C | AC-M16-11 and Q1 (building in front of a pier); AC-M16-09 (the tag's words) | C keeps the tap rule and changes the tag's words |
| D, Explain | Decision 17: cards lead with plain words | Same aim, but the order changes, and M9 and M13 criteria |
| D, Force Analysis | Decision 8: both colour modes stay | Kept, behind "More" |

## Earlier decisions list (replaced; don't ask these again)
0. **Level 4 first:** its card goes ahead of everything else in this list, as a small slice. Mock-up A or B, both free? Recommended: A. And do the piers on River crossing (F8: C and its card) go in the same slice? Recommended: yes.
1. **When?** (a) C sooner, as a small fix before more new players try the game, and the rest at the checkpoint as planned (recommended); (b) everything at the checkpoint; (c) A, B and C straight after M17a, ahead of M18c. The coordinator leans towards (c), with C built beside M17a, and this chat now does too: players got lost on levels 2 to 5, which everyone reaches first.
2. **Tips shown once (A)?** Recommended: yes.
3. **Show steel, lower supports and piers on the bridge (B)?** Recommended: yes, with A, as one slice.
4. **Piers (C)?** (a) Clearer tag and messages, same tap rule (recommended); (b) the whole outline buys, which makes building in front of a pier harder.
5. **What to do first (D)?** Recommended: yes, as a second slice after A and B.
6. **Mirror:** (a) introduce it as it is, and keep the rework in the backlog (recommended); (b) rework it first; (c) leave it hidden.
7. **Replay:** leave it alone. Recommended: yes.

## Still unknown
- Did anyone tap a pier's outline and get a road piece?
- F1: was the guide pleasantly easy, or so easy that it didn't stick?

Nothing in this batch was about the sandbox.
