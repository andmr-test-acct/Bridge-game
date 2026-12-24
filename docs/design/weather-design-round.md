# Earthquake design round (2026-12-24)

**Status: decided by the user 2026-12-24.** Left for the criteria: stars for earthquakes, what Extreme counts for, and the exact words. No criteria yet: they wait for these answers and for M17's plan of how extras unlock and are saved. Evidence: `docs/ideas/2026-12-weather-research.md`.

**Play it:** the fourth trial. Build it from `docs/ideas/weather-trial/trial-4.patch` (see the README there). It's the real game with a menu strip along the bottom, and main levels 9 and 10 left out.

| Picture | Shows |
|---|---|
| `mockups/weather-1-laptop.jpg` | The warning, the shaking, the break, why it broke, Force Analysis, and a bridge that crossed but lost an anchor |
| `mockups/weather-2-ipad-and-still.jpg` | iPad size, Reduce Motion, and a card with a sideways cause |
| `mockups/weather-3-instant-replay.jpg` | Trial 3: the instant replay, and an anchor that has come loose |

## What the user said after the first trial (2026-12-24)
1. It was fun.
2. The shaking felt about right. Perhaps add an extreme level.
3. "I kinda could tell" why a bridge failed, "but someone else may not - so we need to work on that."
4. Severe was good, and they liked Strong as well.
5. **Agreed: a bridge that gets across but loses a part doesn't pass.**
6. They really like the way the truck shakes.
7. The bridge should move too, "even if it is slightly exaggerated, to make it feel real".
8. **Marsh, an observation, not to be solved now:** it makes no sense that it fails at Strong but crosses at Severe with a part lost, and Gentle should be a fail too. How does the truck get across at all? *(With point 5, Marsh's ready-made bridge now fails at Gentle, Strong and Severe. Why the truck can still cross is left open.)*

**While playing the second trial:** the slow motion that started by itself at the break felt odd ("when it shows up unexpectedly, its odd"). The user's idea, now in trial 3: let the level fail, then instantly replay the 2-second failure moment. They also agreed that a loose anchor should look loose, and that the replay label should be fixed.

**While playing the third trial:** the replay started too late ("the user likely realizes by 4 seconds that it has failed"), and should be a bit slower. The user's comparison: after a goal, football coverage cuts to the replay within 1 to 2 seconds; after a miss, the camera stays with the ball. Both are in trial 4.

## What the mock-up does
- **Warning:** a card at the bottom of the scene, with the strength as four bars, and "Every part has to hold." It stays during the shaking.
- **The bridge moves.** The real bending is tiny: at most 0.4 to 7 mm for 1 g of up-and-down push, far less than a pixel. So the mock-up works out each bridge's own bending shape and draws it much larger: about 85 times larger on a bendy bridge and 500 times on a stiff one (Severe, Medium). Bendier bridges still move more. Stronger stuff moves about 8 px each way on a laptop. It's drawing only; the physics doesn't change. The truck rides on it and still bounces.
- **The break:** the test runs on at normal speed. Once the result is settled, it cuts to an **instant replay**: 1 second after the first break, or 0.4 seconds after the vehicle is lost or across, whichever is later. (Soft ground at Severe: 4.6 s, was 6.2 s.) While the bridge still stands and the vehicle is still driving, it stays with the vehicle. The replay shows the 2 seconds round the first break at about a third of the speed (about 6 seconds in all), with a tag and a Skip button, and then the result. Every failed shaking test with a broken part gets one, except with Reduce Motion, which goes straight to the result.
- **The label** on the part says "Snapped", "Buckled", "Crushed" or "Pulled loose", in the test, both replays and behind the result. A loose soil anchor tilts out of the ground and leaves holes behind.
- **Why it broke:** two bars for the part that went first (with no shaking, and with this shaking), then the cause in plain words. The cause is tested, not guessed: the game runs the test again with only the up-and-down part, and with only the sideways part. The first fix says how far down that part's work has to come.
- **Force Analysis** *(replaced by decision 5)*: one more load case, "Worst case + shaking". It says "at risk, not certain to break", as the research requires. See it opens it.
- **Reduce Motion:** nothing moves except the vehicle driving and the marker on the trace. The card says so, and the colours still change.
- **Extreme (1.2 g):** the ready-made bridges that hold are First crossing, Wider gap and Stone arch. River crossing fails for the first time, and a repair was found for 14% more. Repairs for Stronger stuff cost 55% more, over its budget. None was found for Soft ground or Heavy river in the time given.

## Checked
Chromium: all 11 levels at Severe, and all but the Railway truss at Extreme; the pictures at laptop and iPad sizes and with Reduce Motion. No page errors. **Not checked:** a real iPad, Safari, frame times, and a screen reader.

## Known weak points
- The cause takes up to three extra runs of the test, when you press Explain. The slowest level (Railway truss) could pause for a few seconds on an iPad: not measured.
- The ordinary fixes under the first one aren't written for shaking.
- Force Analysis missed the cheapest Stone viaduct design in the research, so "at risk" can't be promised as complete.

## Size
**Measured on trial 4** (at `70a29df`, against the same build without the trial): the working feature is **13.1 KB**, leaving out the trial's own menu strip and ready-made bridges (18.5 KB). That includes a few switches used only for checks, but not the real strength picker, the final styling or saving: 2 to 4 KB more, estimated. **So plan for about 15 to 17 KB.** This replaces the earlier 12 to 14 KB.

The design-review chat's corrected sum (2026-12-24) is that about 13,300 bytes of the 470,000 are spare, not 6,000, with M18c, M18d and M17 already counted but not Heavy loads. On those figures the raise would be about 2 to 4 KB, not 8. The limit stays as it is until a slice needs it.

## Decided by the user, 2026-12-24
1. **Bridge movement:** Medium.
2. **Strengths:** Strong, Severe and Extreme. Gentle goes.
3. **Extreme:** agreed that it's for bragging rights only, but the user finds this premature, as nothing is decided yet about stars for earthquakes. Treat it as a leaning and settle it with the stars.
4. **The explanation:** keep the label with the instant replay, the two bars and the tested cause.
5. **Force Analysis makes no earthquake prediction** ("lets go with this for now. we may want to revisit this in the future"). The user's concern: if it says a bridge may be fine and it then fails, players would doubt all of Force Analysis, campaign levels included.
   - **Before a shaking test:** Force Analysis as it is now, with a clear line such as "This doesn't include the shaking."
   - **After a failure:** See it shows what the test recorded: how hard each part was working up to the first break. It must say that the recording stops there, so fixing that part may reveal another weak one.
   - **Campaign levels:** no change. The same approach is meant for later weather events.
   - Not built or tested. Trial 4 still has the old "Worst case + shaking" load case, which this replaces.
6. **Where it appears:** (a), the sandbox first, then extras on passed levels once M17 is planned.
7. **Size limit:** yes, raise it by about 8 KB. *Re-measured afterwards, so the raise may be smaller: see Size.*
8. **Marsh:** agreed, its own small task before any criteria. The user adds that "it might unlock what a partial win could be where the vehicle gets across but the bridge breaks anyway". *Done the same day: `docs/ideas/2026-12-marsh-crossing.md`.* **Partial win, decided the same day:** a third result, "Everyone got across, but the bridge is damaged" (words to be settled), with no star, for shaking tests only. Ordinary tests stay as they are. Trial 4 still shows "Not passed" here.

The instant replay, its timing and the loose anchors were approved in trial 4 ("I like this result and the other two changes").

## The questions as they were put
Recommendations first.
1. **How much should the bridge move?** Medium. (Or a little, a lot.) Judge it in the trial.
2. **Which strengths?** Strong, Severe and Extreme; drop Gentle, which almost never breaks anything.
3. **What does Extreme count for?** Bragging rights only, never needed for a star or a pass, because some levels may have no answer within budget.
4. **The explanation:** keep all three parts (the label with the instant replay, the two bars, the tested cause). If size is tight, drop the tested cause first.
5. **Force Analysis:** keep "Worst case + shaking", with "at risk, not certain to break".
6. **Where it appears:**
   - (a) **The sandbox first, then extras on passed levels once M17 is planned (recommended).** The sandbox can already start from a bridge you've passed with, needs no stars or budgets, and suits every strength. The extras then use only levels where shaking changes the answer (3, 4, 6, 7 and 8 at least).
   - (b) Extras on passed levels only: the best fit for "will my own bridge survive?", but it waits for M17, and each level needs a checked seed.
   - (c) Its own set of levels: teaches most, costs most.
7. **The size limit:** raise it by about 8 KB if you want this, or choose what gives way.
8. **Marsh:** look into how the truck crosses with an anchor gone before any criteria are written, as its own small task.
