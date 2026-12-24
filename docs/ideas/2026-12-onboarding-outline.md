# Learn as you play: milestone outline

**Status: approved by the user, 2026-12-24** (in the coordinator chat, passed on by it): "I'm good w/ these 6. one change - I want to do a bigger coding session here since I want to step away. So I'm wondering if we can build a couple of slices of this together right after M17a is done and I can test it later". **So slices 1 and 2 are built together after M17a, and play-tested later.** ("A couple" read as slices 1 and 2: the coordinator's reading.) Not criteria, and nothing is built. The name is a working title, and it's **M23** (from the coordinator).
**Where it comes from:** `docs/ideas/2026-12-player-feedback.md`. Pictures: `docs/design/onboarding/index.html`, version 2.
**How it's used:** you approve this outline once. Then each slice gets its detailed criteria just before it's built, and has to fit what's here.

## Goal
A new player gets through levels 1 to 5 on an iPad and laptop with nobody helping, enjoys finding out what they can do, and wants to carry on.

The iPad is the harder case: less room, and no mouse hover to explain the buttons. If it works there, the laptop should too, and both are checked.

## What it solves
| Theme | Today | After |
|---|---|---|
| **Finding the tools** | Nobody saw Mirror, Undo, Redo or Hint until told | Shown once when they help, and always in Help |
| **Understanding materials and mechanics** | Steel, lower supports, piers and cable get a line in a side note | Each is introduced with a picture, on the bridge, when it first appears |
| **Using the built-in aids** | Explain, Force Analysis and Replay are separate, and explain before they help | One way in after a fall, starting with what to try |
| **Achievement** (runs through all three) | Stars say how well you built | Unlocks also say how far you've come |

## Rules every slice follows
1. **One thing at a time.** Never two cards at once, and never during a test. If stars, a badge and an unlock arrive together, one leads.
2. **Once each, and easy to skip.** One tap closes a card. You can keep building while it shows. You can always find it again in Help or by tapping the thing itself.
3. **Say what it is, not where to put it.** The puzzle stays with the player. The exception is "Try this" after a second fall.
4. **Asking is free.** Cards, the demo and Help never count as hints, and never mark a pass as assisted.
5. **"Unlocked" is always true.** It's for materials you couldn't use before. Something you could always do, such as building below the road, is a discovery.
6. **Nothing for old hands.** No card on a level you've passed, and no parade of cards for saves from before this milestone.
7. **Nothing hides what it's about.** Cards sit at the top centre, clear of the bridge, bought piers and the toolbar, on iPad and laptop.
8. **Advice is tested.** Every tip about fixing or building is probed before it's written down.
9. **Anything new comes with its introduction:** a name, a picture, what it does, how to use it, and when it first shows. These are data, not new code. A test fails if a level uses something that has none. What exists today without one goes on a list that may only get shorter.
10. **Plain words, laptop and iPad, Reduce Motion respected.**

## The slices
### 1. Unlocks and introductions
- Cards for **level 4 (first, the most serious)**, then 3, 5, 6 and 8. Levels 7, 9 and 10 get none.
- "Unlocked" for steel (after level 2) and cable (after level 5), at the top centre when you pass.
- The first time you build below the road, the game notices.
- Piers: "Buy pier" on the tag, and a message that always says what to do next. Tapping works as today.
- Tap a support or a pier to see its card again.
- Shorter side notes on those levels. Level 10's note mentions its two trucks (to agree).
- Rule 9 and its test.
- **Proposed: a card for stone,** which you named as an example. Stone arch uses it today and never says how it behaves.

**Then new players try it,** before slice 4 is designed in detail.

### 2. Finding the tools
- Level 2 opens with a short demo of Mirror, Undo and Redo that the game acts out itself, with Skip. Then one card: same steps as before.
- **Help:** what you've unlocked, what the buttons do, and the demo again.
- An offer of Hint, once, when a player seems stuck. When exactly is to be decided.

### 3. A more approachable toolbar
- Starts with its own design round, with you. The question: how do we make it more approachable?
- Ideas so far: Steel and Cable appear only once unlocked; where Help goes; what a beginner needs to see.

### 4. "Help me fix it", and Force Analysis
- After a fall: Try this, Where, Why, Rewatch, along the bottom with the bridge in view. Vague after the first fall, exact after the second (to agree). Replay keeps its own button.
- A simpler Force Analysis, with the rest behind "More". Starts with a detailed look together at what "More" holds.
- The most approved rules and tests change here, so it comes last.

## Order
| Step | Build | Meanwhile |
|---|---|---|
| Now | M17a | Slice 1's criteria, then its tests |
| Next | **Slices 1 and 2 together,** slice 1 first. The user and new players try them afterwards | The toolbar design round |
| Then | M18c, its bridges arriving with introductions | Slice 3's criteria |
| Then | **Slice 3** | Slice 4: Force Analysis in detail |
| Last | **Slice 4** | |

*Changed with the approval:* the toolbar round now comes after slice 2, so it may move Help. The checkpoint, M17b and what follows are for the coordinator's build order.

## Size
The game is 420,087 bytes today (`main` at 77e7819); the limit is 470,000. **Guesses, not measurements,** from recent slices (M20b added 2,345 bytes, M20a 4,905, M20c2 5,982):

| Slice | 1 | 2 | 3 | 4 | All |
|---|---|---|---|---|---|
| KB | 5 to 8 | 4 to 7 | 1 to 3 | 4 to 8 | **14 to 26** |

With M17a (up to 3.5), S2 (up to 3) and M18c (up to 15.6) as well, that leaves about 2 to 14 KB. **It fits, but then neither M18d (about 18) nor earthquakes (15 to 17) does** under today's limit, or only just. That was already a question for later; this makes it sooner. Slice 1 is measured early.

## Not in this milestone
- Changing how Mirror works (backlog).
- Badges or achievements beyond unlocks. The engineer's badge is M17a.
- A separate practice level, ready-made roads, sound, a video file.
- The sandbox and its S2 screen.
- Cards for the train and the other world bridges: they start on rule 9's list. M18c brings its own.

## How we'll know it worked
Two or three people who've never played, with nobody helping, at least one on an iPad and one on a laptop:
- Do they finish level 5? Where do they stop?
- Do they use Mirror, Undo and Hint without being told?
- Do they build below the road on level 4 by themselves?
- Do they read the cards, or close them?
- Do they want to go on?

After slice 1 we can judge only the cards, unlocks and level 4. The rest needs slices 2 to 4.

## Decisions (all six agreed as recommended, 2026-12-24, with the change to the order above)
1. **Is the scope right:** what's in, and what's not? Recommended: yes.
2. **Are the ten shared rules right?** Recommended: yes.
3. **Is the order right:** slice 1, M18c, then 2, 3 and 4? Recommended: yes.
4. **A card for stone in slice 1?** Recommended: yes. It tests rule 9 on something outside levels 1 to 10.
5. **"Try this": vague after the first fall, exact after the second?** Recommended: yes; the details wait for slice 4.
6. **The size:** go ahead, knowing that M18d or earthquakes will need a higher limit? Recommended: yes, and decide the limit when slice 1 has been measured.
