# M17a: The engineer's badge and the gap to the engineer's cost, Acceptance Criteria

**Status:** **draft, 2026-12-24. Questions 1, 3 to 6 and 8 to 10 are answered; 2 and 7 are open, and so is which hard hat (9)** ("Answers so far", below). There are no tests or code. The criteria are written as if 2 and 7 go as recommended. No tests until all three are answered.

**Goal:** after three stars there's one more thing to aim for: a bridge as cheap as the engineer's.

**Scope** (the user, 2026-12-24; `docs/ideas/2026-12-m17-slim.md`): the ten main levels and the real-world bridges. **Out:** the bonus challenges and "your best bridge already in place" (M17b), weather, physics, stars, budgets, unlocking and the save format.

**Already agreed (2026-12-18):** the gap shows only with three stars and a cost above the engineer's. The engineer's cost is one fixed figure per level, shipped in the game. It doesn't follow later calibration.

**IDs:** AC-M17-34 onwards, plus 08 (the manual play-test, reused as `M17-parked.md` allows). 01, 02 and 09 to 15 are left for M17b. The withdrawn ones aren't used.

---

## What we found (2026-12-24, `main` at 263f280)

### 1. The costs
"Stored" is `calibration.bestCost`. All 13 stored designs still win and pass the safety margin (`npm run probe -- <level> --margin`: "Margin: passes, robust"; for the three world levels, with `--design` set to the stored design). The two searches are short (300 steps, under a minute each). They show that a cheaper bridge exists, never that none does.

- **Safe:** also survives a load 10% heavier and slightly moved joints, as the engineer's own bridge must.
- **Any pass:** just crosses once, which is all the game asks of a player.

| Level | Stored | ★★★ at | Room for the gap | Cheapest safe bridge found | Cheapest pass found |
|---|---|---|---|---|---|
| 1 First crossing | $1,821 | $1,910 | $89 | **$1,666 (−8.5%)** | $1,666 (−8.5%) |
| 2 Wider gap | $2,782 | $2,920 | $138 | none cheaper | none cheaper |
| 3 Stronger stuff | $3,790 | $3,970 | $180 | none cheaper | none cheaper |
| 4 Soft ground | $2,245 | $2,350 | $105 | none cheaper | $2,033 (−9.4%) |
| 5 River crossing | $6,212 | $6,520 | $308 | none cheaper | none cheaper |
| 6 Cable stays | $6,092 | $6,390 | $298 | **$5,063 (−16.9%)**, all wood | $5,019 (−17.6%) |
| 7 Marsh | $5,739 | $6,020 | $281 | **$5,082 (−11.4%)** | $5,082 (−11.4%) |
| 8 Heavy river | $8,503 | $8,920 | $417 | none cheaper | $8,413 (−1.1%) |
| 9 The canyon | $11,800 | $12,390 | $590 | $11,755 (−0.4%) | $11,390 (−3.5%) |
| 10 Last crossing | $11,934 | $12,530 | $596 | $11,914 (−0.2%) | $11,256 (−5.7%) |
| Stone arch | $2,759 | $2,890 | $131 | $2,752 (−0.3%) | $2,752 (−0.3%) |
| Stone viaduct | $9,177 | $9,630 | $453 | none cheaper | $9,168 (−0.1%) |
| Railway truss | $23,860 | $25,050 | $1,190 | $23,673 (−0.8%; cut off by the time limit) | $23,556 (−1.3%) |

Each cheaper pass found for a level was run again with the unmodified probe, except the grid versions on 9 and 10, which were run through the same margin check from a script.

### 2. What that means
- **The badge can be earned on every level** with the game's own grid and tools. On 11 levels the stored design is on the 0.25 m grid. On 9 and 10 a few joints aren't, but a passing bridge on that grid costs less than the stored figure.
- **It's harder on some levels than others.** Wider gap, Stronger stuff and River crossing may need an exact match. Soft ground, Cable stays and Marsh leave 9 to 18%.
- **Three stored figures are too high** even for a safe bridge: First crossing, Cable stays and Marsh. First crossing's $1,666 bridge is the plain one with joined tops, 1 m high (already in `M19-usability.md`), so many players would get that badge on their first try. Cable stays' is the all-wood truss that you chose to leave as an easter egg (2026-12-01).
- **The gap is always small:** ★★★ is set 5% above the stored cost. So nearly every three-star pass shows either the gap or the badge, but the gap is only ever $89 to $1,190.
- **The shown solution is the engineer's bridge** on the ten main levels. Using it counts as help. Copying it by hand on a later visit doesn't, today, for stars either.

### 3. What's saved
- **The best cost is enough.** `best` holds the cost of your best pass without help, so the badge can be worked out from it, with no new saved data. A pass with help, or with the shown solution, never becomes your best.
- **Saves from before M17a** get their badges at once.
- **The catch:** because it's worked out, a badge disappears if we ever lower that level's figure. See question 6.

