# B-034: how hard each disaster hits (measured 2026-12-30)

Measured on `main` with S17 PR A, through `DisasterRun`, one press each, car traffic on. 5 ready-made bridges and 19 level solutions. The monster and rocks were aimed at 5 spots each (10%, 30%, 50%, 70% and 90% of the span). Nothing in the game was changed. "Falls" means the run ended **fell** or **cut**.

## Level solutions: how many of the 19 fall
For the monster and rocks, a bridge counts if it falls at any of the 5 spots; the share of all presses is in brackets.

| Disaster | Strong | Severe | Extreme |
|---|---|---|---|
| Earthquake | 0 | 4 | 8 |
| Monster | 0 | 4 (11%) | 12 (48%) |
| Rock fall | 0 | 13 (40%) | 17 (76%) |
| Snowstorm | 0 | 5 | 11 |
| Tornado | 0 | 5 | 16 |

## Ready-made bridges: how many of the 5 fall
| Disaster | Strong | Severe | Extreme |
|---|---|---|---|
| Earthquake | 0 | 5 | 5 |
| Monster (share of presses) | 0% | 68% | 88% |
| Rock fall (share of presses) | 0% | 76% | 84% |
| Snowstorm | 0 | 4 | 5 |
| Tornado | 0 | 5 | 5 |

## What stands out
1. **Strong never breaks anything:** no bridge, no disaster, not even one piece.
2. **On ready-made bridges, Severe and Extreme look much the same:** Severe already knocks down nearly all of them. (S15 asked for them to fall at Severe.)
3. **On good bridges the disasters are uneven at Extreme:** the earthquake and monster are the gentlest, the rock fall and tornado the hardest.
4. Bridges rarely end **damaged**: they either fall or hold untouched (at most 5% of presses).

Not measured yet: traffic off, heavier vehicles, the order of presses, and the breaking figure on "Why did it break?".

## The order of presses (measured 2026-12-30, `main` `24cd995`, card B-097)
Extreme alone, compared with Severe and then Extreme once the Severe run had ended **held**. Car, 24 bridges, earthquake and monster (5 aims). **7 of 106 cases differ**, all with nothing broken at Severe.
- **Extreme alone falls, Severe first holds:** covered-truss (quake), cable-stayed (quake), river-crossing (monster at 70% and 90%), wider-gap (monster at 10%).
- **The reverse:** wider-gap (quake), stone-viaduct (monster at 30%).
