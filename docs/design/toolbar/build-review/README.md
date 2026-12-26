# H+ Light toolbar | UX review of the built game

**Recommendation for the main team:** Keep H+ Light. Fix the two interaction bugs below before sign-off, investigate text fit and then test with new players. The layout decision can stand.

Reviewed [codex/toolbar-build at e0606c2](https://github.com/andmr-test-acct/Bridge-game/tree/e0606c2367dcf948c88390031f64248928f9cc9b) against the [approved toolbar criteria](https://github.com/andmr-test-acct/Bridge-game/blob/e0606c2367dcf948c88390031f64248928f9cc9b/docs/acceptance/M23-toolbar.md). Findings describe that snapshot. Open any screenshot to inspect it at full size.

![Level 3 after two failures, with tools above and the repair card below](1024card.png)

## Keep these decisions

- Keep level controls and budget in row one, construction in row two, instructions on the left and contextual help at the bottom. The bridge remains prominent. There is no reason to reopen the dock or side palette designs.
- Keep one dark active tool, textured materials, a purple selection and orange failure markers. Test stands out without competing with a permanently yellow Hint button.
- Preserve the distinction between prices per metre and the cost of changing one whole piece. In Level 3 the total went from $2,990 to $3,190 exactly as Steel +$200 predicted. Undo restored $2,990.
- Keep guidance optional. The returning card uses familiar styling and offers Select a piece only when appropriate. It leaves the choice of beam to the player. Retain cues that retire after successful use.

## P0 · Fix before sign-off

### 1. An invisible selection can still spend money

1. In Level 3, select a wooden beam in Build.
2. Open Force Analysis from the toolbar. In How hard?, the purple outline disappears and the panel says “Tap a piece to see.” Wood still reads Current and Steel shows +$200.
3. Tap Steel. The previous beam changes and the total rises by $200 despite the absence of a visible target.

| Select wood | Open Force Analysis | Press Steel |
| --- | --- | --- |
| [![Selected beam](1024init.png)](1024init.png) | [![Hidden selection](1024opened.png)](1024opened.png) | [![Cost increased](1024edit.png)](1024edit.png) |

**Expected behaviour.** Clear the edit selection consistently on toolbar entry to the empty analysis view. Keep the explicit selection when entering from Where. Add a regression check that the toolbar, bridge outline and analysis panel agree, and that choosing a material with no visible selection never edits the previous piece. Check mouse and touch.

### 2. A new selection rewrites the previous confirmation

After two Level 3 failures, open Help me fix it, return to Build and choose Select a piece. Change a wooden beam to steel. Within three seconds tap a different wooden beam and then a joint. Only the first action changed a material.

| Actual swap | Select another beam | Select a joint |
| --- | --- | --- |
| [![Steel](1024steel.png)](1024steel.png) | [![Wood](1024quick.png)](1024quick.png) | [![Empty name](1024quick2.png)](1024quick2.png) |
| “Changed to steel.” | “Changed to wood.” | “Changed to .” |

**Expected behaviour.** Dismiss the confirmation on selection change. Derive any remaining confirmation from the completed transaction. Show the new selection’s own prompt and prices. Test rapid reselection, deselection and Undo. Check the [confirmation logic](https://github.com/andmr-test-acct/Bridge-game/blob/e0606c2367dcf948c88390031f64248928f9cc9b/src/learning/tool-state.ts#L131-L153).

## P1 · Resolve or validate before release

**Text fit.** Seven AC-M23-79 checks flagged level titles extending beyond their measured containers, plus budget figures in tablet cases. The screenshots were readable. Reproduce on the team’s standard browser and compare font metrics before resizing anything. Check long save names, large amounts, five materials, browser text scaling and iPad Safari. Keep the toolbar height and stable control positions.

**Repair wording.** “Make it stronger there” assumes the player remembers a location or visited Where. The returning bridge intentionally has no marker. Try this copy for the single-material suggestion.

> **Try a stronger material**  
> Choose a piece to compare materials and costs.
>
> **Select a piece** · Got it

**Mirror discovery.** The one-time introduction after manually constructing a reflected pair teaches a useful shortcut without suggesting a design. A player working across the bridge from one bank may never trigger it. Observe first. If discovery remains low, try a dismissible Level 2 cue after several pieces without Mirror.

![Mirror introduction after building both sides by hand](1024mirror.png)

**Hints and touch.** Keep the bulb, remaining count and yellow emphasis during an offer. Check whether beginners discover another hint and can reread the first without spending one. Test accidental taps between Mirror and Cancel with all five materials available.

[Hint panel open](1024hint.png) · [Five-material sandbox during placement](1024five.png)

## P2 · Polish

On the [laptop toolbar](1280wood.png), increase separation between material names and prices. Make rates per metre quieter and emphasise the signed change during a swap. Preserve the stacked tablet labels. In a separate design pass, align the older panels’ typography, borders and shadows with the lighter toolbar.

## Who benefits and what to watch

| Audience | Retain | Watch for |
| --- | --- | --- |
| Independent puzzle solvers | Optional guidance and no automatic solution marking | Can they ignore advice and continue immediately? |
| Curious beginners | Visible prices and short prompts | Can they turn failure into a deliberate edit? |
| Casual players | Prominent Test and direct repair action | Missed Mirror and accidental analysis edits |
| Families with primary-school children | Textures, icons and switches | Reading load and tap accuracy |
| Families with older children | Links between cost, construction and analysis | Can they explain which piece they are inspecting? |
| Optimisers | Exact cost differences, Undo and shortcuts | Predictability across rapid edits |
| Aspiring engineers | Accessible first analysis view | Clear distinction between inspection and editing |

## Next playtest

Give a new player Level 2 without mentioning Mirror. Observe whether they discover and use it. After two Level 3 failures, ask them to strengthen one piece and predict the price before committing. Ask them to investigate the bridge, undo the change and find another hint. Record which steps require intervention, wrong taps and whether the predicted cost matches. Give a returning solver the same bridge and watch whether they can dismiss the advice and continue.

**Evidence and limits.** The targeted Chromium run included 41 automated and custom scenarios, with 34 passing and seven fit failures. Separate interaction walkthroughs confirmed both P0 findings. Checks covered 1024 × 768 simulated touch and laptop layouts at 1280 × 720 and 1366 × 768. Physical iPad reach and new-player discovery remain unverified. These are review recommendations, with no changes to the game or approved criteria.
