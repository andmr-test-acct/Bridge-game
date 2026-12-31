# Rock fall, with a meteor at Extreme: design round (S9)

*26 December 2026. Proposals for your decisions. No game code or tests changed. The pictures and numbers come from throwaway trials, so they are experimental.*

## In short
- **Rock fall is the chooser's third entry.** At Strong and Severe, three slate rocks come down on one spot, each from a random side at a random slant. **At Extreme a pink-trailed meteor comes instead,** as a surprise (like Rift for the monster).
- **The strength rule holds on S3's engine,** with 20 seeded random spots per bridge, the car waiting and the car half way over:
  - **Strong (2 kg rocks)** breaks nothing at all on the starter or any of the 13 level solutions;
  - **Severe (45 kg rocks)** cuts the starter's road at all 100 seeds tried, both ways;
  - **Extreme (the meteor, as a hard push)** leaves the Railway truss standing every time with the train waiting, and Heavy river about half the time; almost everything else falls.
- **"Removes what it touches" cuts every bridge,** so nothing could survive Extreme. I recommend the push. It still looks like it smashes through.
- **Size: +6,656 bytes** over the monster trial (the chooser was already counted), or about **6,000** after the first cuts. That's above the 3,000 to 5,000 rough guess.

## 1. How it plays
It fits S4's screen and S5's chooser and spot rules. Almost everything is S5's.

**Choosing.** "Rock fall" is the chooser's third button, with an icon of three slate rocks. The icon never shows the meteor. Choosing fires nothing; the big button reads **"Drop the rocks!"**, then **"More rocks"** *(check in play-test)*.

**What comes**

| Strength | What falls | When it lands (s after the press) |
|---|---|---|
| Strong | 3 small rocks | 1.3, 2.2 and 3.1 |
| Severe | 3 big rocks | 1.3, 2.2 and 3.1 |
| Extreme | 1 meteor | 1.6 |

- **Where:** the spot, then half a metre to one side and the other, so the three don't stack.
- **The slant:** each rock comes from the left or the right, 0.3 to 1 m sideways for each metre down, from the seed. So the same seed gives the same run.
- **The drop:** rocks fall 5 m from above the highest piece at the spot. They hit **the first piece they meet**, so a truss above the road takes the hit before the road does. The meteor comes in fast along a straight line.
- **After the hit** a rock rolls on the way it was going and drops off the bridge. A meteor that is stopped shatters; one that breaks through carries on into the gap.

