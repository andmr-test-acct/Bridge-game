# The monster: design round

*26 December 2026. Proposals for your decisions. No game code or tests changed. The pictures and numbers come from throwaway trials, so they are experimental.*

**Read [Round 2](#round-2) first.** It replaces round 1's Extreme (30 kN), the Earthquake / Monster switch, the default aim and the size. The rest of round 1 stands.

## In short
- A lavender monster rises out of the gap and **thumps the road three times** where you aim.
- **The starter bridge falls at Severe at the default aim, every time, and stands at Strong.** Unlike the earthquake, it also works with no traffic.
- It fits the Destroy it screen: one Earthquake / Monster switch and an Aim slider are all that's new in the dock.
- It measures **4,629 bytes** after trimming, against a budget of about 4,000.

## 1. What it does
- Its body stands in the gap **behind** the bridge, so it never hides a piece. Only one paw comes over the top. It has eyes on stalks, a three-hair tuft, two square teeth and a mitten paw.
- Each thump (1.6, 2.6 and 3.6 s) is a downward push on the road, shared over a 1 m wide paw. It's a force in the simulation, so runs are deterministic. With no road under the paw, it misses.
- It's gone by 5.5 s. Then the run is judged like an earthquake: fell, cut, damaged, held, or held at Extreme.
- Lavender isn't a stress colour. The bridge stays green, amber and red, with the usual first-break outline.

| Strength | Peak push of the paw |
|---|---:|
| Strong | 6 kN |
| Severe | 20 kN |
| Extreme | 30 kN |

**Aiming**
- **Default:** the middle of the road. A ring and cross mark the spot before you call it.
- **Touch and mouse:** tap the scene. The aim moves to that point along the road.
- **Keyboard:** the Aim slider. Arrow keys move 0.5 m; Home and End go to the banks.
- **Screen reader:** the slider is named "Where the monster thumps" and reads "6 of 12 metres along the road". Not tried with VoiceOver.

## 2. Pictures
Each has a laptop and an iPad (1024 × 768) version; change `-laptop` to `-ipad`. All are the running trial, except where noted.

**Choosing the monster** (default aim):
![Choosing](01-choose-laptop.jpg)

**Aiming** (after a tap near the right end):
![Aiming](02-aim-laptop.jpg)

**The attack** (first thump, Severe):
![Attack](03-attack-laptop.jpg)

**Replay** of the first break, with Skip:
![Replay](04-replay-laptop.jpg)

**End card.** The tally line is S4's; I added it to the trial for this picture only.
![End card](05-end-card-laptop.jpg)

**The held ending** (starter at Strong):
![Held](06-held-laptop.jpg)

**Surviving Extreme** with paper confetti, and its closest call (M14 at 98%). For these two I put First crossing into the starter's slot.
![Held at Extreme](07-held-extreme-laptop.jpg)
![Closest call](07b-closest-call-laptop.jpg)

**The other way to choose** (a mock-up drawn over the real screen): two launch buttons, no switch.
![One tap](08-one-tap-mockup-laptop.jpg)

## 3. Evidence
Run on **S3's real engine** (`claude/s3-build-a`) with the monster added ([src/s3-monster.patch](src/s3-monster.patch)). "Cut" means the road no longer joins the banks. Aims were tried every 0.5 m. Script and output: [evidence.test.ts](src/evidence.test.ts), [evidence.txt](src/evidence.txt). The starter run in the browser trial (another engine copy) matched: 13 of 24 pieces broke.

**Car waiting at the left, as S4 starts** (aims along the road, in metres):

| Bridge | Strong | Severe | Extreme | Severe, traffic off | Extreme, traffic off |
|---|---|---|---|---|---|
| Starter (12 m) | stands everywhere | cut at 1.5 to 10.5 | cut at 1 to 11 | cut at 2.5 to 9.5 | cut at 1.5 to 10.5 |
| First crossing (8 m) | stands | stands | **stands everywhere** | stands | stands |
| Wider gap (12 m) | stands | cut at 2.5 to 9.5 | cut at 2 to 10 | cut at 5.5 to 6.5 only | cut at 3 to 9 |

**Default aim, traffic looping,** pressed at every second frame of a whole crossing:

| Bridge | Strong | Severe | Extreme |
|---|---|---|---|
| Starter (187 moments) | stands 187 | cut 187 | cut 187 |
| First crossing (146) | stands 146 | stands 146 | stands 146 |
| Wider gap (186) | stands 186 | cut 186 | cut 186 |

- **First demonstration** (starter, Severe): the road (M2) snaps and the road is cut at 1.68 s. 13 of 24 pieces break. At Extreme, 14.
- **Margins:** 10% weaker or stronger leaves the starter's and Strong's results unchanged. At 10% stronger, First crossing is cut at Extreme if you aim at 3.5 to 4.5 m. So its survival there is thin.
- **No "damaged but standing":** every run that broke something cut the road.

**Oddities**
- The starter falls on the **first** thump. The other two hit what's left.
- Stronger isn't always worse: on Wider gap, default aim, Severe breaks 16 pieces and Extreme only 3 (both cut the road).
- Wider gap survives a Severe earthquake but not a Severe monster at its middle.
- The car drives past the paw. Nothing collides in the side view.

## 4. Fitting it into S4 and S3
**Destroy it (S4 is approved, so these need your yes, for S5's criteria)**
- The dock's "Earthquake" label becomes the switch. Aim appears only for the monster. It fits one row at 1280 and 1024 wide.
- The button reads "Call the monster!", then "Call it again".
- Status: "Severe monster · Thumping", then "Monster gone · Waiting for the car to cross" (the trial still has its old waiting words).
- The "A quake does much less to an empty road" line shows for the earthquake only.
- Cards, held ending, replay, Skip and confetti are reused unchanged. Lines read "Extreme monster · Road open".
- **A fix S5 needs:** S4 ends a fallen run 1.5 s after the last break. That would cut off thumps two and three. The monster's run shouldn't end before 4.2 s.

**What S3 would change** (quake runs stay as they are; S3's 7 engine tests still pass with the patch)
- `EventKind` adds `'monster'`; `EventPlan` adds `aim` (metres), required for the monster.
- `EventCommand` adds `{ type: 'thump', strength, aim }`.
- `SimEvents` adds `push(t)`, and the simulation shares each push between the ends of the road piece under it.
- `EventCause.kind` follows the latest command, not the plan. `acting` covers the monster's 5.5 s.
- The words "earthquake" in `context.during` and `eventWhy` depend on the kind ("during the monster's visit"; "The monster thumped the road…").
- Replay frames need the kind, time since the call and aim, to draw the monster.

## 5. Size
| Single-file build, over `codex/sb-prototype` (485,363) | Bytes |
|---|---:|
| Untrimmed trial | 5,595 |
| **Trimmed (what's pictured)** | **4,629** |

**Trimming cost** (about 970 bytes): the belly, impact marks, shaped teeth and eye stalks, the paw print above the target, and the visible aim words ("8 m from the left"). The untrimmed drawing is kept in [monster-draw-full.ts](src/monster-draw-full.ts). Going under 4,000 means losing the slider or much of the face. The figure is the trial's; a build on S3 and S4 will differ a little.

## 6. Not checked
A real iPad, Safari, frame rate, VoiceOver, Reduce Motion for the monster (the trial shows it fully risen, but the paw still moves), the whole Tab order, and the toolbar in Edit.

## 7. Decisions for you
Recommendations first. "All as recommended" is enough.

1. **Choosing:** switch then one big button, or two launch buttons? *Recommend the switch.* Your strength, aim and target show before anything happens, it keeps one purple action (S4's rule), and it grows to ice and the rest. Two buttons save one tap the first time, but leave nowhere for the aim.
2. **Strengths 6, 20 and 30 kN?** *Recommend yes.* Strong never breaks these three bridges, Severe fells the starter, and First crossing can earn confetti at Extreme.
3. **Aim:** default at the middle, and fixed once you call it? *Recommend yes.* A tap during the visit sets the next call. The other choice is to steer between thumps.
4. **Aim control:** tap plus a slider? *Recommend yes.* The slider is the keyboard and screen-reader route.
5. **The starter falls on the first thump.** Keep it? *Recommend yes,* and judge it in the play-test. A build-up (two softer thumps first) would need new evidence.
6. **Does surviving an Extreme monster with traffic off earn confetti?** *Recommend yes.* Unlike the quake, it hits an empty road just as hard.
7. **Switch disaster without Put it back,** keeping the damage? *Recommend yes,* like "Shake again".
8. **In Edit, the toolbar's button** reads "Call it!" when the monster is chosen? *Recommend yes.* The full words may not fit. The main lane reviews it.
9. **Size:** raise the monster's allowance from 4,000 to 5,000? *Recommend yes,* and count it at your review before M18c. All shares together are already about 1,400 over 531,000, so this would make it about 2,400. The other choice is a plainer monster and no slider.

## To rebuild the trial
Apply [monster-trial.patch](src/monster-trial.patch) to `codex/sb-prototype` (`ee1cdcc`), then `npm run build:single`. The picture scripts are [shot.cjs](src/shot.cjs) and [shot2.cjs](src/shot2.cjs).

## Round 2

*26 December 2026. After your decisions: a Disaster chooser; a random spot by default, with aiming optional; the starter falls at Severe and Extreme leaves only strong designs standing. The strength check is deliberately coarse. Fine tuning is a later phase. The monster's look is unchanged.*

### R1. Extreme: 48 kN
6 and 20 kN stay for Strong and Severe. S3's engine, the car waiting (as S4 starts), 20 seeds. The number is **how often the road stays open**.

| Design | Severe (20) | Extreme (48) |
|---|---:|---:|
| Railway truss (locomotive) | 20 | 20 |
| Heavy river (heavy truck) | 20 | 13 |
| The canyon (heavy truck) | 18 | 13 |
| Stone arch solution | 20 | 4 |
| Stone viaduct | 15 | 4 |
| First crossing | 20 | 3 |
| River crossing | 14 | 3 |
| Last crossing | 12 | 2 |
| Marsh | 10 | 1 |
| Starter, Wider gap, Stronger stuff, Soft ground, Cable stays | 0 to 4 | 0 |

- **At 48, only the designs built for heavy loads stand most of the time.** At 30, First crossing stood 20 of 20. At 60 it never stands, and the heavy bridges stand only about half the time.
- **With a vehicle half way over, it's much harsher.** Heavy river stands 5 of 20, the canyon 6, the railway truss 0. That applies to calls made while traffic is moving.
- **Severe:** the starter is cut at every spot in the range. It is already hard: several level solutions always fall.
- **Strong** breaks nothing on the starter or any level solution. It does cut one cheap stored Cable stays design at some spots, and one old Soft ground design that falls with no monster at all.
- A road can now stay open with damage (Marsh), so the damaged card can appear.
- "Every level's starter bridge" means each level's own solution here; levels have no other starter. Full output: [round2-evidence.txt](src/round2-evidence.txt), [script](src/round2-evidence.test.ts), [seed counts](src/round2-seeds.py).

### R2. The random spot
- **Range: the middle 60% of the road,** to the half metre (2.5 to 9.5 m on 12 m). The starter stands near the banks, so the ends would look like a dud.
- **From the seed,** so a run is repeatable. Seed 1 puts the starter's first hit at 7 m, every time.
- **Put it back keeps the spot.** The ring then shows where it will hit, so you can strengthen it.
- **Calling again on a standing bridge** moves to the next seed, so a new spot.
- **Before the first call there's no ring.** It's a surprise.
- **Aim** (a button) opens the slider; tapping the scene turns it on too. Turning Aim off gives a new surprise spot.
- **S3:** the engine needs no spot logic. The metres travel in the `thump` command. The screen keeps the spot's seed. This differs from S4's quake rule, where Put it back returns to seed 1.
- **Two gaps.** After a fall, the only ways to a new spot are Aim on then off, or calling twice. And "Try Severe" or "Try Extreme" on a card moves the spot in this trial.

### R3. The chooser
The dock has one button with the current disaster's icon and name. It opens a small dialog; choosing one closes it and fires nothing. The big button then sets it off.

**The dock** (unchanged however many disasters there are):
![Dock](r2-01-dock-ipad.jpg)

**Chooser, two disasters** ([laptop](r2-02-chooser-laptop.jpg)):
![Chooser](r2-02-chooser-ipad.jpg)

**Sketch with six** (placeholder names and icons, [laptop](r2-03-chooser-six-laptop.jpg)):
![Six](r2-03-chooser-six-ipad.jpg)

**Same spot after Put it back** ([laptop](r2-05-put-back-same-spot-laptop.jpg)), and **Aim on** ([laptop](r2-06-aim-on-laptop.jpg)):
![Same spot](r2-05-put-back-same-spot-ipad.jpg)
![Aim on](r2-06-aim-on-ipad.jpg)

**Keyboard and screen reader**
- Checked in Chromium: Enter opens the dialog with focus on the current disaster; Tab and Enter pick another; Escape closes it, keeps your choice and returns focus to the button, without leaving Destroy it.
- The dialog is named "Choose a disaster", and the current one is marked as pressed. Icons are hidden from screen readers.
- To add in the build: the dock button should be named "Disaster: Monster", not only "Monster". Arrow keys don't move between choices. VoiceOver not tried.
- Dock buttons are 44 px high, one row at 1024 wide, with Aim on or off.

### R4. Size
| Over `codex/sb-prototype` | Bytes |
|---|---:|
| Round 1 | 4,629 |
| With random spot and Aim button, old switch | 5,182 |
| **With the chooser (pictured)** | **5,914** |

**Over your 5,000 by about 900.** The chooser adds about 750 and serves every disaster; each further one needs an icon and name (perhaps 150 to 250 bytes, estimated). Without the chooser the monster is about 5,170. Patch: [round2-trial.patch](src/round2-trial.patch), on `codex/sb-prototype`; the pictures use [round2-shot.cjs](src/round2-shot.cjs).

### R5. Decisions for you
1. **Extreme 48 kN** for this phase? *Recommend yes,* and tune later with every disaster.
2. **Random range: the middle 60%?** *Recommend yes.*
3. **Same first spot every time you open a bridge** (seed 1)? *Recommend yes.* It's repeatable and testable. The other choice is a fresh spot each visit.
4. **"Try Severe / Try Extreme" keeps the same spot,** so you compare strengths fairly? *Recommend yes* (a small change to the trial). "Call it again" still moves it.
5. **A new spot after a fall:** add a "New spot" button, or rely on Aim on then off? *Recommend the button,* shown only when a spot is being kept. About 150 bytes, not built.
6. **Ring shown after Put it back?** *Recommend yes.*
7. **Size:** count the chooser with Destroy it (about 800), and give the monster 5,400? *Recommend yes.* Both add to the shares you're reviewing before M18c.
