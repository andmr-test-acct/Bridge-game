# M19b: new hint wording, for you to review line by line

Drafted 2026-12-22. **Approved by the user 2026-12-22:** First crossing, Wider gap, Stronger stuff, Soft ground and River crossing (hints and Whys). The other five are being reviewed. Hints 1 and 2 of the ten main levels, each with an optional **Why?** (Q8). Order: the order you play them. "Checked" quotes `npm run probe` on 2026-12-22 (`--wrong <level>`, the reference, or a design made for the check).

**Rules used:** say what to do first; no engineering word in the hint itself (none of: chord, strut, truss, deck, stays, hanger, buckle, tension, compression, capacity, kN, anchor, moment); the engineering word may appear in **Why?**, explained once; "squeezed", "pulled", "support" and "piece" throughout; wording that works for a mouse and a finger; at most 240 characters.

## First crossing

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | Road is the only material wheels can drive on, and no piece can be longer than 2 m. Start with a road from bank to bank, then use wood to hold it up. | Cars only drive on Road, and no piece can be longer than 2 m. Lay the road from bank to bank first. It can't hold itself up, so add wood next. | The pieces are joined by pins that can swing. A row of them with nothing above or below folds as soon as a car drives on. |
| Hint 2 | Triangles keep their shape under load; squares fold flat. Make every part of your bridge out of triangles. | Squares fold flat; triangles keep their shape. Build wood triangles along the road, and don't leave their tops loose. | If nothing joins the tops, the triangles can tip towards each other and the road still folds. |

*Checked:* Road only: "NOT stable (mechanism)", the car falls after 0.55 s. Four triangles, tops loose ($1,521): the same. Tops joined, 1.5 m high ($1,821): wins, worst piece 36%.

## Wider gap

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | The gap is 12 m now. The road still comes in 2 m pieces and wood still holds it up: start with the road, then build triangles above it. | This gap is 12 m. Start as before: road from bank to bank, then a row of wood triangles with their tops joined. | The same shape works here, but a longer bridge is squeezed harder along its top. |
| Hint 2 | A longer span squeezes the top chord harder, and a long thin strut bends sideways (it buckles). Make the truss deeper, about 1.5 m, so each chord carries less. | If the pieces along the top bend and give way, make the bridge taller. Try putting the tops about 1.5 m above the road. | A long, thin piece that's squeezed (engineers say in compression) bends sideways: it buckles. A taller bridge is squeezed less. |

*Checked:* Tops at 0.5 m: 203%. At 1 m: 103%, fails, "A long member buckled". At 1.5 m (the reference): 70%.

## Stronger stuff

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | You only have 1 m of room above the road, so the truss has to be shallow. A shallow truss squeezes its top chord hard. Start with the road and a row of triangles. | There's only 1 m of room above the road, so this bridge has to be low. Start with the road and a row of triangles, then test it to see which pieces give way. | A low bridge is squeezed much harder along its top than a tall one. |
| Hint 2 | Thin wood buckles under that squeeze. Steel is stiffer and stronger but dearer, so use it only where the force is: steel for the middle of the top chord, wood for the diagonals and the end pieces. | Wood along the top can't take the squeeze here. Steel is stronger but costs more, so use it only in the middle of the top, where the squeeze is hardest. | Force Analysis shows where: look for the darkest red pieces. All in wood, the worst one is at 132% of what it can hold. |

*Checked:* All wood: "M25 wood compression 132%". Reference (four steel pieces in the middle of the top): 74%.

## Soft ground

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | Each soil anchor holds only 32 kN. A light wood truss on the two top anchors still pulls one out: the whole bridge and the truck end up on just two anchors. | Test a light bridge on the two top supports, and watch which one pulls out. No support can hold much here, so more of them need to help. | Each support (engineers say anchor) holds 32 kN here. First crossing's bridge, with the truck on it, asks 114% of that from the left one. |
| Hint 2 | Use the lower anchors, 2 m down each bank. A strut from a lower anchor up to the first deck joint takes part of the load, so no 32 kN anchor holds too much. Force Analysis shows each anchor’s share. | Use the two lower supports as well. Build up from each one to the road in wood, so all four share the weight. Keep the long parts stiff with triangles. | Four supports share what two can't hold. Force Analysis shows how much each one carries. |

*Checked:* Two top supports only: "anchor A1 at 114%". Reference, four supports: 87%.

## River crossing

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | The river is 16 m wide, far more than any one piece can reach. You can build one long bridge, or buy a pier and build two shorter ones. Each pier's price is on its tag: the deeper the water, the dearer the pier. | The river is 16 m wide. You can build one long bridge, or buy a pier and build two shorter ones. The price is on each pier's tag: deeper water costs more. | The shorter the gap between supports, the less the bridge is squeezed along the top and pulled along the bottom. |
| Hint 2 | A pier in the middle makes two equal spans, but it stands in the deepest water. A pier in the shallows costs much less. It leaves one long span and one short one, so the long span needs a stronger top chord. | A pier in the middle is the dearest. One in the shallows costs much less, but it leaves one long side. Make the top of the long side stronger. | The top is squeezed hardest over the longest gap. All in wood with no pier, the worst piece is at 196% of what it can hold. |

*Checked:* Wood, no pier: "M31 wood compression 196%". Reference (pier P2 at 4 m, three steel pieces in the top of the long side): 74%.