### 4. Room on screen
- **Win panel:** an extra line hides up to 30 px of text on the iPad, in the fullest case. If it takes the place of "★★ at $7,660 or less", everything fits (AC-M17-37). With three stars that line has nothing left to tell you.
- **Level cards:** a 40 px badge fits at the right-hand end, at least 15 px clear of the longest name in the picture.
- **Bridge book:** there's room, but it covers only the world levels, so a badge there would repeat the card.

### 5. Size
The mock-up adds **2,398 bytes** with a hexagonal badge (418,639 to 421,037), and **2,279 bytes** with the hard hat you chose (420,918). The limit is 470,000.

---

## Conventions
- **`engineerCost`** is a new field in each level's JSON: a whole number of dollars. It's outside `calibration`, so it's in the shipped game.
- **`src/scoring/engineer.ts`** (no DOM) has `hasBadge(engineerCost, bestCost)` and `engineerText(...)`, which returns the line or `''`.
- **New test IDs:** `result-engineer` (the line in the win panel) and `level-badge` (on a card).
- **"Your best"** is the saved best cost, without help. Costs are compared in whole dollars, as the player sees them.

## Criteria

- **AC-M17-34** `[Logic]`. **Every level has an engineer's cost.**
  - All ten main levels and every real-world bridge have `engineerCost`. It's a whole number above 0 and at most the level's ★★★ target. The level check (`validate-levels`) fails a shipped level without one, or with one that breaks this.
  - The figures are the "Stored" column above, except First crossing **$1,666** and Marsh **$5,082** *(answer 1)*.
  - For each figure, a bridge kept with the level or its tests costs that or less, and passes with the safety margin.
  - Calibrating a level again (`optimize-level --write`) doesn't change it. A test holds the list of figures, so none changes by accident.
  - **A level added later** gets its figure once, when it's added: the cheapest safe bridge known then, from the level's calibration run, a second search from the other starting layout (`--start template`), and any cheaper safe bridge found by hand. The level check stops it shipping without one.
  - **If a level has no figure** (a custom level, say), you see the win panel and card as they are today: both star targets, no gap and no badge.

- **AC-M17-35** `[Logic]`. **Who has the badge.**
  - You have a level's badge when your best on it is at or below its engineer's cost.
  - It's worked out from the saved best. Nothing new is saved, and the save's version stays 1. A save from before M17a shows its badges at once.
  - A pass with help never earns it, whatever it costs, and never takes it away. Nor does a later, dearer pass.
  - Badges don't change stars, the star count, unlocking, or what Continue opens.

