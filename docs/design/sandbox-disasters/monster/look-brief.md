# The monster's look: a brief for new design ideas

*26 December 2026. Everything you need to propose other looks for the bridge game's monster. This is about how it **looks**, not how it works: its timing, strength and physics are settled and stay as they are.*

## 1. The game in two lines
- **The game:** a 2D bridge-building game for the browser, played on laptops and iPads (landscape). You build a bridge across a gap, then a car or truck drives over it. Pieces go green, amber, then red as they're stretched or squashed, and snap if overloaded.
- **The sandbox's "Destroy it" mode:** you pick a disaster, set its strength (Strong, Severe or Extreme), and watch your bridge survive or fall. There's no score: it's for fun and for seeing where a bridge is weak. Earthquake is first, the monster second, and rock fall, tornado and others follow later.

## 2. Who it's for, and the tone
- Players include **children**. The monster must be **friendly, funny and a bit silly, never frightening**: no claws, fangs, blood, angry eyes or horror.
- It's a playful bully: it thumps your bridge because it's curious or mischievous, not cruel.
- **It must be wholly original.** It mustn't look like, or nod to, any existing character from films, games, books, toys or adverts. Proposals that resemble a known character will be turned down.

## 3. What the monster does on screen (fixed)
- **Rises** out of the gap **behind** the bridge, over about 1.5 s.
- **Thumps the road three times** at one spot, at 1.6, 2.6 and 3.6 s. Only **one paw or limb** comes over the top of the road to do it.
- **Leaves** (sinks back down) and is gone by 5.5 s.
- **The spot is random by default.** You can also aim it by tapping the road, or with a slider. Before you call it, a small target ring marks the spot.
- **Replays:** each moment is redrawn from three things: the time since it was called, the strength, and the spot. So the look must come from those alone, with no randomness at draw time.
- **Reduce Motion:** when that setting is on, the monster appears already risen and only the paw moves. A new design needs a version that works that way.
- **Other screens it appears on:**
  - the end card (fell, cut, damaged or held);
  - the held ending, including **paper confetti** when a bridge survives Extreme;
  - a small **icon** in the new disaster chooser, beside the earthquake and, later, rock fall, tornado and others (about 40 px, with a name under it).

## 4. The current design (the starting point)
- **Pictures** (laptop; change `-laptop` to `-ipad` for the iPad):
  - [choosing it](01-choose-laptop.jpg) and [aiming](02-aim-laptop.jpg);
  - [the attack](03-attack-laptop.jpg) and [replay](04-replay-laptop.jpg);
  - [end card](05-end-card-laptop.jpg) and [held](06-held-laptop.jpg);
  - [held at Extreme, with confetti](07-held-extreme-laptop.jpg).
- **What it is:** a lavender, pear-shaped creature, with:
  - two big eyes on short stalks, which look towards the spot;
  - a three-hair tuft;
  - a wide grin with two square, blunt teeth;
  - one mitten-shaped paw;
  - a pale belly (cut in the trim).
- **Colours:** fur `#a893dc`, pale belly and paw pads `#ece4fb`, outline ink `#1e1b2e`, eye whites `#ffffff`.
- **Style:** flat fills with dark, rounded outlines, like the rest of the game's art.
- **Size in the scene:** its body stands about 4 m above the road and its paw is about 1 m wide. The gaps are 8 to 12 m and more.
- **Code:** drawn entirely in code ([monster-draw-full.ts](src/monster-draw-full.ts) is the untrimmed version).

### Why it was chosen
1. **Lavender is far from every colour that means something in the game:** the stress colours (green, amber, red), the force colours (blues and reds), the highlight yellows and the vehicles' pink, violet and teal. So it never looks like a warning.
2. **It stands behind the bridge.** It never hides a piece, the car, or the outline that marks the first break, so you can always see what happened.
3. **One paw over the top** keeps the road visible right up to the thump.
4. **Eyes that look at the spot** tell you where it will hit before it does.
5. **Round, soft shapes and a goofy grin** keep it friendly for children.
6. **Cheap to draw:** a few simple shapes, so it fits the size budget (§5).

### What was cut to save space
The belly, impact marks, shaped teeth, longer eye stalks, a paw print above the target, and the "8 m from the left" words. A new design can bring back any of these if it fits the budget.

## 5. Hard limits for any new design
1. **No image files.** The game is one self-contained HTML file, so everything is drawn in code with simple shapes: circles, ellipses, curves and lines. Think "a few dozen shapes", not a detailed illustration.
2. **The size budget is tight:**
   - today's whole monster (drawing, behaviour and controls) is 4,629 bytes of a 5,000-byte share;
   - so a new look should cost about the same as today's drawing, roughly 2,000 to 3,000 bytes of code;
   - more shapes, colours or animation parts cost more.
3. **Keep away from the reserved colours.** Its main colours must sit clearly apart from these, with a colour difference (ΔE2000) of 18 or more:

   | What they mean | Colours |
   |---|---|
   | Stress | `#43a047` green, `#fbc02d` amber, `#e53935` red |
   | Tension | `#bdd7ee` → `#084594` → `#031946` (blues) |
   | Squashing | `#fcbba1` → `#a50f15` → `#500005` (reds) |
   | Other physics colours | `#9e9e9e` slack grey, `#8d6e63` broken brown |
   | Highlight and selection | `#ffd54f`, `#ffb300` |
   | Building feedback | `#10b981`, `#3b82f6`, `#d32f2f`, `#2e7d32` |
   | Vehicles | car `#ec4899`, truck `#8b5cf6`, heavy truck `#0e9f9a` |

   Small details (eyes, mouth) may use white and the outline ink.
4. **It must read against every scene:** blue skies, dusk and sunset skies, grey and red canyon rock, green hills and water. A dark outline carries most of this.
5. **Stay behind the bridge.** Only one limb may come over the road, and nothing may cover the target ring, the car or the first-break outline.
6. **One shape for all three strengths.** Changing its look or expression with strength is an idea you may suggest, but it costs bytes.
7. **It must work small and large:** on an iPad (1024 × 768) the whole scene is small, so the silhouette must read at a glance, and the chooser icon at about 40 px.

## 6. What to send back
For each idea (3 to 5 ideas is ideal):
1. **A picture or sketch** of it in the scene, behind a bridge, with one limb on the road.
2. **Its colours** as hex codes, with a line on why they keep clear of §5.3.
3. **How it rises, thumps and leaves,** and its Reduce Motion pose.
4. **Its chooser icon** at small size.
5. **A rough count of the shapes,** and what you'd cut first if it's over budget.
6. **Why it fits:** friendly tone, originality and readability.
7. Optionally, **a name and a one-line personality.**

Ideas welcome beyond a "creature": a giant toddler-like blob, a curious sea serpent, a living cloud, a clumsy robot, and so on, as long as they meet §2 and §5.

## 7. Already decided (not open here)
- **What it does:** three thumps, a random spot with optional aiming, Strong, Severe and Extreme.
- **Where it appears:** in Destroy it, chosen from the disaster chooser.
- **Its share:** 5,000 bytes.
- **Its strength:** fine-tuned in a later phase. Today's figures are 6, 20 and 30 kN, with Extreme to rise.