**The spot (S5's rules, unchanged):** random in the middle 60% of the road, the same first spot each time you open a bridge, Put it back keeps it, "More rocks" on a standing bridge moves to the next spot, Try Severe and Try Extreme keep it, New spot after a fall, and optional Aim (tap the scene or use the slider).
- **New for rock fall: a warning.** As soon as you press, the ring appears at the spot, with a shadow that darkens as the rock comes and a dashed line up its path (pink for the meteor). This answers the old play-test point: rocks start falling on their own at a marked spot, so you never have to work out that you should click. A tap moves the spot for the next press, as with the monster.

**Traffic:** as for the monster. Rock fall works with the road empty, so confetti for surviving Extreme counts with traffic off (as decided for the monster).

**How the run ends:** S4's endings, with S5's rule that a run never ends before the visit is over. In the trial: not before 3.6 s for rocks (after the third lands) and 2.4 s for the meteor. The visit lasts 5.5 s. No call while one is under way (S5's rule).

**Words** *(check in play-test)*: status "Severe rock fall · Look out above"; card "Strong rock fall · Road open"; after the meteor, "Extreme meteor ended" and "Why did it break?" says "…when the meteor hit". The card shows three rocks, or the meteor after Extreme.

**Shared with S5:** the chooser, the spot and its seed, Aim, the slider, New spot, the ring, Put it back, "no call during a visit", the minimum run length, the card face, Try Severe and Try Extreme, confetti with traffic off, Edit's toolbar button ("Drop it!" would be new words).
**New:** rock bodies in the engine (`'rock'` kind, a `rocks` command, a contact step), the warning mark, the rock and meteor drawings, the flash, the icon and the words.

## 2. Pictures
Each has a laptop (1280 × 800) and an iPad (1024 × 768) version; change `-laptop` to `-ipad`. All are the running trial at deviceScaleFactor 2, on the starter.

**The chooser with three entries** ([iPad](01-chooser-ipad.jpg)):
![Chooser](01-chooser-laptop.jpg)

**Severe: the first rock lands on the truss** (ring, shadow and the next rock's path; [iPad](04-rock-landing-ipad.jpg)):
![Rock landing](04-rock-landing-laptop.jpg)

**Severe, later: the starter has fallen** and the third rock comes down ([laptop](05-third-rock-laptop.jpg)):
![Third rock](05-third-rock-ipad.jpg)

**Strong: a small rock, and the held card** ([rock](07-strong-rock-laptop.jpg), [iPad](08-strong-held-ipad.jpg)):
![Held](08-strong-held-laptop.jpg)

**Extreme: the meteor coming, then the strike** ([iPad](09-meteor-coming-ipad.jpg), [laptop](10-meteor-strike-laptop.jpg)):
![Meteor coming](09-meteor-coming-laptop.jpg)
![Meteor strike](10-meteor-strike-ipad.jpg)

**End cards:** after the meteor ([iPad](11-meteor-card-ipad.jpg)), and Severe ([laptop](06-severe-card-laptop.jpg), [iPad](06-severe-card-ipad.jpg)):
![Meteor card](11-meteor-card-laptop.jpg)

**Reduce Motion** (no trail, speed lines or path; [laptop](14-reduce-motion-laptop.jpg), [iPad](14-reduce-motion-ipad.jpg)).

**Colours** (each fill at least ΔE2000 18 from every colour in the brief's §1.1, the ramps at 101 steps, the grape and the Where mark): rock slate `#5c7a7a` (18.8, closest the load arrows), meteor `#8a76a0` (19.5), trail `#ff74c8` (24.3), glow `#fff0fa` (19.0). Greys were all too close to "slack" or "broken", hence the teal slate. Outlines are the ink.

## 3. Evidence
Run on **S3's engine as merged** (`main` 706284f) with the monster patch and a rock body added ([s3-rock.patch](src/s3-rock.patch)). Script: [rock-evidence.test.ts](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/rockfall/src/rock-evidence.test.ts). "Cut" means the road no longer joins the banks within 8 s. Each bridge got **seeds 1 to 20**: the spot is S5's `surprise(seed)`, and the slants come from the same seed. **Waiting** means the car sets off as the rocks are called (as S4 starts); **midway** means the call comes when the car's front reaches the middle. Contact is a spring of 200 kN per metre of overlap, softer as it bounces away (the weather chat's figure).

**How often the road stays open, of 20** (waiting / midway). [Output](src/evidence-rocks.txt), [meteor output](src/evidence-meteor.txt).

| Design | Strong 2 kg | Severe 45 kg | Meteor 25 kg | **Meteor 35 kg** |
|---|---|---|---|---|
| Starter | 20 / 20 | **0 / 0** | 0 / 0 | 0 / 0 |
| Railway truss | 20 / 20 | 20 / 3 | 20 / 10 | **20 / 1** |
| Heavy river | 20 / 20 | 17 / 6 | 17 / 3 | **9 / 1** |
| The canyon | 20 / 20 | 10 / 14 | 8 / 10 | 3 / 3 |
| River crossing | 20 / 20 | 18 / 3 | 14 / 0 | 3 / 0 |
| First crossing | 20 / 20 | 14 / 20 | 1 / 5 | 0 / 0 |
| Stone viaduct | 20 / 20 | 0 / 1 | 2 / 2 | 1 / 1 |
| Last crossing | 20 / 20 | 0 / 0 | 0 / 6 | 0 / 1 |
| Marsh | 20 / 20 | 5 / 0 | 5 / 0 | 0 / 0 |
| Wider gap, Stronger stuff, Soft ground, Cable stays, Stone arch | 20 / 20 | 0 to 1 | 0 | 0 |

- **Strong:** nothing breaks at all, on any bridge, at any seed (all 560 runs untouched).
- **Severe:** the starter is cut at **100 of 100 seeds, both ways** ([output](src/evidence-starter-100-seeds.txt)). At 40 kg one midway seed stands; at 30 kg 16 do.
- **Extreme at 35 kg** is never kinder than Severe, except one seed each on Stone viaduct and Last crossing. At 25 kg it's kinder than Severe on the Railway truss and Last crossing midway, so I recommend 35.
- **Removes what it touches** (every piece within 0.6 or 1.0 m of the hit): every bridge is cut at every seed, except Heavy river once in 20. Any hit on the road cuts it, and one through a truss's top chord brings it down. That breaks the rule that the strongest bridges survive.
- **Margins are thin.** 10% heavier at Strong (2.2 kg) cuts Marsh once in 20; 10% lighter at Severe (40.5 kg) leaves the starter standing once in 100 ([output](src/evidence-margins.txt)). Marsh is the weak point: 3 kg cuts it twice in 20. The [full sweep](src/evidence-rock-sweep.txt) has 5 to 150 kg.
- **The car matters.** A rock that lands while the car is on the same stretch does far more than one on an empty road. "Waiting" is usually the harsher case for rocks (the reverse of the monster).

**Why the masses look odd.** A 2 kg rock is a pebble, and 45 kg is about 30 cm across. The game's bridges are light, and a falling rock hits hard: 2 kg from 5 m peaks at about 6 kN, like the monster's Strong thump. **The player never sees kilograms,** so the trial draws rocks bigger than their mass (0.4, 0.6 and 0.7 m across), the way the monster's push isn't its real weight. The meteor is 35 kg at 30 m/s (peak about 80 kN).

**Not measured:** saved and known designs, other contact stiffness, `npm run probe` (it doesn't know rocks yet), and WebKit determinism. The engine passes S3's 116 acceptance tests with the change, including the ban on `Math.hypot` and platform maths (the trial uses `core/trig` and its own cube root).

## 4. What S3 and S5 would change
- `EventKind` adds `'rock'`; the plan's `aim` is required for it, as for the monster. `EventCommand` adds `{ type: 'rocks'; strength; aim }`.
- `SimEvents` adds `contact(t, h, top)`: the engine steps the bodies with the simulation's substeps and returns pushes on the pieces they touch. The simulation supplies `top(x, below)`: the highest unbroken piece at x. This is the first disaster with its own moving bodies, so the engine keeps state per run (replay frames need the bodies' positions recorded, as the trial does in the frame's event moment).
- `EventCause` and the diagnosis words gain the rock fall and the meteor.
- S5's "no call during a visit", minimum run length and confetti-with-traffic-off rules need "or rock fall" added.

## 5. Size
Single-file build, over the monster round 3 trial (`codex/sb-prototype` with [round3-trial.patch](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/monster/src/round3-trial.patch), 493,498 bytes). Patch: [rockfall-trial.patch](src/rockfall-trial.patch), on top of round 3.

| | Bytes |
|---|---:|
| **Rock fall and meteor, as pictured** | **+6,656** |
| Of which: physics (`rock.ts`) | about 1,700 |
| drawings, icon and flash (`rock-draw.ts`) | about 3,000 |
| engine, simulation, run, dock, card and words | about 1,950 |

**First cuts, in order** (each measured, cumulative about 670):

| Cut | Saves |
|---|---:|
| the dashed path up to the rock | 208 |
| speed lines behind falling rocks | 205 |
| debris squares in the meteor's flash | 123 |
| the shine on each rock | 102 |
| the "removes what it touches" code (if you choose the push) | 30 |

After these, about **6,000**. Further (not measured): the meteor's own card face (about 200, the card would show rocks), the shadow (about 150). The build on S3 to S5 will differ; S5's spot, ring and chooser code is reused, so the build may come out a little smaller than the trial.

## 6. Not checked
A real iPad, Safari, frame rate, VoiceOver, keyboard order, the replay and its Reduce Motion stills with rocks, level moods (only the starter was pictured; the trial couldn't open level solutions in Destroy it), the Edit toolbar's words. **Weak spots seen:** after the bridge falls, the ring follows the fallen pieces down into the gap (the build should keep it at road height); the meteor's strike moment is mostly flash, as it shatters on contact.

## 7. Decisions for you
Recommendations first. "All as recommended" is enough.

1. **The meteor is a hard push, not "removes what it touches"?** *Recommend the push.* Removal cuts every bridge, so nothing could survive Extreme. The push still breaks and flings what it hits.
2. **Strengths: Strong 2 kg, Severe 45 kg, meteor 35 kg at 30 m/s,** for this phase? *Recommend yes,* and tune later with every disaster (backlog). The margins are thin, as noted.
3. **Draw rocks bigger than their mass** (the player never sees kilograms)? *Recommend yes.* True size would be pebbles at Strong.
4. **Three rocks at Strong and Severe, one meteor at Extreme,** landing at 1.3, 2.2 and 3.1 s (meteor 1.6 s)? *Recommend yes.*
5. **The warning:** the ring, a shadow and a dashed path appear as soon as you press? *Recommend yes.* It answers "it wasn't clear you had to click".
6. **The meteor stays a surprise:** the chooser and the button never mention it; the card shows it after Extreme? *Recommend yes,* like Rift.
7. **Rocks hit the first piece they meet,** so a truss over the road shields it? *Recommend yes.* It rewards a real design idea.
8. **Words:** "Rock fall", "Drop the rocks!", "More rocks", "Look out above", and "Drop it!" in Edit's toolbar? *Recommend yes,* checked in play-test.
9. **Size:** allow **6,500** for S9 (measured 6,656, about 6,000 after the cuts), in the limit raise? *Recommend yes,* with the first cuts made. The other choice is a plainer look (about 5,500: no meteor face, shadow, path or speed lines).

## To rebuild
- **Evidence:** apply [s3-rock.patch](src/s3-rock.patch) to `main` (706284f), put [rock-evidence.test.ts](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/rockfall/src/rock-evidence.test.ts) in `tests/unit/`, then `OUT=out.txt [KIND=meteor] [MASSES=2,45] [METEORS=push:35,remove:0.6] [SEEDS=20] [ONLY=regex] npx vitest run --project unit tests/unit/rock-evidence.test.ts`.
- **Pictures:** apply round 3's patch, then [rockfall-trial.patch](src/rockfall-trial.patch), to `codex/sb-prototype` (ee1cdcc), `npm run build:single`, then [rock-shot.cjs](https://github.com/andmr-test-acct/Bridge-game/blob/claude/modest-babbage-mbzc29/docs/design/sandbox-disasters/rockfall/src/rock-shot.cjs) (paths inside are the scratch ones).
