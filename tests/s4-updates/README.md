# S4: changes to earlier tests

S1 and S2 are done, so their tests run in CI on every full check. S4's revisions of them need the "Destroy it" choice, which isn't built yet. So they wait here as a patch, and the S4 build applies it in its own commit, so the tests and the choice land together. The originals aren't edited until S4 is built.

## earlier-tests.patch: AC-S1-21 and AC-S2-01, 04, 05 and 06

Apply with: `git apply tests/s4-updates/earlier-tests.patch`

| File | For | What changes |
|---|---|---|
| `acceptance/s01/ui-campaign.spec.ts` | AC-S1-21 | the zero-writes check allows `bridge-game.forces`, only after an explicit Force Analysis view change |
| `acceptance/s02/routes.spec.ts` | AC-S2-01, 05 | Destroy it follows Remix a level; Back returns focus to its choice |
| `acceptance/s02/navigation.spec.ts` | AC-S2-04, 05 | Your remixes follows all three choices; focus returns to Destroy it |
| `acceptance/s02/access.spec.ts` | AC-S2-04, 06 | three choices fit above three saves; the third choice is reachable |