## Cable stays

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | Cable is new: it's strong and cheap, but it only pulls. Two stays hang from the high rock behind each bank. Tap Cable, then a high anchor, then a road joint, to hold the deck up from above. | Cable is new. It's strong, but it can only pull. Choose Cable, then join the high rock behind a bank to a road joint, to hold the road up from above. | Engineers call these cables stays. They pull straight on the rock, so the rest of the bridge carries less. |
| Hint 2 | A cable can pull a joint up, but it goes slack the moment it's pushed, so never use it as a strut. Hang the deck from the stays, and keep a light wood truss under the road to spread the truck's weight between them. | A cable goes loose if it's pushed, so never use one as a prop. Use cables from both banks, and a light row of wood triangles along the road between them. | The triangles spread the truck's weight between the cables. |

*Checked:* Cables used as props: "NOT stable (mechanism) ... slack M13, M20, M28". Reference: two cables from each side, 89%.

## Marsh

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | The ground at both edges is soft marsh, and each soil anchor pulls out at 30 kN. Behind it, a little way back, there's firm rock. Look at the anchors to see which is which. | The ground at both edges is soft and can't hold much. A little way back there's firm rock. Look at the supports to see which is which. | Each support in the marsh pulls out at 30 kN. The ones in the rock don't pull out. |
| Hint 2 | Keep the bridge light, and take some of its weight back to the rock: tie the deck's ends to the rock anchors with cables, so the marsh carries less. Force Analysis shows how close each soil anchor is to its limit. | Keep the bridge light, and run cables from the firm rock to the road near each bank, so the marsh carries less. | Force Analysis shows how close each soft support is to its limit. An all-steel bridge with no cables asks 195% from the left one. |

*Checked:* All steel, no cables: "anchor A1 at 195%". Reference: 86%.

## Heavy river

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | The heavy truck weighs twice as much as the truck on River crossing, and the river is wider. Work out how many piers to buy, and where: each one shortens the spans, but the deeper the water, the dearer the pier. | This truck weighs twice as much as the one on River crossing, and the river is wider. More piers mean shorter gaps, but deeper water costs more. How many do you need, and where? | The shorter the gap between piers, the less the bridge is squeezed along the top and pulled along the bottom. |
| Hint 2 | Without a pier, wood isn't strong enough to cross 20 m under this truck: you'd need steel in the chords, where the force is. With piers in the shallows, the spans are short enough for wood. | With no pier, wood alone can't cross 20 m under this truck. With piers in the shallows, the gaps are short enough for wood. | Even in a bridge 3 m tall, the worst wood piece would be at 237% of what it can hold. |

*Checked:* Wood box 3 m deep, no pier: "M64 wood tension 237%". Reference (piers P2 and P5, all wood): 85%.

## The canyon

*Hint 2 redrafted 2026-12-22: the user asked for it to give away less. Awaiting their OK.*

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | The canyon is too deep and too wide for any support in the middle: no pier, nothing to build on. The high rock on both walls is your anchor point. | The canyon is too deep for piers. The high rock on both walls is firm, so that's what you can use. | A 24 m bridge resting only on the banks is pulled apart along the bottom. |
| Hint 2 | Don't build up from the road; hang the deck from above. A cable strung between the high anchors can carry the deck through hangers, so the deck needs little more than a light truss. | You can't hold the road up from below, so hang it from above. Which material only pulls, and what firm rock could you tie it to? The road still needs its triangles. | Engineers call this a suspension bridge. Cables only pull, and pulling is all it takes to hold the road up. |

*Checked:* No cables: "M6 road tension 293%". Reference (13 cable pieces): 89%.

## Last crossing

| | Today | New | Why? |
|---|---|---|---|
| Hint 1 | A canyon 28 m across, with a convoy of two trucks and soft soil at both rims. The road level is soil that holds only 50 kN, but the high rock on the walls is firm. | 28 m across, two trucks, and soft soil at both edges. The soil can't hold much, but the high rock on the walls is firm. | Each support in the soil pulls out at 50 kN. |
| Hint 2 | Put everything you've learned together: hang the deck from cables tied to the high rock, keep it light, and never put the load on the soil. A heavy bridge resting on the soil rims will pull them out. | Use what you've learned: hang the road from cables tied to the high rock, and keep it light. A heavy bridge resting on the soil will pull the supports out. | An all-steel bridge with no cables asks 233% of what the left support can hold. |

*Checked:* All steel, no cables: "anchor A1 at 233%". Reference: 90%.

## Level descriptions with engineering words (Q11, approved 2026-12-22: (b))

| Level | Today | New |
|---|---|---|
| First crossing | Rock banks 8 m apart. Get the car across. Click a bank, then click where the next joint goes: each piece starts where the last one ended. Wheels only roll on Road. | Get the car across an 8 m gap. Lay a road from bank to bank, then hold it up with wood. To add a piece, choose where it starts, then where it ends. Wheels only roll on Road. |
| Wider gap | Rock banks 12 m apart. A longer span needs a deeper truss. | Rock banks 12 m apart. A longer bridge needs to be taller too. |
| Soft ground | Soft soil: each anchor holds only 32 kN before it pulls out. On just the two top anchors, even a light truss is too much. Two more soil anchors wait lower down the banks: spread the load. | Soft soil: a support pulls out if it carries more than 32 kN. With just the two top supports, even a light bridge is too heavy. Two more wait lower down the banks: share the load. |

## Found while checking

- **Cable stays' hint 2 is wrong today.** It says to keep a light truss "under the road"; the reference's wood is above the road (its tops are at y = 1.5). The new wording says "along the road". Its "Why this works" text says "so the truss under the road can stay light" too; it becomes "so the truss along the road can stay light".
- **First crossing's old hint 2 isn't enough by itself.** Four triangles with loose tops still fold (above).
