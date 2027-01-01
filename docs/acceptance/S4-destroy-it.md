# S4: Destroy it (phase 1, slice C)

**Approved by the user · 2026-12-26 (all 13 questions as recommended) · one slice, one PR.** *Revised 2026-12-25 after the main lane's review (12 points, read against Force Analysis at `d074457` on `codex/force-analysis-build` and the toolbar H+ Light criteria, AC-M23-77 to 92).* Plan: [phase1-plan.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/sandbox/phase1-plan.md) (slice C). Design: [round-2/README.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/README.md) (the user's answers in §8), [screens.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/screens.md) §2 and §3, [destroy-evidence.md](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/round-2/destroy-evidence.md). Engine: [S3-disaster-engine.md](S3-disaster-engine.md). Measured prototype: `codex/sb-prototype` (`ee1cdcc`).

You open Destroy it from today's Sandbox screen, the starter bridge stands ready, and you shake it down. Your own saved bridges can be shaken too. Nothing is scored.

- **Builds on S3:** `EventPlan`, `createEvents`, `FailureInfo.event` and `SimResult.event`, the replay's `ReplayFrame.event`, `EventHistory` (the last 1,200 frames plus the first break), and `disaster: true` on See it's analysis target.
- **Merges only after S3 (both PRs), the size raise to 531,000, Force Analysis and, if question 9 is answered as recommended, the toolbar H+ Light slice.** Both S4 and the toolbar change `toolbar.ts`, and the toolbar changes the picked-piece outline (AC-M23-81). The logic parts (AC-S4-03 and 04) can be built meanwhile.
- **The main lane reviews the shared parts** before merge, marked *(main lane)* below: the confetti (`src/render/celebration.ts`, `src/ui/celebration.ts`), the Force Analysis label (`src/learning/forces.ts`, `src/ui/analysis-panel.ts`), anything in the replay or result code (`src/replay/`, `src/ui/replay-bar.ts`, `src/scoring/banner.ts`), and the toolbar's Test button (question 8).

**In:** the starter built in, the car waiting until your first press; the dock (Strong, Severe, Extreme, Shake it, Traffic, Edit, Put it back); the status strip with the first break outlined and named; the collapse replay with Skip; the end cards, the held ending with its closest call, paper confetti for surviving Extreme; "Why did it break?" with the "Disaster moment" label in Force Analysis; Reduce Motion stills; choosing the starter or one of your saved bridges; keyboard, touch and screen reader; iPad landscape and laptop.

**Out (later slices):** the two-door landing and Carry on (S6); "Try it in the sandbox", campaign bridges, Save a copy, asking before you leave an edited copy (S7); the monster (S5); Keep smashing; door and row pictures; Survive it, scores and badges (the "Extreme Engineer" idea stays in the backlog).

## The user's decisions this rests on (2026-12-25)

- Round 2, all as recommended except 8: the pictured starter; the car waits for your first press; the line "A quake does much less to an empty road"; the quake does its damage through traffic; no tap-anywhere-to-skip in the replay (keep the Skip button).
- **8, changed:** surviving **Extreme** earns confetti, until a higher setting exists; surviving Strong or Severe gets the quieter held ending with the closest-call replay.
- Confetti terms from the main lane: a `'paper'` kind in `rain()`, the same rules as AC-M23-26, called from sandbox files (not `intro-panel.ts`), the file's header comment reworded, AC-M23-26's tests unchanged and passing.
- The colour key is the main lane's: green, amber and red, with white stripes over 90%. Today's toolbar stays. Use "stretched", not "pulled", in new text. Force Analysis's second view is called "Stretched or squeezed?" here ("Pulled or squeezed?" at `d074457`).
- Phase 1's share is 30,000 bytes over 459,356. The plan gives this slice about 13,000.

## Conventions (the interfaces the tests rely on)

