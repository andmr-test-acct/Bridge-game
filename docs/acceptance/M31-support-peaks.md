# M31: how close each soft-ground support came (B-098, second slice)

**Status: approved by you, 2026-12-30.**

A small physics addition, in its own pull request, before M32. You see nothing new in the game yet. M32 uses it for "Hardest-working support" (you decided the order on 2026-12-30).

Today a test records each piece's highest share of its limit. Supports have no such record. Only soft-ground supports have a limit: Soft ground, Marsh, Last crossing and Tied arch.

## Criteria
- **AC-M31-01** `[Logic]`. A test records, for each soft-ground support, the highest share of its limit it reached: the size of its push divided by what it can hold. It covers the same frames as the pieces' peaks. A support that gave way shows above 100%: the push that broke it counts, the first frame included. Firm supports have no record.
- **AC-M31-02** `[Logic]`. On each level's reference bridge, the hardest support reaches, rounded: Soft ground **89%**, Marsh **86%**, Last crossing **79%**, Tied arch **86%**. *Measured 2026-12-30 on `main` 65d916d; the hardest piece on the same runs: 39%, 56%, 89%, 87%.*
  - *Revised 2027-01-01 (B-035; the user agreed): Marsh reaches **92%**, with its soil at 28 kN.*
  - *Revised 2026-12-30 (Marsh was 85%: my measurement read the push once per frame, not at every step within it, as the pieces' peaks are read; the user agreed).*
- **AC-M31-03** `[Logic]`. **Nothing else changes.** Every level's reference bridge and wrong attempt gives the same test result as before, field for field: outcome, time, breaks and pieces' peaks. The support record is read from the simulation and isn't added to that result. The same bridge gives the same record every time.
- **AC-M31-04** `[Logic]`. `bridge-game.html` grows by at most **500 bytes** over `main` at the start of the build, and stays within 650,000.

There's nothing to play, so there's no manual criterion.
