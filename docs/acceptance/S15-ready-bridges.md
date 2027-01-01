# S15: Ready-made bridges to destroy

**Approved by the user, 2026-12-29** (every recommendation). Backlog card B-071. Built after [S14](S14-more-sites.md), on its sites. The probes were run on `main` at `cdf1eddf` with a throwaway S14 prototype. `main` has since moved to `771f2a0` (M24, 562,577 bytes); each slice's size limit is measured against its own base.

Open **Destroy it** and pick from five ready-made bridges: today's Starter bridge and one on each new site. You can start breaking things without building first.

**In:** four new bridges; where you pick them; Edit, Save a copy and the leave question for all five.
**Out:** the Starter bridge itself; new disasters; tuning the strengths; scores; ready-made bridges in Build it; the campaign.

## Decisions

**Settled (the user, 2026-12-28):**

1. S15 is built second, on S14's sites.
2. One ready-made bridge per new site.
3. A ready-made bridge must not be a passing answer to the campaign level whose ground it stands on.

**Settled (the user, 2026-12-29: every recommendation):**

1. **Are these the right four bridges, and the right names?** **The mantis** (River), **Low rider** (Soft ground), **The cricket** (Deep gorge) and **Two towers** (Wide river). Each looks different, uses what its site is for, and falls the first time you press Shake it! at Severe. The builder may adjust a bridge's looks if every rule in AC-S15-01 to 03 still holds.
2. **Where do you pick them?** The Destroy it door still opens the Starter bridge at once. The list under the bridge's name, and Your bridges on the Sandbox screen, show all five. The other way is a chooser behind the door, as Build it has, which costs a tap before the fun.
3. **You've changed one ready-made bridge and pick another. What happens?** It asks first, with today's Stay, Leave and Save a copy. The other way is to keep the changes to all five until you leave, then ask about each one.
4. **Approve the changes to earlier criteria** listed at the end, and an allowance of **2,900 bytes**? *Agreed.*