- **Screen:** `Screen` in `src/game.ts` gains `'destroy'`. The starter opens as `Place` `{ kind: 'sandbox-copy' }`, whose `destinationOf` is `null` (nothing is written). A saved bridge opens as today's `{ kind: 'sandbox-save', saveId }`.
- **Starter data:** `src/sandbox/starter.ts` exports `STARTER` (`id: 'starter'`, `packId: 'sandbox'`, name "Starter bridge", the Sandbox's 12 m site `DEFAULT_LEVEL`, the car, and the design from `round-2/starter-bridge.json`). It must equal `tests/fixtures/sandbox/starter-bridge.json` (24 pieces, cost 5,396).
- **The run:** `src/ui/sandbox/disaster-run.ts`, DOM-free (no `document`, `window` or `performance`), so `[Logic]` tests can drive it. `src/sandbox` still may not import `physics` (AC-S3-07). Its shape:
  - `new DisasterRun(level, design, { traffic, vehicle })`; `shake(strength)`; `step()` (one 1/60 s frame); `putBack()`; `setTraffic(on)`.
  - Read-only: `phase` (`'ready' | 'shaking' | 'settling' | 'ended'`), `strength`, `traffic`, `frame`, `firstBreak` (`{ frame, piece, anchor, name }` or `null`), `ending` (below), `tally` (`{ broken, pieces, loose }`), `closest` (`{ frame, piece, share }` or `null`), `history` (S3's `EventHistory`).
  - `Ending` is `'fell' | 'cut' | 'damaged' | 'held' | 'held-extreme'`.
  - Seeds: the first shake after opening or Put it back uses seed 1; each Shake again in the same run uses the next whole number.
- **Test IDs** (prefix `destroy-`): `destroy-room`, `destroy-top`, `destroy-back`, `destroy-bridge` (the bridge's name; opens the shelf), `destroy-menu`, `destroy-status`, `destroy-dock`, `destroy-strong`, `destroy-severe`, `destroy-extreme`, `destroy-shake`, `destroy-traffic`, `destroy-edit`, `destroy-restore` (Put it back), `destroy-skip`, `destroy-next-still`, `destroy-card`, `destroy-watch`, `destroy-why`, `destroy-why-card`, `destroy-see-it`, `destroy-stronger`, `destroy-starter-again`, `destroy-change`, `destroy-shelf`, `destroy-done-edit`. The entry on the Sandbox screen is `sandbox-destroy`. The confetti canvas keeps `celebration`. Force Analysis keeps `forces-source`.
- **Test hook** (`window.__bridgeTest`, test builds only): `getDestroyState()` returns the run's read-only fields above plus `{ bridge: { kind: 'starter' | 'save', saveId, name }, replaying, still, cardButtons }`; `stepDestroy(frames)` advances the live run by whole frames at once (no waiting, as with the fake clock); the first-break outline is read with today's `getFixMarks()` (no new hook).
- **Replay frames:** campaign, free-build and ordinary sandbox replays keep their frames exactly (byte for byte, as S3's AC-S3-08 requires). Any field S4 adds to `ReplayFrame` is optional and absent on an ordinary run.
- **Local storage:** Force Analysis's last view, `bridge-game.forces` (AC-M23-64), is the one key outside `bridge-game.sandbox.` that S4 may write (question 5).
- **Words** live in one DOM-free file, `src/learning/destroy-words.ts`, so `[Logic]` tests can check them. Player-facing wording is marked *(check in play-test)*; its tests check that the words exist and fit, not their exact text, except where this file quotes a decided line.

## Criteria

### Getting there and choosing a bridge

- **AC-S4-01** `[Browser]` **Into Destroy it, and back.** Today's Sandbox screen gains a third large choice, **Destroy it** (`sandbox-destroy`), after Free build and Remix a level, with the line "Shake a bridge until it breaks." *(check in play-test; replaced by S6's doors)* *Revised 2026-12-27 (the user asked): the line is "Earthquakes, monsters and more!".*
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Destroy it's top bar has Help, just before Menu.
  - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* Destroy it's line is "Earthquakes, Monsters, Falling Rocks and more!" (AC-S13-05).
  - It opens Destroy it straight away, with the starter bridge standing, **Severe** chosen and Traffic on. The car waits at the start of its approach. **Nothing moves until your first press of Shake it.**
  - The top bar shows Back, the bridge's name (Starter bridge), the tag "Temporary copy", and Menu.
  - **Back**, Escape and the browser's Back close one layer at a time: Edit, a dialogue, the card, the replay, then Destroy it, which returns to the Sandbox screen with focus on Destroy it. **Menu** goes straight to the opening.
  - Without browser history (AC-S2-05's init script), the on-screen routes still work, with no wait for a history event.
  - Opening, shaking and leaving 10 times in a row leaves no stale layer, timer or animation frame running (the hook reports the run gone once you've left).
  - This touches approved S2 criteria: see "Approved criteria this touches" below.
  - *Revised 2026-12-26 (S7a: leaving an edited starter asks first (AC-S7-05), and the starter’s top bar gains Save a copy; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*

- **AC-S4-02** `[Browser]` **Choose a bridge to shake; nothing is scored or written.** The bridge's name in the top bar opens a shelf (`destroy-shelf`): the Starter bridge first, then your readable saved bridges in S2's order (newest first).
  - Choosing one opens it in Destroy it, on its own level's site, with the vehicle it was saved with (or that level's own). The strength you had chosen stays. Cancel or Escape leaves the bridge you had.
  - Damaged or newer saves aren't offered; the shelf says how many were left out and why, in S2's words. With no saves, the shelf shows only the starter and the line "Bridges you save in the Sandbox appear here." *(check in play-test)*
  - Your free build and campaign bridges are not on the shelf in S4 (question 12; campaign bridges come with S7).
  - **Edits to a saved bridge save to it**, as in Build (S1's automatic saving), with S1's refused-save and read-only messages. Damage is never saved. **Edits to the starter are kept only while you stay in Destroy it**; leaving or reloading loses them, and the starter always opens as built (question 10).
  - **Unscored:** no budget, cost limit, stars, badge, unlock, guide card, hints or Help me fix it reward anywhere in Destroy it. Across opening, shaking, editing, choosing and leaving, AC-S1-21's check holds: zero writes, removals or clears outside `bridge-game.sandbox.`, except Force Analysis's own `bridge-game.forces` (named in the test, and only when you change its view; question 5). Campaign progress is byte for byte the same.
  - *Revised 2026-12-26 (S7a: leaving an edited starter asks first (AC-S7-05); Save a copy keeps the edits (AC-S7-03); reloading still loses them; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*
  - *Revised 2026-12-29 ([S15-ready-bridges.md](S15-ready-bridges.md); the user agreed; applies from the S15 build):* the shelf starts with five ready-made bridges, the starter first.
  - *Revised 2027-01-01 (M37; the user agreed; applies from the M37 build):* your saved bridges are inside the shelf's **My bridges** heading, which starts closed ([M37](M37-bring-your-bridge.md)).

### The shake

- **AC-S4-03** `[Logic]` **The run does what the dock says, the same every time.** With `DisasterRun` on the starter:
  - Before the first `shake`, `step()` changes nothing: no frame advances and the car stays at its start.
  - `shake(s)` starts S3's quake at strength `s` at the next frame (frame 0 for the first press), and the car sets off as the ground starts to shake. A `shake` during shaking ("Shake again") restarts the six seconds at the strength now chosen, and the damage stays.
  - A second `shake` within 60 frames (1 s) of the last is ignored.
  - `putBack()` returns the whole, undamaged bridge (with any edits) to the waiting state: car at the start, nothing moving, `firstBreak`, `ending` and `closest` cleared, and the chosen strength kept (question 4).
  - `setTraffic(false)` while ready removes the car (S3's `vehicles: []`); `setTraffic(true)` puts it back, waiting. While shaking, settling or ended, traffic can't change until Put it back.
  - The same bridge, strength, traffic and sequence of presses (by frame) give identical frames and the same ending, every time, in Node, Chromium and WebKit.
  - *Probed 2026-12-25* (S3 PR A, `claude/s3-build-a` `0db4cd5`, a throwaway Vitest probe; `npm run probe` has no events yet): starter, car waiting, first press at frame 0, seed 1:
    - Strong: nothing broke.
    - Severe: the road (M5) snapped at 3.57 s; the road was cut at 3.58 s.
    - Extreme: the road (M2) snapped at 1.44 s.
    - Extreme with traffic off: nothing broke.
  - *Revised 2026-12-29 ([S14-more-sites.md](S14-more-sites.md); the user agreed; applies from the S14 build):* the starter's site has Stone (also in this file's Conventions). The bridge doesn't change.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: a press may also call a snowstorm.
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, a press may also call a tornado. Once a tornado has taken a vehicle, no new vehicles set off until the next call of any disaster ([AC-S17-03](S17-tornado.md)).
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* a stronger earthquake pressed on a bridge with nothing broken starts fresh, also during a shake ([S19](S19-stacked-disasters.md)).

- **AC-S4-04** `[Logic]` **How a shake ends.** `ending` is set once, and the run stops stepping then:
  - **fell:** the road no longer joins the two banks, and the vehicle or part of the road fell into the gap.
  - **cut:** the road no longer joins the two banks, and nothing fell. Also when no vehicle finishes crossing within 30 s after the shaking stops.
  - For fell and cut, the run ends once nothing has broken for 1.5 s, and at most 5 s after the road was cut *(targets, check in play-test)*.
  - **held / held-extreme / damaged:** the road still joins the banks after the shaking stops and, with traffic on, after the next vehicle finishes crossing after that moment. With traffic off, 1 s after the shaking stops *(target)*. **damaged** if any piece broke or support came loose. **held-extreme** if nothing broke, the last shake was Extreme **and traffic was on** (question 3). Otherwise **held**.
  - **tally** is the run's own count when it ends: broken pieces of all pieces, and supports that came loose. It doesn't change afterwards.
  - **closest** is the unbroken piece with the highest share of its capacity at any frame while the ground was shaking, with that frame.
  - A bridge that breaks under its own weight once the shake starts ends the same way. Its words come from S3 ("during the earthquake").
  - *Probed 2026-12-25* (as AC-S4-03):
    - Starter at Severe ends **fell**: 14 pieces broken 1.4 s after the cut, 19 by 3 s, the last at 6.16 s, so the run ends at about 7.7 s with **19 of 24 broken, no supports loose**. The test reads the count from the run, not this number. *Revised 2026-12-26 (the starter's roller runs off its bearing as it falls, so the card says "1 support came loose"; shown truthfully; the user agreed).*
    - Starter at Strong ends **held**: the car finished crossing at 5.52 s (during the shake), then 11.73 s, so held is judged at about 11.7 s. Closest call: **the road (M5) at 94%**, 3.62 s.
    - Starter at Extreme, traffic off: **held**, not held-extreme (closest call 99%). This is why question 3 matters.
    - First crossing's reference at Strong, Severe and Extreme: **held / held / held-extreme**, closest call 39%, 43% and 47%; crossings finish at 4.17 s and 9.03 s at Extreme.
    - Wider gap's reference at Extreme, car waiting: held (99%). With looping traffic it held only 41 of 150 in the trial: don't promise it.
    - Not probed: **damaged** (the only known case, Marsh at Extreme, was 1 run in 150 with looping traffic). The test uses a hand-made fixture, to be found by the test writer; if none can be found, that sub-check is a risk to raise.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: these endings also apply to a snowstorm ([AC-S10-07](S10-snowstorm.md)). For snow, **closest** looks at every frame to the ending.
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, these endings also apply to a tornado, with two changes ([AC-S17-05](S17-tornado.md)). The run waits for a taken vehicle's flight to finish, even past the 5 s after the cut. If the road holds, a taken vehicle ends the wait for a crossing: the run waits only for vehicles still on their way.

- **AC-S4-05** `[Browser]` **The screen while it shakes.** Three bands that never overlap: the top bar, a status strip (`destroy-status`, `role=status`) and the bottom dock (`destroy-dock`). The camera fits the bridge, its supports and the vehicle between the strip and the dock.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* the top bar gains Help, just before Menu.
  - **The dock:** the label "Earthquake" (not a button), then Strong, Severe and Extreme as a group with one shown chosen (`aria-pressed`), **Shake it!** (the only purple action), Traffic on/off, Edit and Put it back.
  - Shake it! reads "Shake again" once the ground has started shaking, until Put it back.
  - **The status strip** says, in order *(check in play-test)*:
    - "Ready · Severe earthquake" before a press;
    - "Severe earthquake · Shaking";
    - "Now: Severe · Next: Extreme" when you pick another strength mid-shake;
    - "Shaking stopped · Waiting for the car to cross";
    - "Traffic off. A quake does much less to an empty road." whenever traffic is off (this line is decided);
    - and from the first break, "First break: " and its name.
  - **The first break is outlined and named** at once, on the canvas and in the status strip.
    - **The name is the campaign banner's own sentence** (`failureLine`, AC-M23-30), shared, not a copy: "First break: " then, for example, "The road was stretched too far and snapped." The user approved "was stretched too far and snapped" for both on 2026-12-26 (AC-M23-93, with a dated note on AC-M23-30); it arrives with the H+ Light toolbar slice, which S4 merges after. The test checks the shared sentence, not a copy of its wording.
    - **The outline is today's Where mark** (`drawFixMarks`: dark orange with a white edge), set through `game.fixMarks`. It is not a new style. It stays on that piece until Put it back, and `getFixMarks()` reports it. Dark orange still only means "it went wrong here" (AC-M23-81).
  - **Guards:** Shake it ignores presses for 1 s after a press. The dock is hidden while the replay or a card shows.
  - The strip announces the first break and the ending once each, not every frame. It never covers the bridge or the vehicle.
  - Stripes over 90% follow the main lane's decision for the test view (AC-M23-66).
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* the dock's order, groups and look are AC-S11-01 and 04, and "Put it back" reads "Reset" (AC-S11-03).
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: the screen also serves the snowstorm, with its own button and strip words ([AC-S10-08](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the screen also serves the tornado, with its own button and strip words ([AC-S17-07](S17-tornado.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the strip also announces, once, that the tornado took a vehicle ([AC-S17-11](S17-tornado.md)).
  - *Revised 2027-01-01 (one view for every vehicle, [M36](M36-one-view.md); the user agreed): "the vehicle fully in view" holds for the car. A longer vehicle's rear may be off screen at the start.*

### Endings

- **AC-S4-06** `[Browser]` **The collapse replay, with Skip.** When a run ends fell or cut, a slow-motion replay of the first break plays at once, from 0.8 s before it to 2 s after *(targets)*, from S3's recorded frames (no simulation runs). The broken piece is outlined and the strip reads "Replay · " and its name. Then the end card shows.
  - **Skip** (`destroy-skip`) is at the top right, far from Shake it. It ignores presses for the first 0.8 s. **A tap or click on the scene does nothing** (no tap-anywhere-to-skip). Escape also skips.
  - **Watch again** on the card plays the same replay. **Watch the closest call** on a held card plays 0.8 s before the closest call to 0.8 s after, with that piece outlined and "Closest call: the road at 94%" (its name and share) *(check in play-test)*.
  - **With Reduce Motion:** three stills instead of motion: just before, the moment (outlined), and after. "Next still" (`destroy-next-still`) steps through them, with "Still 1 of 3". Skip still works. There's no camera jolt, and the ground offset is drawn as S3 records it (AC-S3-09).
  - Replays use the same frames each time: the same frame shows the same picture.
  - **Other replays are untouched:** campaign, free-build and ordinary sandbox replays keep their frames exactly, with no new keys. The slow-motion replay here uses its own Skip and strip line, and adds nothing to the normal replay bar (`replay-bar`: no new button, mark or label).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, after a tornado the replay shows the whole moment, with its own start and end ([AC-S17-06](S17-tornado.md)). Every other disaster keeps the window above.

- **AC-S4-07** `[Browser]` + `[Logic]` **The end cards, the held ending and paper confetti.** One card (`destroy-card`, a labelled region with a heading), over the scene with the top bar still showing *(headings and buttons: check in play-test)*:

  | Ending | Heading | Main button | Also |
  |---|---|---|---|
  | fell | Down it came! | Put it back | Watch again, Edit, Why did it break? |
  | cut | The road is cut | Put it back | Watch again, Edit, Why did it break? |
  | damaged | Still standing, but damaged | Put it back | Try Extreme (not after Extreme), Watch the closest call, Why did it break? |
  | held | Your bridge held! | Try Severe (after Strong), Try Extreme (after Severe), or Put it back (after Extreme with traffic off) | Watch the closest call, Edit |
  | held-extreme | It held at Extreme! | Now try to smash the starter bridge (Change bridge if this is the starter) | Watch the closest call, Edit, Change bridge |

  - Below the heading, one line: for fell, cut and damaged the tally ("19 of 24 pieces broke. No supports came loose."), counted as in AC-S4-04; for held, "Severe earthquake · Road open". With traffic off it adds "Traffic was off." *(check in play-test)*
  - "Try Severe" and "Try Extreme" shake again from where you are at the next strength. "Why did it break?" shows only when something broke or came loose.
  - The card's buttons ignore presses for 0.5 s. Focus moves to the main button.
  - **One thing at the bottom** (AC-M23-86): the dock, the replay's Skip and strip line, an end card, the "Why did it break?" card and Force Analysis's strip never show together. "Why did it break?" replaces the end card (Back returns to it), and never stacks on it.
  - **The held ending** has its own stamp. With Reduce Motion the stamp is still.
  - **Paper confetti for held-extreme only** *(main lane)*:
    - `[Logic]`: `rain('paper', …)` gives only paper pieces, in `CONFETTI_COLOURS`. `'badge'` and every material give exactly what they gave before (AC-M23-26's tests unchanged and passing). The header comment of `src/render/celebration.ts` is reworded to cover the Sandbox.
    - `[Browser]`: it plays once, as the card first appears (not on Watch again or after returning from Edit), for about 2.5 s. It stays behind the card, never stops a press, and leaves nothing behind. None with Reduce Motion.
    - It's started by `mountCelebration` from `src/ui/sandbox/`, not through `intro-panel.ts`.
    - **The flag's small confetti (AC-M14) never plays in Destroy it** (question 2). With looping traffic it would burst at every crossing.
  - No card or confetti shows on a campaign level, and the campaign's own cards and celebrations are unchanged.
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* the cards' "Put it back" button reads "Reset"; it does the same.
  - *Revised 2026-12-29 ([S15-ready-bridges.md](S15-ready-bridges.md); the user agreed; applies from the S15 build):* "if this is the starter" becomes "if this is a ready-made bridge".
  - *Revised 2026-12-29 ([S16-heavier-vehicle.md](S16-heavier-vehicle.md); the user agreed; applies from the S16 build):* the held and held-extreme cards also offer the next heavier vehicle, after the main button.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: the cards also serve the snowstorm ([AC-S10-11](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, the cards also serve the tornado ([AC-S17-10](S17-tornado.md)). When it took a vehicle and the bridge held, the heading names the vehicle ("Your bridge held, but the car didn't!"), and "Watch the closest call" becomes "Watch it fly".
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* a stronger try starts fresh when nothing broke, and the card's line starts with the disasters ([S19](S19-stacked-disasters.md)).

### Looking closer

- **AC-S4-08** `[Browser]` **Edit, Why did it break?, and the disaster moment** *(main lane: Force Analysis, toolbar)*.
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Edit shows Help.
  - **Edit** opens today's editor on the whole bridge (no damage). **The dock is hidden** while you edit (AC-M23-86).
  - **Today's toolbar in Edit** shows what it shows for a named save today:
    - the cost alone, with no budget;
    - Speed (it doesn't change the shake);
    - the vehicle picker;
    - Menu, which goes to the opening.
    - It shows no budget, stars, hints, Help or Help me fix it.
  - **Test reads "Shake it!"** (question 8): it takes you back to Destroy it and shakes at the chosen strength. It is the same button, in the same place and size, and still the only solid purple button (AC-M23-78). Nothing else in the toolbar moves. It fits AC-M23-79's widest sandbox case (five materials, Mirror on, Cancel showing, the longest vehicle name) at 1366 × 768, 1280 × 720 and 1024 × 768 touch, with the tests' wide font.
  - Back to Destroy it (`destroy-done-edit`), Back and Escape return without shaking. Either way the run starts fresh, waiting, with your edits.
  - **Why did it break?** replaces the end card with a small card (`destroy-why-card`). It shows S3's event words (AC-S3-06): the "What happened" sentence and the one event explanation, with no hints, Try this list or advice (question 6). Its **See it** (`destroy-see-it`) opens Edit with Force Analysis on the disaster moment.
    - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* the card opens with the break in everyday words, and the "What happened" sentence moves to the end, smaller (AC-S13-01).
  - **Which view See it opens:** "Disaster moment" shows only in **How hard?** and **Stretched or squeezed?**. **All the forces always says Estimate** (AC-M23-67, last line).
    - See it opens on the view you used last if it's one of those two.
    - If All the forces was the last view, See it opens on How hard? that once, and doesn't save it as your last view.
  - **The tag** *(revising AC-M23-67 with a dated note, if the user and the main lane agree)*:
    - `ForcesInfo.source` gains `'disaster'`, and `forces-source` reads **"Disaster moment"**.
    - It is solid like "From your test", and the word tells it apart without colour (AC-M23-74).
    - It shows the piece colours and the vehicle from S3's recorded first-break frame, with the broken piece picked.
    - Any change to the bridge turns it into **Estimate** at once, as AC-M23-67 does for From your test. Opening Force Analysis from the toolbar in Edit also gives Estimate.
  - **With no vehicle** (traffic was off), the approved words "It was being stretched. The {vehicle} is where it was at that moment." (`there(moment)` in `src/learning/forces.ts`, also used for a support) would name a vehicle that isn't there. With no vehicle in the moment, the second sentence reads **"There was no traffic at that moment."** (for a piece and for a support) *(check in play-test)*. With a vehicle, the words are unchanged.
  - **"The estimate leaves disasters out"** (question 7). In Destroy it's Edit, the Estimate tag in Force Analysis's head row reads **"Estimate · leaves out disasters"** *(check in play-test)*, and its accessible name is "Estimate. The estimate leaves disasters out."
    - It adds no line to the strip, so How hard? and Stretched or squeezed? keep one height of at most 160 px (AC-M23-64), stone line included.
    - In All the forces (at most 200 px, scrolling inside), the tag says the same.
    - **Tested** on a saved remix of a stone level (Stone arch) at 1024 × 768 touch and 1280 × 720, with the tests' wide font, in all three views:
      - the tag stays on one line, not clipped;
      - both simple views are the same height as without it, and at most 160 px;
      - the head row's buttons stay at least 44 × 44 px on touch.
  - **A break at the very first instant** (no recorded frame with forces before it):
    - See it opens on **Estimate** with the broken piece picked, as AC-M23-67 (revised) and AC-M23-68 require. If a support gave way, nothing is picked.
    - The explanation goes **in our "Why did it break?" card, above See it, not in Force Analysis's strip**: "It broke as the shaking began, so there's no disaster moment to show. See it shows the estimate." *(check in play-test)*. Force Analysis's strip adds nothing.
      - *Revised 2026-12-28 ([S13-plain-words.md](S13-plain-words.md); the user agreed; applies from the S13 build):* after a monster or rock call, the first-frame line has its own words (AC-S13-03).
    - Fixture to be found by the test writer: a saved bridge that breaks on the first frame after the press. *Not probed*: a risk if none exists. Then the case is checked in `[Logic]` against the tag rule alone.
  - Ordinary Force Analysis (campaign, free build, saved remixes in Build) is unchanged: no "Disaster moment", no new words, the same last-view saving.
  - *Revised 2026-12-30 (S10, the snowstorm; agreed by the user)*: all this also applies to a snowstorm ([AC-S10-11](S10-snowstorm.md)).
  - *Revised 2026-12-30 (S17, the tornado; agreed by the user)*: from the S17 build, all this also applies to a tornado. With Tornado chosen, Edit's button reads "Twist it!" ([AC-S17-10](S17-tornado.md)).
  - *Revised 2026-12-30 ([S18-keep-disaster.md](S18-keep-disaster.md); the user agreed; applies from the S18 build)*: coming back from Edit with nothing changed shows the finished run's end card again, not a fresh run; after See it, Force Analysis opens on Disaster moment again; the label "Estimate · leaves out disasters" reads "Without the disaster".
  - *Revised 2026-12-30 (S19; the user agreed; applies from the S19 build):* Why did it break? shows the disasters and the tally instead of the "What happened" sentence ([S19](S19-stacked-disasters.md)).

### For everyone, and size

- **AC-S4-09** `[Browser]` **For everyone, on iPad and laptop.**
  - *Revised 2026-12-30 (S20, [Help elsewhere](S20-help-elsewhere.md); the user agreed):* Help is in the Tab order, just before Menu.
  - Every control is a native button with a visible focus ring. Tab and Shift+Tab follow the visible order: top bar, then dock; on a card, its buttons; in the replay, Skip (focused when the replay starts). Enter activates. Space stays the pan key (AC-M2-07).
  - Keys underneath (the game's shortcuts) are inactive while Destroy it is open, except in Edit, where today's keys work.
  - The canvas has a label ("Bridge in the earthquake"). The strip's announcements and the card's heading and line are read out once.
  - **Touch:** every target is at least 44 × 44 CSS px.
  - **Layouts:** iPad landscape 1024 × 768 and 1180 × 820 at DPR 2, and laptop 1280 × 800, 1366 × 768 and 1280 × 720, with S1's wide test font. Nothing overlaps, is clipped or scrolls sideways. The bridge, its supports and the vehicle are fully in view between the strip and the dock, for the starter and for a saved Wider gap remix (tall supports).
  - iPad portrait may need panning but mustn't break.
  - *Revised 2026-12-26 (S7a: in the keyboard order Save a copy comes between the bridge’s name and Menu; applies from the S7a build, whose tests are in `tests/s7a-updates/`; the user agreed)*
  - *Revised 2026-12-27 (play-test; [S11-destroy-buttons.md](S11-destroy-buttons.md); the user agreed; applies from the S11 build):* the keyboard order follows the dock's new visible order (AC-S11-05).
  - *Revised 2027-01-01 (one view for every vehicle, [M36](M36-one-view.md); the user agreed): "the vehicle fully in view" holds for the car. A longer vehicle's rear may be off screen at the start.*

- **AC-S4-10** `[Build]` **Small.** *Revised 2026-12-26 (the build measured +20,349; the user accepted it as it is, to reach play-test sooner, with a tightening pass afterwards): the limit is **20,500 bytes**, was 13,000.* This slice adds at most **20,500 bytes** to the single file over its merge base, measured as in AC-S3-10 (same Node, `npm ci`, `npm run build:single`, both SHAs recorded).
  - The file stays within the overall limit (531,000 once raised; AC-M14-27).
  - Phase 1's total across S3 to S7, excluding the monster, stays within 30,000 over 459,356.
  - The prototype's matching parts measured 12,783: Destroy it controls 7,474, end cards and replay 1,739, held ending and confetti 1,173, starter 1,165, words and Force Analysis 1,232. Some of that (Save a copy and its dialogues) belongs to S7, and the Sandbox-screen entry is new.

- **AC-S4-11** `[Manual]` **You play it,** on a laptop and a real iPad in landscape (Safari and the Claude app recorded separately):
  - Find Destroy it without help.
  - Shake the starter down at Severe and watch the replay.
  - Put it back; shake it at Strong and watch the closest call.
  - Turn traffic off and read the line.
  - Edit the starter so it survives Severe.
  - Shake one of your own bridges at Extreme. If it holds, does the confetti feel earned?
  - Try Reduce Motion, keyboard only and VoiceOver.
  - Note the frame rate during the collapse on the iPad.
  - Say whether any tap skipped something you wanted to see, and whether "Why did it break?" told you anything.

## Approved criteria this touches (each needs the user's yes, dated)

| Criterion | Change | Kept |
|---|---|---|
| AC-S2-01 | "Two large side-by-side buttons" become three: Free build, Remix a level, Destroy it | Everything else |
| AC-S2-04 | "Directly below both choices" becomes "below the three choices" | Everything else |
| AC-S2-05 | New route: Destroy it back to the Sandbox screen, focus on Destroy it | Every existing route |
| AC-S2-06 | Tab order gains Destroy it after Remix a level. "Both choices and three saves fit before scrolling" becomes "all three choices and three saves" | First focus stays on Free build; 44 px; fit and wrapping |
| AC-M23-67 | A third source, "Disaster moment", in the first two views only, reachable only from Destroy it; there the Estimate tag adds "leaves out disasters" | Both existing tags and every campaign case |
| AC-M23-64 | See it opens How hard? once, unsaved, when All the forces was last | Saving the last view everywhere else |
| AC-S1-21 | Its zero-writes check extends to Destroy it, allowing Force Analysis's `bridge-game.forces` by name (dated note; question 5) | Everything else |
| AC-M23-30 | The banner sentence, shared with Destroy it's strip: "was stretched too far and snapped" (the main lane proposes it; their user decides) | Everything else |

AC-M23-26 (the campaign celebration) and AC-M14's flag confetti are **unchanged**. Their tests must pass untouched. S2's tests that list the Sandbox screen's buttons in order (`tests/acceptance/s02/access.spec.ts`, AC-S2-06) need the one extra button, with a dated note. S6 later replaces all four S2 revisions.

## Implementation tests expected

- **Logic (Vitest):**
  - AC-S4-03 and 04 on `DisasterRun`: the starter at each strength, traffic off, First crossing's reference, the damaged fixture, determinism across repeats.
  - AC-S4-07's `rain('paper')` and the unchanged kinds.
  - The starter data equals the fixture.
  - Words in `destroy-words.ts`.
- **Browser (Playwright, fake clock, `stepDestroy`):**
  - AC-S4-01 routes, with and without history.
  - AC-S4-02 shelf, saving and zero writes.
  - AC-S4-05 strip, dock and outline.
  - AC-S4-06 replay, Skip, no scene skip, stills.
  - AC-S4-07 each card, and the confetti once and not with Reduce Motion.
  - AC-S4-08: Edit's toolbar and Shake it!, Why, the tags in each view, the no-vehicle words, the stone remix layout and the first-instant case.
  - AC-S4-09 keyboard, screen reader names and five layouts.
- **Build:** AC-S4-10, the size script as in S3.

*CI time budget:* about **9 minutes** of new tests: about 25 browser tests at 15–30 s, and logic runs of up to 3,600 frames each (seconds). S3's 480-press sweep is not repeated. Together with S3 in CI group e this would pass 20 minutes, so **S4 needs its own group**, or S3's sweep moves to a slow job.

## Re-tests

S1 and S2 (entry, saves, zero writes), S3 (the engine it drives), M23 (Force Analysis tags and views, AC-M23-26 confetti, Help me fix it, the toolbar H+ Light's fit and one-thing-at-the-bottom), M14 (flag confetti), M7 (replay frames unchanged), M4 (Force Analysis), M20 (the toolbar), M22 (the new place kind), plus determinism.

## Questions for the user

Recommendations first. You can answer in one line, such as "all as recommended" or "yes except 3". *Renumbered 2026-12-25 after the main lane's review: 5 and 9 are new.*

1. **How you get in for now:** a third large choice, **Destroy it**, on today's Sandbox screen (revising AC-S2-01, 04, 05 and 06, dated; S6 replaces it)? *Recommend yes.* The other option, a small button beside "Your remixes", touches the same criteria and is harder to find.
2. **Confetti:** only the big paper rain when a bridge holds at Extreme, and never the flag's small burst in Destroy it? *Recommend yes,* as the main lane suggests. With looping traffic the flag would burst at every crossing.
3. **Extreme confetti needs traffic on?** *Recommend yes.* The probe shows the starter "holds" at Extreme with traffic off, so any bridge would earn it. With traffic off you get the quiet held ending, with "Traffic was off."
4. **After Put it back, does the car wait again and the same shake play,** so the same bridge and strength always give the same result? *Recommend yes:* an edit then gets a fair test. The other option, traffic looping after Put it back, makes the result depend on when you press (the starter fell at 479 of 480 moments in the trial).
5. **Allow Force Analysis's own saved view** (`bridge-game.forces`, AC-M23-64) as the one key outside sandbox storage that Destroy it may write, by name, with a dated note on AC-S1-21? *Recommend yes.* It's only which view you used last, and refusing it would mean Force Analysis behaving differently in Destroy it.
6. **"Why did it break?":** a small card with S3's event words and one See it button, opening Force Analysis on the disaster moment? *Recommend yes.* The other option is the full Help me fix it panel, which is bigger and was built for repairs ("no repair lesson after a smash you wanted").
7. **"The estimate leaves disasters out":** only in Destroy it, and inside the Estimate tag ("Estimate · leaves out disasters") rather than as a new line in the strip? *Recommend yes.* The campaign has no disasters yet, and a new line wouldn't fit the strip's 160 px on stone levels.
8. **In Edit, the toolbar's Test reads "Shake it!"** and takes you back to shake, with nothing else in the toolbar changed? *Recommend yes* (a few lines in `toolbar.ts`, reviewed by the main lane). The other option is a separate "Back to Destroy it" bar, with Test hidden.
9. **S4 merges after the toolbar H+ Light slice,** not only after the size raise? *Recommend yes.* Both change `toolbar.ts`, and the toolbar changes the picked-piece outline (AC-M23-81). AC-S4-03 and 04 (logic) can be built meanwhile.
10. **Edits to the starter are lost when you leave,** without asking, until Save a copy and the leave prompt arrive in S7? *Recommend yes,* with the "Temporary copy" tag always showing.
11. **Keep the rare "Still standing, but damaged" card?** *Recommend yes.* It's a real state, it costs little, and without it a damaged survivor would get "Your bridge held!".
12. **Your free build on the shelf?** *Recommend not in S4.* It would add a third kind of bridge, and its edits go to campaign progress. S6's doors give it a home.
13. **This slice's own limit of 13,000 bytes** (AC-S4-10), inside phase 1's 30,000? *Recommend yes,* from the prototype's 12,783.
