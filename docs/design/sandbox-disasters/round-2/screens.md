# Sandbox, round 2: screens and rules

A proposal for you to decide on. No game code or tests changed.

**About the pictures.** The bridge scenes, the result panel and the editor are the real game (`main` at 9209742). The Sandbox chrome is drawn on top. Nothing is really shaking: damaged and held states are stand-ins, and names and percentages are made up. The real earthquake sequences are a separate piece of work. Each name ends `-laptop` (1280 × 800) or `-ipad` (1024 × 768, touch), except where only one was needed. They are drawn by `src/screens.cjs`.

**Not checked:** a real iPad, Safari, a screen reader, the wide test font, colour-blind players.

## 1. The landing screen

Pictures: [empty](screens-01-landing-empty-ipad.jpg), [one example](screens-02-landing-example-ipad.jpg), [saved bridges](screens-03-landing-saves-ipad.jpg) ([laptop](screens-03-landing-saves-laptop.jpg)).

**Recommended:** two centred doors, then your bridges on the same screen.

- **Build it** opens your free build. It does what "Free build" does today.
- **Destroy it** has earthquake pictures. Survive it is hidden.
- **Your bridges** keeps S2's rows: Open, Rename, Delete, newest first. Each row gains a small picture. The list scrolls on its own, so the doors stay put.
- **Remix a level** sits beside the list's heading. It opens today's chooser and name form. With no star it stays visible, disabled, with its reason.
- **Carry on** is at the top right. It names the activity and the bridge ("Carry on destroying, Twin cables") and shows its picture. It is hidden until you have opened something.
- **Empty library:** the list says so. **One example:** the ready-made Starter bridge is one row, "Open a copy". It stays at the bottom once you have saves.
- Warnings, read-only and recovery messages keep S2's place above the list.

| Taps | Today (S2) | Proposed |
|---|---|---|
| Opening to your free build | 2 | 2 (Sandbox, Build it) |
| Opening to a saved remix | 2 | 2 (Sandbox, Open) |
| Remix a level | 2 then the form | the same |

**Trade-off.** At 1024 × 768 about four rows show before scrolling. A chooser on its own page would give a calmer landing, but costs a third tap to a saved bridge. I don't recommend it.

## 2. Destroy it

Pictures: [ready](screens-04-destroy-ready-ipad.jpg), [shaking, tall bridge and truck](screens-05-destroy-shaking-tall-ipad.jpg) ([laptop](screens-05-destroy-shaking-tall-laptop.jpg)), [later events](screens-06-events-active-selected-ipad.jpg), [replay](screens-08-replay-guard-ipad.jpg).

Three fixed bands: a top bar, a status strip and a bottom dock. The camera fits the bridge, its supports and the vehicle between them.

