# Sandbox menu: options

For S2. Answers S1 play-test items 1 and 7 (the look). Nothing here is decided.

## Today
- The opening has Play or Continue, Sandbox and Remixes ([picture](sandbox-menu/01-opening-ipad.jpg), iPad landscape).
- **Sandbox** opens free build in one tap. Your free-build bridge is kept with your campaign progress.
- **Remixes** opens a white box over the opening ([picture](sandbox-menu/02-remix-list-ipad.jpg)). Your saves come first, then "Make a remix".

What works: the opening is clear, the targets are big, and saves are one tap from "Open".

What hurts:
- **Major:** "Make a remix" sits under the list. With many saves you must scroll a long way to reach it. Level buttons are already near the bottom edge with three saves.
- **Major:** rows don't say which level they are (fix agreed).
- **Minor:** two names for one idea. "Sandbox" and "Remixes" are both places with unlimited money.

## The options
In all three, free build is unchanged. Its saved bridge stays where it is. Nothing is moved or converted. Remix saves don't change either.

### A. Sandbox opens a small menu
- You tap **Sandbox**. A box shows **Free build**, **Remix a level** and **My remixes (3)**.
- Each of the last two opens its own page in the same box. Back steps out one level.
- Taps to free build: **2**.
- iPad and laptop: a centred box, about 420 px wide, with no scrolling on the first page.
- Good: the smallest change that does what you asked. Poor: your saves are 2 to 3 taps away, and the box stays plain.
- Size: about 1 to 2 KB more (estimate).

### B. Sandbox opens its own screen (recommended)
```
[< Back]                 Sandbox
[ Free build            ]   [ Remix a level          ]
[ Empty site, no budget ]   [ A level you've cleared ]
Your remixes (newest first)
[picture] Twin          Level 4 · Soft ground   [Open] [...]
[picture] Wobbly one    Level 1 · First crossing [Open] [...]
```
- You tap **Sandbox** and get a full screen with two large cards. Your remixes are underneath.
- **Remix a level** shows the cleared levels as picture cards, then today's start and name form.
- "..." holds Rename and Delete. It can stay as two buttons if you'd rather.
- Taps to free build: **2**. Taps to a remix: 2 (today also 2).
- iPad landscape (1024 × 768): both cards and about three rows show without scrolling. The list scrolls.
- Laptop: the same, centred, at most about 900 px wide.
- Good: room for level pictures and for later menu items. Making a remix never moves down the page.
- Poor: the most work. A new screen with its own Back and browser-history handling.
- Size: about 3 to 5 KB more (estimate, not built).

### C. Keep one tap, switch once inside
- **Sandbox** still opens free build. A **Remixes** button inside the sandbox opens today's box. The opening loses its Remixes button.
- Taps to free build: **1**. Taps to your remixes: 2.
- Good: the fewest test changes.
- Poor: no menu, which is what you described. Remixes are hidden. The Build toolbar is already full on iPad.

## Recommendation
**B.** It matches "a menu of things". It gives the plain list somewhere to improve. It costs one extra tap to free build.

If you want it smaller now, build A with the same three names. It can grow into B later.

I wouldn't skip the menu for players with no remixes. A button that behaves differently from one day to the next is surprising.

With A or B:
- Back from a free build or remix (**Menu**) could go to the Sandbox menu or to the opening. I'd keep the opening, as today.
- A player with no stars sees "Free build", and "Remix a level" with "Earn a star first. Help counts too." Don't hide it or grey it out without words.

## Accessibility (A and B)
- Real buttons in reading order, with Free build first and focused.
- A heading "Sandbox". A screen reader hears it on opening.
- Escape and browser Back step out one level. Focus returns to the button you came from.
- Targets at least 44 × 44 px. Each remix row is a named group: name, level, ID.
- Level pictures are hidden from screen readers. The words carry the meaning.

## What would need revising (with your agreement)

| Item | A | B | C |
|---|---|---|---|
| AC-M20-02 (opening buttons: Remixes goes; Sandbox opens a menu) | yes | yes | yes (Remixes goes only) |
| AC-S1-14 ("Sandbox still opens the original sandbox directly") | yes | yes | yes |
| AC-S1-22 and 23 (fit; "find Remixes") | yes | yes, more | yes |
| `tests/acceptance/m20/opening-buttons.spec.ts` | yes | yes | yes |
| `tests/acceptance/s01/ui.ts`, `ui-create.spec.ts` and other S1 UI specs | small | larger | small |
| Every test that taps `menu-sandbox` to reach free build | yes | yes | no |

The last row is the big cost. 43 test files mention `menu-sandbox` (29 under `tests/acceptance/`). Each tap needs a second tap, for example on `sandbox-free`. Plan it as one mechanical revision. Check M20's opening-fit and picture tests too.

The opening is shared with the main lane, so agree the timing there.

## Making the remix list less plain
All use the current style: white panels, 2 px ink border, the ink lip, grape for the main action. No new images and no physics colours.

1. **A level picture on each row.** Reuse the level-select drawing (`level-pictures.ts`). Best value. Two remixes of one level need a copy of the picture, as it makes one canvas per level.
2. **Each save as a card** with the ink border and lip, in place of thin grey rules. Name in bold, then "Level 4 · Soft ground" and "Changed today" in muted text.
3. **A clear header:** "Your remixes" with a short line about unlimited money, and a count. Keep Back top left, smaller.
4. **Quieter actions:** one grape **Open** (or make the whole card open). Rename and Delete sit apart, so Delete is harder to hit by mistake.
5. **A friendly empty state:** a small drawn truck on a plank bridge, "No remixes yet", and a **Remix a level** button.

I'd do 1, 2 and 4 first. Sizes and frame times aren't measured.

## Questions for you
1. Which option: A, B (recommended) or C?
2. Is 2 taps to free build acceptable?
3. Should **Menu** inside a sandbox go to the opening (recommended) or back to the Sandbox menu?
4. Which of the five list ideas do you want? (Recommended: 1, 2, 4.)
