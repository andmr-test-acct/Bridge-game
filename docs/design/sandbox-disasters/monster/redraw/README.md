# Rift B2 · Heavy tail with a smaller knee

The near knee sits slightly lower and further back, revealing more of the purple chest. Both frames use the same 9.5 m target as the B2 study below. Only the knee contour changed.

![Revised B2 at first contact and with fist raised](rift-b2-knee.jpg)

---

# Rift B — giant lizard studies

![Rift B with a broad stance and with a heavy tail, at impact and with the fist raised](rift-b-giants.jpg)

Both retain the long snout, stern eye, crest and striking arm from Rift B. The chest now widens into a deep belly and weight-bearing hind legs.

- **B1 · Broad stance.** The upright body and wide-set legs give Rift a solid base. The simpler outline keeps the bridge easy to read.
- **B2 · Heavy tail.** A forward belly, large near thigh and thick swept tail give Rift a dinosaur profile. My pick for the stronger silhouette. Check tail clearance near the banks if this goes into the game.

These are canvas studies in the real Destroy it room on the starter at 1024 × 768, Extreme, with traffic on. Both use the same 9.5 m aim. The top row shows frame 97 and the bottom row frame 80. I chose this target to give the tail room. The scale remains exploratory. These stills cover one target and two poses only. No game code, tests or criteria changed. Earlier studies follow below.

---

# Monster redraw — round two

The first trial raised both faces clear of the truss, but the straight lower bodies and dangling arms made the monsters look stiff. Here are two alternatives for each. Each column follows the same character from the raised fist to first contact.

![Rumble options](rumble-round-two.jpg)

**Rumble A** keeps the crooked grin and gives him a broad stance, a continuous shoulder curve and a curled resting hand. **B** hunches the shoulders around the head and adds a scowl. I favour A because the eyes follow the target and the smile sets him apart from Rift. B would need approval for a stern brow on Rumble.

![Rift options](rift-round-two.jpg)

**Rift A** has planted feet and a hooked tail. **B** coils down into the river with a longer snout and a second row of plates. I favour B for the distinct silhouette, though A stays closer to the shortlisted reptile. The raised forearm still comes close to the chin on B.

These are crops from a temporary canvas trial in the real game, starter bridge, 1024 × 768 touch viewport, aim 8.5 m, frames 80 and 97. The game supplied the pose, timing, traffic and physics. The art uses the existing fills. The larger proportions are exploratory, including a roughly 2.4–2.8 m drawn fist over the original 1 m physical load spread. They would need a scale decision under AC-S5-10. This pass covers the two poses shown. It has no production size measurement, motion review or long-bridge check. The measurements and other screenshots below apply only to round one.

---

# Monster redraw — pictures for review

27 December 2026 · Proposal only · base `e8bb3c18270a31e52c202bc36845ea80547fdea0`

## Compare first