- **AC-M17-36** `[Logic]` + `[Browser]`. **The line in the win panel.** Shown on River crossing (engineer's cost $6,212, ★★★ at $6,520):

  | The pass | Your best after it | The line |
  |---|---|---|
  | $6,392, on your own | $6,392 | $180 above the engineer's cost |
  | $6,500, on your own | $6,392 | $180 above the engineer's cost |
  | $6,212 or less, on your own, for the first time | the same | **Engineer's badge earned!** |
  | any three-star pass on your own, when you already had the badge | $6,212 or less | Engineer's badge |
  | one or two stars, on your own, even if your best has three stars or the badge, or is from before M17a | any | (no line) |
  | with help | any | (no line) |
  - The gap is always from **your best**, not from this pass.
  - The line comes straight after the line about your best. The two badge lines are grape and bold. The gap is plain text. The words have no amber or green.
  - With either badge line, the badge's picture shows beside them, a gold hard hat with a truss on it (`docs/design/mockups/m17a-badge.svg`), 52 px across, to the right of "Passed!" and the cost. It never covers a word or a button.
  - No line after a loss, over budget, in the sandbox, on a custom level, or in the compact form.
  - It's the same after a trip to the replay and back.

- **AC-M17-37** `[Browser]` (revises AC-M20-34). **It fits, and still clears the piers.**
  - When the line shows, it takes the place of "★★ at … or less". "★★★ at … or less" stays. Without the line, both targets show, as today.
  - The panel never scrolls, stays within its height limits (AC-M20-34), and covers no part of a pier you've bought, at 1366 × 768, 1280 × 720 and 1024 × 768.
  - Each line stays on one line in the wide test font, with the longest gap ("$1,190 above the engineer's cost").
  - *Measured in the mock-up:*

    | State | Laptop 1366 × 768 | iPad |
    |---|---|---|
    | Three stars, today | 126 px | 126 px |
    | The gap | 126 px | 126 px |
    | The badge | 126 px | 126 px |
    | The badge, a pass that opens the collection, 4 hints used | 162 px | 162 px (at most 168) |
    | The badge, a world level, 4 hints used | 159 px | 159 px |
  - *Also measured:* the badge clears the words for all 13 level titles and M18c's three, with costs up to $25,050, at the three sizes.

- **AC-M17-38** `[Browser]` (revises AC-M20-09, AC-M20-11). **The badge on the level cards.**
  - A card whose badge you have shows it at the right-hand end, beside the name and stars, 40 px across. Other cards show nothing in its place. The gap isn't on the cards.
  - Nothing else on the card moves, and nothing overlaps or is cut off.
  - A screen reader hears it after the stars: "First bridges, level 5, River crossing. 3 of 3 stars. Engineer's badge."
  - It works the same for a collection of nine world levels: three today, and six more planned in M18c and M18d. The names that take two lines ("Covered wooden truss") still fit with a badge (AC-M20-12). *Not measured yet with a badge.*
  - It's there as soon as you go from the win panel to the level selection, and after a reload.

- **AC-M17-39** `[Build]` (AC-M14-27). **Size.** The single file is at most **3,500 bytes** larger than `main` before this slice, and within the overall limit of 470,000.

- **AC-M17-08** `[Manual]`. **You sign off M17a,** on a laptop and a real iPad: earn a gap, then a badge; pass again with a dearer bridge; pass with the shown solution; look at the cards; open an older save.

---

## Earlier criteria and tests that would change
Nothing has been touched. These wait for your yes.

| Criterion | Now | After |
|---|---|---|
| AC-M20-34 | Both star targets always show | With the engineer's line, only ★★★ |
| AC-M20-09, AC-M20-11 | Stars on a card, and their spoken words | The same, then the badge |
| AC-M6-13 | What the win panel holds | One more line |

| Test | Why |
|---|---|
| `tests/acceptance/m20/win-panel.spec.ts` (AC-M20-34) | Expects two star targets in every state |
| `tests/acceptance/m06/result.spec.ts` | Expects the ★★ figure after a pass with First crossing's own bridge, which has three stars |

**The M18c levels** (Covered wooden truss, Tied arch, Steel arch) come straight after M17a (the user's new build order, 2026-12-24, passed on by the coordinator chat). Each needs an `engineerCost`, set as AC-M17-34 says. So do M18d's three.

## What M17b should know
- **The win panel is nearly full.** In its fullest case the iPad has about 6 px left on the left side. A line about a challenge needs another place, such as under the buttons on the right.
- The cards have room for one more small mark after the stars.
- A challenge needs its own saved data. The badge doesn't, so M17a leaves the save free for M17b to design.

## Mock-ups (`docs/design/mockups/`)
Made from the real game in a throwaway copy. Where a picture and a criterion differ, the criterion wins.

| File | Shows |
|---|---|
| `m17a-win-panel-laptop.jpg`, `-ipad.jpg` | Today, the gap, the badge |
| `m17a-badge-pictures.jpg` | Question 9: four badges, large and at two sizes on a card |
| `m17a-badge-in-game.jpg` | The hard hat in the win panel and on the level cards |
| `m17a-badge.svg` | The hard hat's drawing |
| `m17a-hat-options.jpg` | Question 9: four hard hats, large and at the two real sizes |
| `m17a-star-lines.jpg` | Question 7: the fullest panel on the iPad, with both star lines and with one |
| `m17a-level-cards-laptop.jpg`, `-ipad.jpg` | Badges on levels 1, 3 and 5 and the Stone arch (made-up progress) |

---

## Answers so far (the user, 2026-12-24)
- **1. Engineer's costs:** First crossing $1,666 and Marsh $5,082. The rest as stored, Cable stays included.
- **3. The words:** "$180 above the engineer's cost" and "Engineer's badge earned!". On later passes, "Engineer's badge": shortened from "You have the engineer's badge" so that it fits beside the bigger badge, and shown to the user before they agreed.
- **4. The gap is a figure,** not a hint.
- **5. A pass with help doesn't earn the badge.** You can still earn it later on your own.
- **6. Badges are worked out from today's figure,** and we only ever raise a figure, never lower it, unless the user agrees.
- **8. The badge shows on the level cards only** (and in the win panel), without the gap.
- **9. The badge is the hard hat** (3 in `m17a-badge-pictures.jpg`), chosen from four designs. It uses the stars' gold. *The same day, the user asked for versions that look more like a hard hat and more like a badge:* four are in `m17a-hat-options.jpg`, and the choice is open (question 9 below). The other mock-ups show the first version.
- **10. The criteria and the changes to earlier ones are right,** in one slice. The change to AC-M20-34 waits for question 7.

## Questions still open
- **2. Is it fine that the engineer's bridges are a bit stronger than yours have to be?** Theirs would still stand with a load 10% heavier. Yours only has to get the real vehicle across, so you can save money the engineer doesn't, and beat them. On Wider gap, Stronger stuff and River crossing we found nothing cheaper, so the badge may be hard there. **Recommended:** yes, and raise those three costs later if players can't reach them. *Or:* base each cost on the cheapest bridge that just crosses, which makes every badge very hard.
- **7. With three stars, can the "★★ at $7,660 or less" line go?** (`m17a-star-lines.jpg`) You have the three stars already, and its place is needed for the engineer's line. With one or two stars, both lines still show. **Recommended:** yes. *Or:* keep both, and the last line of the fullest panel is cut off on the iPad until you scroll.
- **9. Which hard hat?** (`m17a-hat-options.jpg`) A medal, B rosette, C hexagon with a bridge, D shield. All have a plainer hat with moulded ridges. **Recommended:** B: the ribbon says "award", and the hat stands out best on the pale middle.
