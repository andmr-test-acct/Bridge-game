# Backdrop brief: Sea Link and Brooklyn Bridge

For two Discover bridges in a 2D bridge-building game. Each needs a backdrop: a drawing of the real place, in a simple cartoon style, shown behind the bridge.

## What to deliver (both bridges)
- One **SVG** file per bridge. Flat shapes with thin dark outlines (#1e1b2e). Simple enough for a developer to redraw in code.
- **Small:** under 6 KB per file. The whole game has a size limit.
- No embedded pictures, fonts, text, logos or adverts. No filters. A gradient is fine only for water and sky.
- Your own drawing. Don't trace a photo you don't have the right to use.
- A reference picture (PNG) instead is also fine; the developer then redraws it.

## The view
You look at the bridge from the side. The road is a straight horizontal line. Draw at **50 px per metre**.

| | Sea Link | Brooklyn |
|---|---|---|
| Bridge length | 28 m (1,400 px) | 32 m (1,600 px) |
| Canvas (8 m of land each side) | 2200 x 1300 px | 2400 x 1300 px |
| Road line, from the top | 700 px | 700 px |
| Water line, from the top | 880 px | 880 px |
| Bridge starts and ends at x | 400 and 1800 | 400 and 2000 |

- **Layers, back to front:** sky (optional, its own group), far skyline, landmarks, water with reflections. Name each group.
- **Keep the skyline low:** between the water line and the road (180 px tall). A few towers may rise to about 100 px above the road, in soft colors.
- **Edges:** below the road, the outer 400 px on each side are covered by the game's rocky banks. Put nothing important there.
- **Wider screens** show more at the sides and top. The skyline and water should be able to carry on.
- **Don't draw the bridge:** no road, cables, piers or supports. The game draws them.
- **Readable:** the bridge sits in front. Avoid bright red, pale grey and pale blue shapes behind it; the game uses them for pieces and forces.

## Sea Link (Mumbai)
- **Time:** warm sunset over the Arabian Sea.
- **Skyline:** tall, slim Mumbai high-rises, with lower buildings between.
- **Landmarks:** Bandra Fort on the shore at one end; a few small fishing boats. Optional: the Haji Ali mosque on its islet, small and far off.

## Brooklyn Bridge (New York)
- **Time:** clear morning, so it differs from Sydney's dusk.
- **Skyline:** today's lower Manhattan across the East River.
- **Landmarks:** One World Trade Center; the Statue of Liberty, small and far off; a tugboat or ferry.

### Extra: Brooklyn's stone towers (a separate file)
- Two towers in brown-grey stone, each with **two tall pointed arches**.
- Centers at x = 750 and x = 1650 on the canvas. About 80 px wide.
- From the water line (880) up to 275 px from the top.
- Their place may move a little when the bridge is tuned.

## Colors used by Sydney's backdrop, for matching
Outline #1e1b2e; buildings #6b5a8e and #7d6a9c; lit windows #ffd98a; water from #8a6aa0 down to #34366a.
