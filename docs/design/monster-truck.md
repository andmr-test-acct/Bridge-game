# Sandbox monster truck · visual handoff

26 December 2026 · Design proposal for one additional sandbox vehicle

**Prototype Crusher’s pickup body on Rampage’s raised suspension.** The open bed and lightning bolt make the truck easy to recognize at small sizes. The gap above the tires gives it a distinctive silhouette even when a bridge member hides the door.

## Four directions

![Four side views. A is a mint pickup, B a plum SUV, C a lime racer with exposed shocks and D an indigo cab-over. Below them, Crusher joins the pink car, violet truck and teal heavy truck.](mockups/monster-truck-concepts.png)

[Open the full-size sheet](mockups/monster-truck-concepts.png) · The bottom row illustrates relative scale. It shows the original A. The recommended hybrid is described below and has no separate rendering.

| Concept | Defining features | Design tradeoff |
| --- | --- | --- |
| **A · Crusher** | Single cab, open bed, short hood and one large bolt | Clearest classic monster truck. Lift the body to reveal more of the suspension. |
| **B · Rhino** | Long armored roof, blunt nose, square arches and twin slashes | Strong, solid profile. The continuous roof makes it read as a lifted SUV. |
| **C · Rampage** | Low racing cab, tubular rear cage, crossed links and exposed springs | Most playful stance. The cage competes with bridge bracing at small sizes. |
| **D · Titan** | Forward cab, twin stacks and stepped utility bed | Conveys weight, but overlaps the heavy truck’s visual role. The indigo needs replacing. |

## How to draw the hybrid

1. Start with A’s right-facing pickup. Keep its airy bed, sloped windshield and one continuous door bolt. Leave off C’s tail fin and roll cage.
2. Borrow C’s wheel clearance, two short angled shocks and crossed links. Keep daylight between the links. Simplify the springs first if the truck looks busy at phone size.
3. Draw two equal tires in profile, each roughly 55% of overall height, with a few broad tread blocks and plain circular hubs. For a first visual mockup, try 5.5 m long by 3.65 m tall. The road truck is 5.75 × 2.6 m and the heavy truck is 7.25 × 2.6 m. These are drawing references only.
4. Use flat Canvas shapes, dark ink `#1e1b2e`, ice-blue windows `#9fe6ff`, cream trim `#fff4e0`, charcoal tires `#2a2738` and pale hubs `#e8e6f0`. Keep the existing draw order so truss members remain visible in front. The PNG is reference art only.

## Palette for the prototype

**Use mint `#72ffb6` and a pale bolt `#f6ffcc`.** The original mint narrowly misses the building-feedback threshold. Cream works as shared trim but scores 15.24 against reserved colors, below the 18 required for a vehicle pattern. Give the bolt a thin ink edge if it disappears against the mint.

Minimum CIEDE2000 distance to each group, rounded after comparison. Higher means more distinct. Bold numbers fall below the column minimum.

| Swatch | Reserved ≥18 | Building feedback ≥15 | Other road vehicles ≥20 |
| --- | ---: | ---: | ---: |
| A · original mint `#64f5ab` | 22.63 | **14.99** | 27.61 |
| B · plum `#792254` | 20.30 | 16.92 | 26.68 |
| C · lime `#ddff7c` | 19.14 | 28.17 | 39.87 |
| D · indigo `#373598` | **8.05** | **10.80** | **17.46** |
| Hybrid · revised mint `#72ffb6` | 24.70 | 17.11 | 29.12 |
| Hybrid · pale bolt `#f6ffcc` | 19.90 | 28.53 | 36.10 |

The swatch check used the [M14 vehicle test](../../tests/acceptance/m14/vehicles-looks.test.ts) methodology at `706284f`, including both Force Analysis ramps at 1% intervals and the existing road body and pattern colors. It uses proposed hex values, not pixels sampled from the illustration. Both hybrid swatches also clear 20 against the fleet under the test’s full deuteranopia and protanopia simulations. Rhino’s plum falls to 14.1 against the heavy truck’s pattern under deuteranopia. If pursuing Rhino, check the distinct-pattern and 1.5 m length-separation rule.

## Review in the game

- Compare the silhouette in the sandbox picker and on a phone-sized bridge. Can a player recognize it when a diagonal crosses the bolt?
- Check the tread against the road and the suspension against a dense truss during Test, replay and Force Analysis. Keep stress colors and failure markers readable.
- Confirm the final art and name before implementation. Vehicle mass, axle placement, handling and any special behavior remain open. This vehicle is separate from the sandbox Monster character.

[Design brief](brief.md) · [Vehicle palette and dimensions](../../src/render/vehicle-looks.ts) · [Canvas drawing code](../../src/render/vehicle-draw.ts)
