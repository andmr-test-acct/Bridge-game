# The monster: design round (paused)

*25 December 2026. Paused part-way to save usage. Nothing here is decided. No game code or tests changed.*

## Paused here: next steps
Done: a working trial, a first force sweep, a size measurement. Not done:
1. Open the trial in a browser. It builds, but the screen, the drawing and the aiming have **never been looked at or tried**.
2. Check the strengths below as full runs: road cut or not, every half metre, more press moments, traffic on and off.
3. Mock-ups (laptop and iPad): choosing, aiming, attack, end card, held ending.
4. Trim the size, finish the findings and the numbered decisions for you.

To resume: the scratch worktree is at `/tmp/claude-0/s/429497973000/scratchpad/monster` (on `codex/sb-prototype` ee1cdcc). If it has gone, make a new one and apply [src/monster-trial.patch](src/monster-trial.patch). The probe is [src/probe.test.ts](src/probe.test.ts); copy it to `tests/unit/zz-monster.test.ts` and run `M=sweep P=6,20,48 npx vitest run --project unit zz-monster --disableConsoleIntercept`. Its numbers go through `THUMP.Severe`, whatever the strength being tried.

## What the trial does
- A lavender monster rises from the gap behind the bridge. It has eyes on stalks, a tuft, two blunt teeth and a mitten paw.
- It thumps the spot you aimed at **three times** (1.6, 2.6 and 3.6 s) and leaves by 5.5 s.
- Each thump is a downward push on the road, shared over a 1 m wide paw. It is a force in the simulation, so runs stay deterministic. If there is no road there, it misses.
- Aim: tap the bridge, or use an "Aim" slider (arrow keys; spoken as "6 of 12 metres along the road"). Default: the middle of the road.
- Today's toolbar is not touched. The bottom bar gets an Earthquake / Monster switch.

## First evidence
Each cell: how many of 8 press moments broke something, at each aim. Full table: [src/sweep.txt](src/sweep.txt). The peak push is for the whole paw.

| Candidate strength | Starter bridge | First crossing | Wider gap |
|---|---|---|---|
| Strong, 6 kN | Nothing breaks at any aim | Nothing breaks | Nothing breaks |
| Severe, 20 kN | 8 of 8 at aims 3 to 9 m, also with no traffic | Nothing breaks | Breaks at aims 3 to 9 m (5 to 8 of 8); with no traffic only at 6 m |
| Extreme, 48 kN | 8 of 8 at aims 1 to 11 m, also with no traffic | Breaks only at aims 3 to 5 m | 8 of 8 at aims 2 to 10 m, sometimes at 1 and 11 m |

- At the default aim (6 m) and Severe, the starter breaks every time tried. First crossing (8 m, middle 4 m) holds at Severe at every aim, but can break at Extreme at its middle.
- Unlike the earthquake, the monster works on an empty road.
- The window for the starter is narrow: at 8 kN it already breaks at some moments, at 10 kN at most.
- "Broke" means at least one piece broke. In earlier runs that always meant the road was cut, but the table above did not check it.

## Size
| Single-file build | Bytes |
|---|---:|
| Prototype (`codex/sb-prototype`) | 485,363 |
| With the monster trial | 490912 |
| **Increase** | **5549** |

The budget is about 4,000, so it is **over**. The trial includes the event switch and the slider. It has not been trimmed.

## Questions to put to you later
1. Event switch then a big button, or one tap to launch (the reviewer asked to compare). Leaning: switch then button.
2. Aim fixed at the press, or movable between thumps? Leaning: fixed.
3. Raise the monster's size allowance, or cut back (for example, drop the slider's words or some of the drawing)? Decide after trimming.