| Feedback | Answer |
|---|---|
| Purple "Shake it!" inside a sentence | Now plain bold words. The only purple action is the real button |
| Status card over the car | No floating card. Status has its own strip, so it can't cover anything |
| Tall vehicle, high structure, low support | Shown together in picture 05 |
| Construction grid | Gone. The build-area box goes too (today's Test mode still draws it) |
| Active or selected | **Active:** dark fill, a dot, "Tap to stop". **Chosen:** pale fill, a tick. In phase 1 Earthquake is a label, not a button |
| Stop | Only for events that last, such as ice. A six-second quake has none; Put it back stops it |
| Strength changed mid-quake | "Now: Severe · Next: Extreme" |
| Shake again | Restarts the six seconds. Damage stays. The button says so |
| Quick extra tap | See below |
| Traffic off | The strip says: "Traffic off. A quake does much less to an empty road." (not drawn) |

**Guarding the replay.**
1. Shake ignores taps for one second after a press.
2. Skip is at the top right, far from Shake.
3. A tap on the scene no longer skips. Skip ignores taps for the first 0.8 s.
4. The end card's buttons ignore taps for 0.5 s.
5. Event controls are hidden during the replay.

**Put it back** is the one name for restoring. There is no separate "Reset bridge".

**Changing bridge:** tap the picture and name at the top. It opens the shelf from round 1 ([02](../02-choose-a-bridge-ipad.jpg)).

## 3. The end of a shake

Both endings should feel like a reward. The top bar stays on screen behind these cards (the pictures leave it out).

| Outcome | Heading | Main button | Also |
|---|---|---|---|
| [Road cut](screens-09-down-it-came-ipad.jpg) | Down it came! | Put it back | Watch again, Edit, Why did it break? |
| [Held, Severe or Strong](screens-10-held-severe-ipad.jpg) | Your bridge held! | Try Extreme (or Try Severe) | Watch the closest call, Edit |
| [Held, Extreme](screens-11-held-extreme-ipad.jpg) | It held at Extreme! | Now try to smash the starter bridge | Watch the closest call, Edit, Change bridge |
| [Road open, damaged](screens-12-held-but-damaged-ipad.jpg) | Still standing, but damaged | Put it back | Try Extreme, Watch again, Why? |

- A bridge that holds gets its own stamp and confetti, and its own replay: the **closest call**, the moment the hardest-working piece peaked. With Reduce Motion the stamp is still.
- "Held" is judged after the quake ends and the next vehicle has crossed.
- "Why" appears only when something broke or came loose.
- **Keep smashing** shows only while an unbroken piece is still joined to a support, above the water. Otherwise it is hidden.
- Reduce Motion keeps round 1's [three stills](../04c-reduce-motion-stills-ipad.jpg).

## 4. The campaign result

This uses the main team's panel and label (their sketch `02-victory.jpg`, commit cd0405d). Provisional until you approve both.

**Recommended:** "Try it in the sandbox", the same size and shape as Level select, last in the second row.

| Case | Picture | Panel height on iPad |
|---|---|---|
| First Level 2 pass, badge card, "See what's new" | [13](screens-13-result-first-level2-ipad.jpg) | 109 px |
| Then the steel unlock | [14](screens-14-result-unlock-ipad.jpg) | 109 px |
| Later pass | [15](screens-15-result-later-pass-ipad.jpg) | 109 px |
| Real-world level with "About the real bridge", low supports | [16](screens-16-result-world-low-ipad.jpg) | 158 px (third row) |
| Tall level | [17](screens-17-result-tall-ipad.jpg) | 109 px |
| Engineer's gap line and four hints | [19](screens-19-result-tallest-ipad.jpg) | 124 px here; 158 px in the main team's wide font |
| Alternative: "Experiment with this bridge" | [18](screens-18-result-alternative-label-ipad.jpg) | 158 px (always a third row) |

- On a laptop the panel is 90 to 126 px, with today's 28 px buttons.
- In these cases the flag and vehicle stay visible, and no support is covered.
- The badge button says "See what's new" when an unlock follows, else "Got it".
- At three stars the star target line goes (their change).

## 5. There and back

Pictures: [flow](screens-30-copy-flow-laptop.jpg), [Destroy it](screens-20-copy-destroy-ipad.jpg), [Edit](screens-21-copy-edit-ipad.jpg), [save](screens-22-copy-save-ipad.jpg), [refused](screens-23-copy-save-refused-ipad.jpg), [full](screens-24-copy-library-full-ipad.jpg), [leaving](screens-25-copy-leave-ipad.jpg), [back](screens-26-back-on-result-ipad.jpg).

**The rules**

1. **When it shows.** Not until Level 2 is passed. Then on every pass: Level 2 itself, revisits (Level 1 too), world levels and passes with help. Never after a fall or over budget.
2. **What opens.** The bridge that just crossed, even if your Best is cheaper. It opens in Destroy it, on that level's site, as a temporary copy. Spending is unlimited.
3. **What is never written.** Campaign Last, Best, stars, badge and hints. Your free build. Any existing remix.
4. **What you always see.** "Temporary copy" and "Level 2 result", in Destroy it, in Edit and behind end cards.
5. **Put it back** restores the bridge as it was when you last pressed Shake on a whole bridge. Your deliberate edits stay. Damage is never saved or edited.
6. **Edit** opens that whole bridge in today's editor. Shake returns to Destroy it.
7. **No automatic save.** Experiments never make duplicates.
8. **Save a copy** asks for a name, ready-filled with the first free "Wider gap copy 1". S1's name warnings apply. It makes one remix. Later edits save to that one by themselves, and Save a copy goes.
9. **Refused save.** The form stays, says why and offers Try again. The copy and your other bridges are unchanged. Where saving is read-only, the button is disabled with its reason.
10. **Full library (100).** It says so. "Choose one to delete" shows your list while the copy waits. Nothing is removed unless you choose it.
11. **Leaving.** An unchanged or saved copy closes at once. An edited, unsaved one asks: Stay, Leave or Save a copy. Menu asks the same.
12. **Interruption.** Switching apps pauses. Closing or reloading loses the temporary copy only. Your pass was already saved.
13. **Back** closes one layer at a time: dialogue, Edit, Destroy it, result. The labelled "Level 2 result" button goes straight there, with rule 11. Escape and browser Back close one layer.
14. **On return** you get the same result, not worked out again. No new stars, badge, unlock, guide card or confetti. Focus is on "Try it in the sandbox".
15. **Next level** then works as normal. Entering from Sandbox still goes back to Sandbox.

**Proof journey** (from the shared decisions): start with a free build and a saved remix; pass Level 2 again with a design that isn't Best; enter, edit, shake, put it back, save a copy, return, Next level; reopen all three. Repeat without saving, and with the write refused.

**For the architect.** Today's store creates a remix from a level's Empty, Road, Best or Last. Saving a design you hold in memory is new. So is saving a copy of the Starter bridge, which has no campaign level.

## 6. One colour key for load

> **Superseded (25 December):** the user chose the main team's key: green, amber and red, with white stripes over 90%. See README.md §3. Kept for the record.

Pictures: [key](screens-07-load-key-ipad.jpg). Matched to the main team's `08-one-meaning-for-red.jpg` (branch `claude/force-analysis-design`). **Provisional:** you haven't approved theirs.

| Look | Words | Second cue | Share of capacity |
|---|---|---|---|
| Green | Easy | plain | under 60% |
| Amber | Working hard | bars, set wide | 60 to 90% |
| Red | Near its limit | bars, set close | over 90% |
| Brown dashes | Broken | dashed | gone |
| Dark orange ring | First to give | ring and label | the first failure |

Must match in Test, Force Analysis, replays and Destroy it:
1. The three colours, words, limits (the game's own 0.6 and 0.9) and bar spacing.
2. "Share of capacity" means the same quantity everywhere.
3. Pulled and squeezed use arrows and words, never another colour. Their blue and red for this would go.
4. The first-failure ring is the same as "Help me fix it" uses for Where.
5. A recorded moment is labelled as recorded. A static estimate is never shown as quake strength.

Today's test-mode key says "<60%, 60–90%, >90%". The words would replace or join it.

## 7. S2 impact

Do this after S2's manual check is signed off. Each needs your yes, dated.

| Criterion | Change | Kept |
|---|---|---|
| AC-S2-01 | "Two large side-by-side buttons" become Build it and Destroy it. "Your remixes" becomes "Your bridges". Carry on added | One Sandbox button on the opening; never skipped; Back first; unlimited spending; campaign left alone; no Remixes on the opening |
| AC-S2-02 | "Omit previews" goes: rows and Carry on have pictures. The free-build line moves onto the door | Two taps; same site and save; `sandbox-free` stays on Build it; all storage checks |
| AC-S2-03 | Remix a level moves beside the list heading | Its chooser, eligibility, form, names and messages |
| AC-S2-04 | Rows gain pictures (reverses "without pictures"). The Starter row is added | Open in two taps, Rename, Delete, order, damaged rows, long lists, warnings |
| AC-S2-05 | Focus falls back to Build it, not Free build. New routes: Destroy it to Sandbox; experiment to result | Every existing route, with and without browser history |
| AC-S2-06 | First focus is Build it. "Both choices and three saves fit" now means both doors and three rows | Keyboard order, 44 px, fit and wrapping |
| AC-S2-07 | Add: find Destroy it, Carry on and the doors without help | The rest of the checklist |
| AC-S2-08 | No change (growth check already retired) | The overall limit |

Tests that call `openFreeBuild` should still work. Tests that look for the "Your remixes" heading or the "Free build" text would change. I haven't counted them.

## 8. Needs the main team's agreement

1. The panel, the button, its label and rules 1, 13 and 14.
2. The colour key, the bars and the first-failure ring; dropping blue and red for pull and squeeze.
3. Replay and Skip changes, if shared replay code is used.
4. The return route in `src/game.ts`.
5. The store change in "For the architect".
6. Row 6 of their size table (below).

## 9. Size

All **estimates**, none measured. Rows follow the main team's `docs/ideas/2026-12-size-plan.md`.

| Piece | Bytes | In their table |
|---|---|---|
| Event controls (bars, strip, dock) | 3,000 to 5,000 | inside Phase 1 (26,000 to 38,000) |
| End cards and replay changes | 3,000 to 6,000 | inside Phase 1 |
| Held stamp and closest-call replay | 1,000 to 2,000 | new; may push Phase 1 up |
| Landing: doors 2,000 to 3,000, rows and pictures 1,500 to 2,500, Carry on about 500 | 4,000 to 6,000 | row 5, extra: same figure |
| Starter bridge | about 1,200 | extra (architect's figure per bridge) |
| Campaign button, copy, return, save and leave dialogues | 2,000 to 4,000 | row 6 says 1,000 to 3,000: I add about 1,000 for the dialogues |
| Load key and bars | 300 to 800 | count once, with Force Analysis (row 2) |
| Monster | 4,000 | row 7, extra |

Phase 1 with its landing, starter and campaign route: about **33,000 to 49,000**.

## 10. The reviewer's ten recommendations

I agree with all ten. Three differ in detail.

- **4 and 5 (the example, Severe):** agreed, but only a real quake-only run can prove them.
- **7 (colours):** agreed, using the main team's words.
- **8 (result panel):** same rule; shorter label in the second row, not a full third row.

One trade-off to see: the reviewer asks to protect an interrupted experiment. Rule 12 protects the originals, but not your unsaved edits.

## 11. Questions for you

1. **Label:** "Try it in the sandbox" or "Experiment with this bridge"? **Recommend the first:** usually no extra height.
2. **Landing:** two doors with your bridges below, revising S2 and adding pictures? **Recommend yes, after S2's sign-off.**
3. **Carry on** at the top right, naming bridge and activity? **Recommend yes.**
4. **Starter bridge** also as a row on the shelf? **Recommend yes.**
5. **Held ending** with stamp and closest-call replay? **Recommend yes,** for about 1 to 2 KB.
6. **Replay:** drop tap-anywhere-to-skip in Destroy it? **Recommend yes.**
7. **Leaving an edited copy:** ask first, only when edited? **Recommend yes.**
8. **Reload:** keep a temporary copy across it? **Recommend no in phase 1.** It needs a new saved slot.
9. **Save a copy of the Starter bridge** too? **Recommend yes,** if the architect finds the store change small.
10. **Colour key:** Easy, Working hard, Near its limit, with bars, everywhere? **Recommend yes.**
