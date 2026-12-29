# M18d1 criteria check, December 29, 2026

Updated against the December 29 decisions at ab600681. The tests use 0d484cf4 as their base. No criteria changed on this branch.

| Criterion | Old text | Proposed text and reason | Test assumption |
|---|---|---|---|
| 33 | “every known design” and “reference.joints[j]” | Use the actual path for calibration.design and identify the external known file and joint. The validator currently checks the embedded design separately and ignores external files. | m18d1-towers expects --dir to check matching known designs by level ID. Preserve the exact refusal “That's a tower: join to its anchors” pending a decision on replacing “anchors” with “supports”. |
| 33 | “a level without towers loads as today” | December 29 addition approved. Keep both towers and the exclusion rule in Sandbox remixes. | The store test checks both columns on opening and after saving and reloading a legal cable and road. Today scenarioOf drops the towers. |
| 34 | “getEditorMessage() (existing flash hook)” | Read the visible message element. There is no such method on the current hook. Use the cached scenery and draw order for the drawing check. | m18d1-touch uses message, getLevel().towers, getScenery().towers and a towers layer before road-members. It taps 27 px off each pin inside the 28 px touch radius. |
| 35 | “no engineer's-cost or challenge fields” and “$16,098” | Supply engineerCost separately under M17. Recheck both seeds after enforcing footprints. Keep the original prices provisional until a legal best is verified. | m18d1-level and patch assume $16,098, $22,400, $19,650 and $16,900. Build must add the verified engineer design to known designs. The illegal $16,466 start is excluded. |
| 35 | “$25,637 ... ★, robust” | Zero stars at the actual budget. It crosses and is robust only when assessed without the spending limit. | The two comparison tests use a $50,000 test budget only for structural checks. |
| 35 | “no-cable” comparison outside the campaign budget | December 29 revision approved. Keep the level budget. Both expensive bridges are comparisons only. | No stored no-cable run. The lesson and staged CLI row require $16,098 with cables, no design without them, no percentage and a passing verdict. |
| 35 | “The road was overloaded” and “Hold the middle up with cables from the high anchors.” | Use “The road was doing too much” and the first Help me fix it question “What could take some of the load off it?” M23 defers advice. | Wrong-attempt test uses fixFor and deck-overload. |
| 35 | “why to source ... more to source” | Complete the current card with about, link, picture and sourced details before release. | Tests pin the four approved facts, hint themes and first-pass Millau card. Draft hint reasons are illustrative. |
| 36 | “toolbar shows Road, Steel and Cable in one row” | Keep the material row and include Lay road. Open through the shared selector after six stars. The new opening screen merged in #178. | Touch spec uses openSelect through openApp, Hint 4 and Passed! The M27 patch checks 16 road pieces. Discover needs no independent entry route. |
| 37 | “snap radius 1.49 m” | Recheck at the actual opening zoom. Keep the visual review, refusal, 16-cable fan and strip lesson manual. | No automated sign-off. |
| 45 | “not stable”, “Explain”, “A long member buckled” | Current UI says “This bridge can move”, “Help me fix it” and “A long piece bends when it's squeezed”. Keep stable false. | Existing cable-loop-guard files already cover this, including the optimizer and settled control. No duplication. |

## Probe evidence

Run npm run probe -- --level-file tests/fixtures/m18/cable-stayed-draft.json with the options below. The workspace required a temporary node --import tsx launcher because the tsx CLI pipe was blocked. For --design, export the design object alone. The comparison probes used a temporary fixture with budget 50000. No production level changed.

- Reference --margin gave “Cost $19,239 of budget $22,400 (86%)”, “governs: member M12 at 66%”, “win (reached_goal) after 13.18 s” and “Margin: passes, robust”.
- --heavier 1.5 gave “win (reached_goal) after 13.18 s”. --heavier 2 gave “lose (vehicle_fell) after 11.45 s” and “M12 (road) buckling”.
- Removing the lower strip and hangers gave “Cost $13,820”, “win (reached_goal) after 13.18 s” and “Margin: passes, not robust”.
- The comparison designs gave “Cost $25,637” at 71% and “Cost $40,237” at 88%. Both gave “Margin: passes, robust” with the higher budget.
- --wrong cable-stayed gave “Cost $21,719”, “282%”, “lose (vehicle_fell) after 0.33 s”, “126.71 of 120 kN, t = 0 s, self-weight” and “Diagnosis: deck-overload: "The road was doing too much"”. End heights 1.5 and 2.5 m rise to 3 m.
- The optimizer checked L8 at (9, −1.5) during the 50-step test. There is no verified new 300-step best. The old seed costs and derived prices are assumptions from the approved criteria, not fresh probe results.

## Size and verification

The compact draft measured 2,712 bytes without a card. Steel arch's card measured 2,433 bytes. Allow roughly 1,000–2,500 more for drawing, editor and integration. Estimate 6,100–7,700 additional bytes. Replace the old “353,000 ... limit 410,000” estimate with 577,779–579,379 against the reported 571,679 after #178. The shared limit stays 580,000. No new allowance imposed.

Direct Vitest ran 30 new tests. Nine passed. Six schema cases, three validator cases, the missing helper, three editor cases, mesh/templates, reach, optimizer and Remix failed, as did registration, card, engineer and lesson. Four Playwright failures covered missing tower data, two missing refusal messages and the absent seventh tile. No skips. Existing AC-M18-45 passed 8 logic and 2 browser tests. Estimate about three CI minutes.

All nine passing checks caught deliberate violations in a detached worktree. The two proposed fingerprints matched fresh runs. The staged patch passed git apply --check. Lint, typecheck and trace passed. Direct tsc also checked the M18 files excluded by the project typecheck and reported errors only elsewhere. See tests/m18-updates/README.md for outstanding build baselines.