*Revised 2026-12-29 (the user's play-test):* the River bridge is called **The mantis** and the Deep gorge bridge **The cricket**. Their IDs stay `humps` and `legs`.

## Conventions

- **`src/sandbox/starter.ts`** exports `READY`, the five bridges in S14's site order, with `STARTER` first and unchanged, and `readyOf(id?)`, which gives the starter for a missing or unknown ID. Each has `STARTER`'s shape: `id`, `packId: 'sandbox'`, `name`, `level` (its S14 site), `vehicle: 'car'` and `design`.
- **Place:** `{ kind: 'sandbox-copy'; ready?: string }`. No `ready` means the starter. Nothing is written for it, as today.
- **`room.bridge.kind`** stays `'starter'` for all five, and gains `ready` (its ID). `DestroyRoom.choose(saveId, ready?)` picks one.
- **Test IDs:** `sandbox-starter` stays. The new rows' buttons are `sandbox-ready-humps`, `-low`, `-legs` and `-towers`.
- **Fixture:** `tests/fixtures/sandbox/ready-bridges.json`, the four designs written out.
- **The four designs,** in the starter's notation (joints as ID, x, y; then each material and its pieces). Low rider and The cricket buy no piers.

  | ID and name | Site | Pieces | Cost | Piers |
  |---|---|---|---|---|
  | `humps`, The mantis | River | 34 | $11,363 | P1 |
  | `low`, Low rider | Soft ground | 13 | $2,911 | none |
  | `legs`, The cricket | Deep gorge | 40 | $10,866 | none |
  | `towers`, Two towers | Wide river | 33 | $12,396 | P1 and P2 |

  ```
  humps
  J1,2,0 J2,4,0 J3,6,0 J4,10,0 J5,12,0 J6,14,0 J7,1,0.5 J8,2.5,3 J9,4,2.5 J10,5.5,0.5 J11,7,1 J12,9,1 J13,10.5,0.5 J14,12,2.5 J15,13.5,3 J16,15,0.5
  road:A1J1,J1J2,J2J3,J3P1,P1J4,J4J5,J5J6,J6A2 wood:A1J7,J10J3,J11J3,J16A2,J12J4,J13J4 steel:J8J9,J9J10,J7J1,J8J1,J9J2,J7J2,J11J2,J13J14,J14J15,J14J5,J15J6,J16J6,J12J5,J16J5 masonry:J10J11,J11P1,P1J12,J12J13 cable:J8J2,J15J5
  low
  J1,2,0 J2,4,0 J3,6,0 J4,2,-1.5 J5,4,-1 J6,6,-1.5
  road:A1J1,J1J2,J2J3,J3A2 steel:A1J4,J1J5,A2J6,J3J5,J2J5 masonry:J1J4,J3J6 cable:J4J5,J6J5
  legs
  J1,2,0 J2,4,0 J3,6,0 J4,8,0 J5,10,0 J6,12,0 J7,14,0 J8,16,0 J9,18,0 J10,20,0 J11,22,0 J12,3,-2.5 J13,8,1 J14,10,1 J15,12,3 J16,21,-2.5 J17,16,1 J18,14,1
  road:A1J1,J1J2,J2J3,J3J4,J4J5,J5J6,J6J7,J7J8,J8J9,J9J10,J10J11,J11A2 steel:A3J12,J12J3,J12J1,J12J2,J3J13,J4J14,J14J15,A4J16,J16J9,J16J11,J16J10,J9J17,J8J18,J18J15 cable:A1J12,J13J5,J5J15,J14J6,A2J16,J17J7,J7J15,J18J6 wood:J13J14,J4J13,J5J14,J17J18,J8J17,J7J18
  towers
  J1,2,0 J2,4,0 J3,6,0 J4,8,0 J5,10,0 J6,12,0 J7,14,0 J8,16,0 J9,18,0 J10,20,0 J11,22,0 J12,8,1 J13,8,3 J14,16,1 J15,16,3
  road:A1J1,J1J2,J2J3,J3J4,J4J5,J5J6,J6J7,J7J8,J8J9,J9J10,J10J11,J11A2 wood:P1J4,J4J12,J12J13,P2J8,J8J14,J14J15 cable:J12J3,J12J5,J13A1,J13J1,J13J6,J13J2,J14J9,J14J7,J15A2,J15J11,J15J6,J15J10,J13J15 steel:J5P1,J7P2
  ```

## Criteria

### The four bridges

- **AC-S15-01** `[Logic]` **They stand until you call something.** Each new bridge equals its fixture, fits its site, and is a legal design there (piece lengths, build area, bought piers).
  - With the car it stands through 150 s of ordinary traffic with nothing broken.
  - **At Strong, nothing breaks,** for the earthquake, and for the monster and the rock fall at every half metre of the middle 60% of the road, with traffic on and off.
  - *Probed 2026-12-28 (a script on `DisasterRun`; `npm run probe` can't run disasters):* all four pass. The closest any piece came at Strong was 96% (The mantis), 88% (Low rider), 93% (The cricket) and 95% (Two towers). The starter's was 94% in the earthquake.
  - **A guard:** nothing breaks at 10% over Strong either, in the same cases. A small physics change that made Strong break one fails here. If that happens, the bridge is adjusted, not the disaster.
  - *Probed 2026-12-28 (the strengths changed in a scratch copy):* the guard passes for all four. The closest was 97.6% (Two towers).

- **AC-S15-02** `[Logic]` **They fall when you want them to.** From the first call on a whole bridge, with the car waiting, traffic on and the first spot, every bridge **falls** at Severe and at Extreme, to the earthquake, the monster, and the rocks or meteor.
  - *Probed 2026-12-28 (same script), at Severe:*

    | Bridge | First spot | Earthquake | Monster | Rocks |
    |---|---|---|---|---|
    | The mantis | 9 m | 3 of 34 broke | 6 | 5 |
    | Low rider | 4.5 m | 0 of 13 broke, 2 supports pulled out | 3 | 3 |
    | The cricket | 14 m | 29 of 40 broke | 28 | 26 |
    | Two towers | 14 m | 21 of 33 broke | 19 | 18 |

  - **It isn't promised everywhere.** At some spots, or with traffic off, a bridge holds at Severe or Extreme. For example, the monster at Extreme leaves Two towers standing at 10 of 29 spots. The starter is weaker: it falls at every spot.
  - Tests check that each ends in a fall, not the exact counts.
  - *Probed 2026-12-28:* at 10% **under** Severe, 9 of these 12 cases still fall. Low rider and The cricket hold in the earthquake, and Two towers in the rocks. So there's no guard on this side (see Risks).

- **AC-S15-03** `[Logic]` **None of them is a campaign answer.** For each new bridge and the campaign level its ground comes from:
  - It uses at least one material that level doesn't allow, so `checkImport` with that level's own materials refuses it.
  - Nothing on these screens can put it into that level, and opening, breaking, editing or saving one writes nothing to `bridge-game.progress`.
  - *Probed 2026-12-28:*

    | Bridge | Not allowed on that level | Other reasons it wouldn't pass |
    |---|---|---|
    | The mantis | Cable, Stone | Over budget, and it falls under that level's vehicle |
    | Low rider | Cable, Stone | It falls under that level's vehicle |
    | The cricket | Wood, Cable | It falls under that level's vehicle, and reaches above its build area |
    | Two towers | Wood, Steel, Cable | It reaches above its build area. A car does cross it |

  - Two swaps were tried on each: every piece that isn't allowed became the cheapest allowed material that fits, or became steel where that's allowed (stone on the last). None of the results passed.

### Picking one

- **AC-S15-04** `[Browser]` **Five to pick from.**
  - **The Destroy it door** opens the Starter bridge, standing, with Severe chosen, as today.
  - **The list under the bridge's name** (`destroy-shelf`) shows the five first, then your saved bridges, newest first. The new ones read, for example, "Two towers · Wide river" *(check in play-test)*. "Starter bridge" keeps its words.
    - *Revised 2027-01-01 (M37; the user agreed; applies from the M37 build):* your saved bridges are inside the **My bridges** heading, which follows the five and starts closed ([M37](M37-bring-your-bridge.md)).
  - **Your bridges** on the Sandbox screen shows five ready-made rows after your own, the starter first. Each has a picture, its name, its site, "Ready-made", a line about saving a copy, and **Open a copy**, which opens Destroy it on that bridge.
  - The line with no saves becomes "Your own saved bridges will appear above these."
  - All five show whatever happens to storage, as the starter does (AC-S6-02).
  - **Choosing one opens it as built,** on its own site, whole and waiting. The strength and disaster you chose stay.
  - Back returns to the Sandbox screen, with focus on the button you went in by.

- **AC-S15-05** `[Browser]` **It fits.** At 1024 × 768 and 1180 × 820 (touch), and 1280 × 720, 1280 × 800 and 1366 × 768, with the tests' wide font:
  - With no saves, all five rows show without scrolling, except at 1280 × 720, where four show and the list scrolls to the fifth. With saves, the list scrolls. The doors always stay put.
  - With no saves, the shelf shows without scrolling.
  - *Revised 2026-12-29 (M27 slice B; the user agreed):* the six places now sit above the rows on the Create screen, so the five ready-made rows are reached by scrolling and needn't all show at once. The doors are gone, and the places scroll with the screen.
  - Every button is at least 44 px tall, and no name is cut off.
  - Each bridge, its supports and the car are in view between the strip and the dock. The aim slider covers none of them (AC-S11-02).
  - *Probed 2026-12-28 (a throwaway prototype, Chromium, DejaVu Sans):* with no saves, the list needs 315 px. It has that at four sizes, and 268 px at 1280 × 720. The page itself never scrolls. The shelf is 480 × 431 px and doesn't scroll. The longest shelf label, "Two towers · Wide river", is 175 px of 440. The longest row title, "Two towers · Wide river · Ready-made", is 342 px. With Aim on, the lowest support ends at least 32 px above the slider, worst at 1280 × 720 on The cricket.

### Playing with one

- **AC-S15-06** `[Browser]` **Everything in Destroy it works on all five.** On each new bridge:
  - The earthquake, monster, rock fall and meteor can be called. Aim, Random, Traffic, Reset, the replay, the end card and **Why did it break?** (S13) work as on the starter.
  - Low rider's first Severe earthquake breaks no piece. Its card says so truthfully: "0 of 13 pieces broke. 2 supports came loose." The why card's first line is "A soft ground support carried too much and pulled out."
  - **Edit** opens the whole bridge with every material and every vehicle choice. A vehicle heavier than the car can bring it down with no disaster, as it does the starter.
  - On River and Wide river, the pier note in Edit stays clear of the Back buttons (AC-S13-06).
  - At **held-extreme**, the card's main button is Change bridge, as for the starter. On your own bridges, "Now try to smash the starter bridge" still opens the starter.
  - *Probed 2026-12-28 (logic only):* every bridge, with each of the six vehicles and each disaster at Severe, reached an ending.

- **AC-S15-07** `[Browser]` + `[Logic]` **Your changes are safe.** Edits to a ready-made bridge are temporary, as the starter's are, until you save a copy.
  - **Save a copy** suggests the bridge's own name, such as "Two towers copy 1". It saves your changed bridge on its own site, with the vehicle you picked. The copy is then one of your bridges (S7a).
  - **Leaving** with unsaved changes asks first (AC-S7-05). The line names the bridge: "You changed Two towers and haven't saved it."
  - **Choosing another ready-made bridge** with unsaved changes asks the same question. Stay keeps everything as it was. Leave opens the bridge you chose, as built. Save a copy saves first, then opens it.
  - **Looking at one of your own bridges** doesn't ask, as today. Your changes are held. Choosing the same ready-made bridge brings them back. Choosing a different one asks.
  - **One bridge's changes never appear on another.** Open the starter, choose Two towers, then the starter again: each is as built, and nothing asks. *Found 2026-12-28:* the first prototype got this wrong, because today's code puts the held design back on whatever ready-made bridge opens next.
  - Reloading loses unsaved changes, as today. Saved copies of the starter are untouched.
  - *Probed 2026-12-28:* a saved copy of each is at most 3,532 characters of the 25,000 allowed.

### Size and play-test

- **AC-S15-08** `[Build]` **Size.** At most **2,900 bytes** over the merge base with `main`, measured with a script like `tests/acceptance/s13/compare-size.sh` (same tools, both byte counts recorded), and within the overall 580,000. Once S15 has merged, only the overall limit applies.
  - *Measured 2026-12-28:* a working prototype on top of S14's came to 564,382 bytes, **+2,262**.

- **AC-S15-09** `[Manual]` **Your play-test,** on an iPad in landscape and a laptop:
  - Find the four new bridges without help. Did you look under the bridge's name, or on the Sandbox screen?
  - Break each one with each disaster at Severe. Which is the most fun? Is any too easy or too hard?
  - Do the names fit the bridges? Does each look like a real bridge?
  - Low rider's supports pull out before anything snaps. Is it clear what happened?
  - Change one, then pick another. Does the question make sense?

## Implementation tests expected

- **Logic:** AC-S15-01, 02 and 03 on `READY` and `DisasterRun`; the held changes in AC-S15-07 on `DestroyRoom`.
- **Browser:** AC-S15-04, 05, 06 and 07, with the fake clock. One bridge per disaster is enough in the browser; the logic tests cover the rest.
- **Build:** AC-S15-08.

*CI time budget:* about 6 minutes of new tests (an estimate: about 11 browser tests, plus about 1 minute for the Strong sweep). The sweep is 352 runs, and again for the guard. In the probe, 95 s covered about 1,100 runs. No job should pass 20 minutes. Put S15 in the shortest acceptance group, measured again.

## Shared files (the campaign coordinator reviews these)

| File | Change |
|---|---|
| `src/game.ts` | `Place` gains `ready`; opening a ready-made bridge by its ID |

- The toolbar, `styles.css`, `app.ts`, `screens.ts`, `input.ts` and `src/render/` need no change in the prototype.
- **Sandbox files:** `starter.ts`, `destroy-room.ts`, `destroy.ts`, `copy-form.ts` and `remixes.ts`. Any new words go in `src/learning/destroy-words.ts`.

## Changes to approved criteria and tests

Agreed 2026-12-29, with a dated "Revised" note on each. IDs don't change.

| Criterion | Where | What changes |
|---|---|---|
| AC-S4-02 | `S4-destroy-it.md:52` | The shelf starts with five ready-made bridges, not one |
| AC-S4-07 | `S4-destroy-it.md:126` | "Change bridge if this is the starter" becomes "if this is a ready-made bridge" |
| AC-S6-02 | `S6-landing.md:80` | Five ready-made rows come last, the starter first of them. The no-saves line's words |
| AC-S6-03 | `S6-landing.md:97` | The `starter` record is written for any ready-made bridge. Its shape stays |
| AC-S7-03 | `S7a-save-a-copy.md:86` | Save a copy works for all five, and suggests that bridge's name |
| AC-S7-05 | `S7a-save-a-copy.md:112` | The question names the bridge, and also asks when you choose another ready-made bridge |

- **Checked, with no change needed:** AC-S3-04, AC-S5-03, AC-S8-03 and AC-S9-04. Their strength rules name the Starter bridge, which doesn't change. AC-S5-04 and AC-S9-07 pick the spot from the road's length, so they work on any site. S11 and S13 have no rule for one bridge only.
- **Tests that must change** (found by reading, not run): `s04/routes.spec.ts` lines 88 and 100 (the shelf's exact list), and the S6 row tests that expect one ready-made row or the old no-saves line. The S7 leave test keeps its steps, but its line's words change if it checks them.
- **For the test writer:** `tests/milestones.json` gains `"S15": "in-progress"`; `.github/workflows/ci.yml` and `tests/unit/tools/ci-workflow.test.ts` gain S15 in one group.

## Risks

- **It depends on S14.** The cricket reaches 3 m above the road and Two towers 3 m, so both need S14's question 3 answered yes. If the answer is no, both need a new design.
- **Tuning the strengths later** can change which bridges fall, most of all if Severe gets weaker. AC-S15-01 and 02 will show it, and the bridges may need adjusting with it.
