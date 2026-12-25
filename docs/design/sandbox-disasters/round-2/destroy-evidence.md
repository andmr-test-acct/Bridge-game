# Destroy it: real evidence from the trial build

Evidence for your decisions. No game code or tests changed. The numbers come from the throwaway trial (`trial-7.patch` on `70a29df`), so they are experimental.

## The short answer
- **Yes, a starter bridge falls at Severe from the earthquake alone, at all five traffic moments.** Ordinary traffic is on the road. There is no meteor and no other event.
- **It is not quite every moment.** I tried 480 press moments, one per 1/60 s. It fell at 479. One 1/60 s moment leaves it standing.
- **It needs the traffic.** With Traffic off it stands, even at Extreme.

## 1. The starter bridge
File: [starter-bridge.json](starter-bridge.json). Site: the Sandbox's own 12 m gap, with four rock supports. Car.

![Ready](destroy-01-ready-laptop.jpg)

- 24 pieces: road, wood, steel and cable. Cost 5,396. All joints are on the 1 m grid, so you can rebuild it by hand.
- It is a low truss with a raised middle.
- **Spoilers:** it uses steel and cable. Wider gap and Stone arch share the 12 m gap but don't allow them. Every other level has a different width. The Canyon and Last Crossing are 24 m and 28 m with high supports. Please still look at the shape yourself.
- **Ordinary traffic:** 96 crossings in 10 minutes, nothing broke. Hardest-working piece: 73%.
- It was found by a computer search over thousands of designs.

## 2. The first press, at five moments
Severe is one press of "Shake it!". Times are seconds after the press.

| Moment | Car's front at the press (bridge is 0 to 12 m) | First damage | Road cut | Severe | Strong |
|---|---|---|---|---|---|
| Approaching | -0.2 m | 3.58: road piece snaps | 3.58 | Falls | Stands, nothing broken |
| Mid-span | 7.3 m | 0.62: road piece snaps | 0.63 | Falls | Stands, nothing broken |
| Leaving | 12.0 m | 3.57: road piece snaps | 3.58 | Falls | Stands, nothing broken |
| Between crossings | 16.2 m | 3.57: road piece snaps | 3.58 | Falls | Stands, nothing broken |
| After Put it back (traffic restarts) | -1.0 m | 3.57: road piece snaps | 3.58 | Falls | Stands, nothing broken |

- All first damage is a **broken piece**. No support came loose. A second piece (a wooden post or top piece) goes in the same instant.
- **Runs are deterministic.** A repeat gave identical results. The browser matched the headless runs.
- **Weak spot in the story:** the first thing to break is the road itself. So "first damage" and "road cut" are the same instant. You see one event, not a chain.
- At Strong the hardest-working piece reaches 88 to 96%. The real movement is about 2 cm, so the picture must exaggerate it, as the trial does.

### How much timing matters
| All 480 press moments | Result |
|---|---|
| Severe | falls 479 (one miss, with the car just past the middle) |
| Severe, 10% weaker | falls only 302 |
| Strong | stands 475 (falls at 5 moments, as the car leaves) |
| Strong, 15% stronger | stands 418 |
| Extreme | falls 480 |
| Traffic off, any strength | stands |

**The smallest fix.** A change in the design did most of the work. I then tried one- and two-piece changes to the best designs and found none with no misses. So:
1. **Recommended:** until your first press, the car waits at the start of its approach. It sets off as the ground starts to shake. Every first press is then the same run: it falls 3.6 s later. In the trial's timing this still falls with a 10% weaker quake, as long as the car starts no more than 0.4 m onto the bridge. Normal looping starts after Put it back. If you want the car looping from the start, keep looping and accept 1 miss in 480.
2. Use the same start after Put it back, for the starter only. Your own bridges are never changed.

### The other candidate
[starter-bridge-alternative.json](starter-bridge-alternative.json) tells a better story. A wooden post is crushed first, and the road is cut about 0.3 s later. It never breaks at Strong (480 of 480, nothing broken). But it falls at only 444 of 480 moments at Severe. It depends on fix 1. Not pictured.

## 3. The quake-only sequence
All from one run: car approaching, Severe. Each has a laptop and an iPad (1024 × 768) version; change `-laptop` to `-ipad`.

**First break** (3.6 s), outlined and labelled:

![First break](destroy-02-first-break-laptop.jpg)

**Road cut and falling** (half a second later):

![Road cut](destroy-03-road-cut-laptop.jpg)

**Replay** (the trial's own slow-motion replay):

![Replay](destroy-04-replay-laptop.jpg)

**Summary**, with the true tally: **17 of 24 pieces broke. No supports came loose.**

![Summary](destroy-05-summary-laptop.jpg)

**Reduce Motion, three stills:**

![Stills](destroy-06-reduce-motion-stills-laptop.jpg)

The tally depends on the moment: 14 to 19 pieces in the five runs. Count it from the run, once things have stopped falling.

**About the pictures.** The bridge, car, breaks and collapse are the trial's. The bars, cards, outline and yellow label are drawn on top. The screen jolt is off in all but the replay, so the outline lines up. The drawing script is [src/destroy.cjs](src/destroy.cjs).

## 4. When your bridge survives
Each ready-made bridge was pressed at 150 moments for each strength.

| Bridge | Strong | Severe | Extreme | Damaged but standing |
|---|---|---|---|---|
| First crossing | held 150 | held 150 | held 150 | never |
| Wider gap | held 150 | held 147 | **held only 41** | never |
| Marsh, at Extreme only | | | 1 of 150 | that one run |

- **Correction to the trial report.** It said Wider gap held at Extreme. In Destroy it, with looping traffic, it usually falls there. Don't promise that it holds.

**Held at Severe** (First crossing: nothing broke, hardest piece 43%):

![Held at Severe](destroy-07-held-severe-laptop.jpg)

**Held at Extreme** (First crossing: nothing broke, hardest piece 47%):

![Held at Extreme](destroy-08-held-extreme-laptop.jpg)

**Damaged but standing** (Marsh, Extreme: 1 support loose, 1 of 33 pieces broke, road open):

![Damaged](destroy-09-damaged-standing-laptop.jpg)

The state is real but rare. Marsh's ready-made bridge is a level answer, so don't use it as an in-game example. The words should cover any mix of loose supports and broken pieces.

## 5. What the real build must check again
1. The starter, with the real earthquake: all press moments at Severe and Strong, traffic on and off. Put this in an automated test. A small change in the shake or the physics can undo it.
2. The shake itself (seed, length, build-up). "Shake again" uses a different shake in the trial and was not tested here.
3. The car's start position, if fix 1 is chosen.
4. The survivor examples, above all Wider gap.
5. Frame rate during a collapse on a real iPad. Not checked. Neither were Safari or a screen reader.

## Physics oddities
- **A stronger shake can be kinder.** Some moments stand at Severe or fall at Strong. Small changes of strength move these moments around. Don't promise "Extreme always does more than Severe" for every bridge.
- **The quake alone does little.** With no car, the starter is unharmed at Extreme.
- The car passes through the pieces above the road. Nothing collides in the side view.
- After the road is cut, nearly everything falls, leaving a near-empty gap behind the summary card.
- The trial's Destroy it replay has no break label. The real one needs it.

## Decisions for you
1. **Starter:** the pictured one (falls 479 of 480), or the alternative with a clearer chain (444 of 480)? I recommend the pictured one.
2. **Car waits for your first press** on the starter? I recommend yes. It makes the first demonstration certain and repeatable.
3. **Traffic off:** show the line "A quake does much less to an empty road"? I recommend yes.