[Shortlisted art and notes](https://github.com/andmr-test-acct/Bridge-game/tree/codex/monster-look-handoff/docs/design/sandbox-disasters/monster/shortlist).
The sheets show the shortlisted scene (cropped to omit its icon strip), the drawing on main and the proposed canvas drawing. The latter two are screenshots of the real game: starter bridge, 1180 × 820, aim 3.5 m, first contact, frame 97 (1.62 s). No screenshot has been painted over; the sheets only crop, resize and label the pictures.

### Rumble · Severe

[![Rumble: mock-up, today and proposed side by side](rumble-comparison.jpg)](rumble-comparison.jpg)

[Today's full screenshot](comparison/rumble-starter-1180x820-left-today.jpg) · [Proposed full screenshot](comparison/rumble-starter-1180x820-left-proposed.jpg)

### Rift 3.1 · Extreme

[![Rift: mock-up, today and proposed side by side](rift-comparison.jpg)](rift-comparison.jpg)

[Today's full screenshot](comparison/rift-starter-1180x820-left-today.jpg) · [Proposed full screenshot](comparison/rift-starter-1180x820-left-proposed.jpg)

## Recommendation

- **Rumble:** a larger round head, ears and eyes looking down at the strike; pale muzzle and crooked smile; broad shoulders and body down to the water; oval belly patch; tapered, curved striking arm and one broad, pale fist with finger curves instead of little knuckle dots.
- **Rift:** deeper, longer muzzle with a stern brow and smirk, three swept plates, a broad segmented throat, similar-volume shoulder caps, a heavy far arm and a bent striking arm that leaves sky below it when raised.
- **Both:** keep the existing ink, all approved fill colours, mirror direction, the same target and camera, and the same body-behind-bridge / striking-arm-in-front layering. The ring still draws last. The physics, `monsterPose`, 1.1 s rise / 0.8 s sink and the three thumps (1.6, 2.6 and 3.6 s) were not changed. The same face paths are used for the chooser and end cards, and the same drawing uses the replay's pose and Reduce Motion's fully raised body.

The mock-ups put most of the monsters above a much lower truss and shallower water. The game has a tall upper truss and a deep gorge. The enlarged head is clear when fully raised on both bridges, but must pass behind the truss during the rise. The broad torso is still more upright and longer below the deck than the concept art (no visible leg split for Rumble), and the approved plum and graphite are more muted than the illustrations. A left strike can cover part of the car; a right strike leaves it clear in these frames. Railway truss is framed farther out, so the monsters are smaller on screen, not scaled up in world metres. The raised arm geometry is a trial, not an animation sign-off.

## Pictures in the real game

Each image is an unretouched viewport screenshot, taken at DPR 2 in Chromium using the test build and the real Destroy it room. We selected Monster, turned on Aim and stepped the real run to frames 51 (0.85 s, rising), 81 (1.35 s, raised), and 97 (1.62 s, first thump). The hook confirmed the aim, facing, rise and lift in every frame. Traffic is on: the starter has the car and Railway truss has its normal train. The two viewports are simulated landscape iPad (touch) and laptop, not a physical iPad. The 48 pictures cover all combinations.

| Monster | Bridge | Viewport | Target | Rising | Fist raised | On the thump |
|---|---|---|---|---|---|---|
| Rumble | Starter | 1024 × 768 | left · 3.5 m | [Rising](frames/rumble-starter-1024x768-left-rising.jpg) | [Raised](frames/rumble-starter-1024x768-left-raised.jpg) | [Thump](frames/rumble-starter-1024x768-left-thump.jpg) |
| Rumble | Starter | 1024 × 768 | right · 8.5 m | [Rising](frames/rumble-starter-1024x768-right-rising.jpg) | [Raised](frames/rumble-starter-1024x768-right-raised.jpg) | [Thump](frames/rumble-starter-1024x768-right-thump.jpg) |
| Rumble | Starter | 1280 × 720 | left · 3.5 m | [Rising](frames/rumble-starter-1280x720-left-rising.jpg) | [Raised](frames/rumble-starter-1280x720-left-raised.jpg) | [Thump](frames/rumble-starter-1280x720-left-thump.jpg) |
| Rumble | Starter | 1280 × 720 | right · 8.5 m | [Rising](frames/rumble-starter-1280x720-right-rising.jpg) | [Raised](frames/rumble-starter-1280x720-right-raised.jpg) | [Thump](frames/rumble-starter-1280x720-right-thump.jpg) |
| Rumble | Railway truss | 1024 × 768 | left · 7 m | [Rising](frames/rumble-railway-1024x768-left-rising.jpg) | [Raised](frames/rumble-railway-1024x768-left-raised.jpg) | [Thump](frames/rumble-railway-1024x768-left-thump.jpg) |
| Rumble | Railway truss | 1024 × 768 | right · 17 m | [Rising](frames/rumble-railway-1024x768-right-rising.jpg) | [Raised](frames/rumble-railway-1024x768-right-raised.jpg) | [Thump](frames/rumble-railway-1024x768-right-thump.jpg) |
| Rumble | Railway truss | 1280 × 720 | left · 7 m | [Rising](frames/rumble-railway-1280x720-left-rising.jpg) | [Raised](frames/rumble-railway-1280x720-left-raised.jpg) | [Thump](frames/rumble-railway-1280x720-left-thump.jpg) |
| Rumble | Railway truss | 1280 × 720 | right · 17 m | [Rising](frames/rumble-railway-1280x720-right-rising.jpg) | [Raised](frames/rumble-railway-1280x720-right-raised.jpg) | [Thump](frames/rumble-railway-1280x720-right-thump.jpg) |
| Rift | Starter | 1024 × 768 | left · 3.5 m | [Rising](frames/rift-starter-1024x768-left-rising.jpg) | [Raised](frames/rift-starter-1024x768-left-raised.jpg) | [Thump](frames/rift-starter-1024x768-left-thump.jpg) |
| Rift | Starter | 1024 × 768 | right · 8.5 m | [Rising](frames/rift-starter-1024x768-right-rising.jpg) | [Raised](frames/rift-starter-1024x768-right-raised.jpg) | [Thump](frames/rift-starter-1024x768-right-thump.jpg) |
| Rift | Starter | 1280 × 720 | left · 3.5 m | [Rising](frames/rift-starter-1280x720-left-rising.jpg) | [Raised](frames/rift-starter-1280x720-left-raised.jpg) | [Thump](frames/rift-starter-1280x720-left-thump.jpg) |
| Rift | Starter | 1280 × 720 | right · 8.5 m | [Rising](frames/rift-starter-1280x720-right-rising.jpg) | [Raised](frames/rift-starter-1280x720-right-raised.jpg) | [Thump](frames/rift-starter-1280x720-right-thump.jpg) |
| Rift | Railway truss | 1024 × 768 | left · 7 m | [Rising](frames/rift-railway-1024x768-left-rising.jpg) | [Raised](frames/rift-railway-1024x768-left-raised.jpg) | [Thump](frames/rift-railway-1024x768-left-thump.jpg) |
| Rift | Railway truss | 1024 × 768 | right · 17 m | [Rising](frames/rift-railway-1024x768-right-rising.jpg) | [Raised](frames/rift-railway-1024x768-right-raised.jpg) | [Thump](frames/rift-railway-1024x768-right-thump.jpg) |
| Rift | Railway truss | 1280 × 720 | left · 7 m | [Rising](frames/rift-railway-1280x720-left-rising.jpg) | [Raised](frames/rift-railway-1280x720-left-raised.jpg) | [Thump](frames/rift-railway-1280x720-left-thump.jpg) |
| Rift | Railway truss | 1280 × 720 | right · 17 m | [Rising](frames/rift-railway-1280x720-right-rising.jpg) | [Raised](frames/rift-railway-1280x720-right-raised.jpg) | [Thump](frames/rift-railway-1280x720-right-thump.jpg) |

### Chooser and cards

| Chooser (always Rumble) | Rumble end card | Rift end card |
|---|---|---|
| ![Rumble chooser button](faces/chooser-icon.png) | ![Rumble card face](faces/rumble-face.png) | ![Rift card face](faces/rift-face.png) |
| [Full chooser](faces/chooser.jpg) | [Full card](faces/rumble-card.jpg) | [Full card](faces/rift-card.jpg) |

## Size and approval

Measured with `npm run build:single` on Node v24.24.0, from the same checkout and dependencies, before and after the throwaway drawing change:

| Build | Bytes | Room under 531,000 |
|---|---:|---:|
| Without the redraw (main) | 529,480 | 1,520 |
| With the redraw (trial) | 530,544 | 456 |
| Difference | +1,064 | |

The proposed size changes need the user's agreement:

- **AC-S5-10, scale:** rise to about 6 m for Rumble and 6.2 m including Rift's crest instead of about 4 m, so the face sits above the tall truss. Make the drawn fist about 1.8 m across instead of about 1.1 m, to match the mock-up's weight. It stays centred on the exact same aim and touches the road at the same time. Its visual width exceeds the physical 1 m load spread: this is a drawing change only, not a proposal to change a load or the physics. Keep the same fixed world scale on every bridge.
- The trial's vertical drawing travel is 11.5 m instead of 6 m, so the taller head enters from below the road and the larger creature can sink out of sight. The rise and sink lengths in seconds, and all the values returned by `monsterPose`, remain as approved. The visual speed changes with that travel; check the motion by hand before adopting it.
- No palette changes. The unchanged S5 pose and colour logic tests passed (9/9) on the redraw. No approved tests or criteria were edited; the scale words in AC-S5-10 and any visual check expecting the old scale would need the approved revision. AC-S5-09 and 11's target, icon and card behaviour need no change. A subsequent build should run the relevant S5 browser/replay/Reduce Motion and size tests and check unusual targets, tall custom trusses and real iPad motion. These stills are not a full regression or animation review.

The trial `src/render/monster.ts` was restored before committing. These are only pictures and a report; the game on this branch is exactly the same as main.

Checks on the unchanged game: lint passed. Typecheck and trace passed when run via `node --import tsx tools/typecheck.ts` and `node --import tsx tools/trace.ts`; their normal npm scripts could not open the tsx IPC socket (EPERM). The full unit/integration run had 895/901 passing. The two timed-out probe checks passed in isolation; four calibration CLI checks still failed because the same tsx socket was blocked (the CLI itself reproduced EPERM). No game or test files were altered to work around this. The 48 captures, 2 comparison sheets and all report links were checked.
