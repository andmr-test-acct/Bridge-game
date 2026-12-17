# Same physics on every device: spec (approved 2026-12-17)

Branch `claude/pensive-darwin-9pqv2b` (the session's own branch, from `main` 374c655). Roadmap review §3a. No level, budget, star line, material, vehicle mass, optimiser algorithm, render code or criterion changes.

## 1. What is inexact today
JavaScript only promises exact (IEEE 754, correctly rounded) results for `+ − × ÷` and `Math.sqrt` (and `abs`, `min`, `max`, `round`, `floor`). `Math.sin`, `cos`, `atan2`, `hypot`, `exp` and `**` may differ in the last digit between V8 (Chrome, Node) and JavaScriptCore (Safari).

Search of `src/core`, `src/physics`, `src/scoring`, `src/learning`, `src/validation` (tests excluded):

| Use | Where | Affects results? |
|---|---|---|
| `Math.atan2`, `cos`, `sin` | `physics/dynamic/vehicles.ts` only (a vehicle leaving the road: hanging and falling bodies; the angle is state) | Yes |
| `Math.hypot` | `core`: design.ts (member length, so cost), editor, ground, snap, level-schema; `physics/static`: analyse, envelope, solver; `physics/dynamic`: simulation, terrain, vehicles | Yes |
| `Math.hypot` | `learning`: compare, diagnosis/context, rules/vehicle-left-road; `validation`: templates, optimiser, mesh, feasibility | Yes (diagnosis cards, the optimiser's lengths) |
| `x ** 2` | vehicles.ts (`along[i] ** 2`), simulation.ts (`MAX_FREQUENCY ** 2`), capacity.ts (`Math.PI ** 2`, buckling) | Yes |
| `Math.exp` | validation/optimiser.ts (annealing acceptance) | No: runs only in Node, never in the game. Left alone |
| `scoring` | nothing | — |

Display and input only, left alone: `src/render/*` (drawing), and `src/ui/*` (`Math.hypot` for pinch-zoom, drag thresholds and snapping picks; Force Analysis panel text; `Math.exp` for wheel zoom). None of these feed a pass, a cost or a star.

## 2. The replacements
- **New `src/core/trig.ts`:** `sin`, `cos`, `atan`, `atan2` and `hypot`, built from `+ − × ÷` and `Math.sqrt` only. `sin`/`cos`/`atan` use fdlibm's published polynomials (the same maths most engines start from), with range reduction by π/2 in two parts. `hypot(x, y)` is `Math.sqrt(x * x + y * y)`.
- **Vehicle angle:** keep the angle as state and call the new `sin`, `cos`, `atan2`. I chose this over a unit direction vector because the hanging vehicle's angle is clamped against a resting angle and the falling body integrates `angle += spin × h`; a vector would need its own small-rotation code and would change the physics more. This is the smaller, more honest change.
- **`Math.hypot(…)` → `hypot(…)`** in every file in the table (18 files). **`x ** 2` → `x * x`**; `Math.PI ** 2` → `Math.PI * Math.PI` (exact multiplication of a constant: the same in every engine, so no literal is needed).

Accuracy against Node's `Math.*` (2 million random values): `sin` and `cos` within 1.1e-16 over ±100 rad, `atan` identical, `atan2` within 4.4e-16. `sin(0) = 0`, `cos(0) = 1`, `atan2(0, 1) = 0`, `atan(1) = π/4` exactly.

## 3. Measured effect (prototype, Node, old code against new)
80 simulation runs: all ten levels' references (as built, and 1.1 × heavier), the design fixtures (`tests/fixtures/designs`, `known-designs`) on every level they fit, and the ten wrong attempts; plus the ten references' margin checks (10% heavier, nudged runs).
- **Pass/fail, reason, first failure, frame count, margin checks:** identical in all 90 cases. No star or budget result moves.
- **Cost:** identical to the last digit (every member length is the same number).
- **Peak utilisation:** largest difference 4.0e-10 (balance-warren on first-crossing: 0.45244814256 → 0.45244814216; relative 8.9e-10). Static worst case: relative 3.5e-14. Deflection: relative 2.0e-10.
- **Frames:** 34 runs give bit-identical positions in every frame; 46 differ in the last digits (the simulation spreads one-ulp changes).
- `npm test` (650 tests) passes unchanged on the prototype.

## 4. The guards
- **(a) Source check** (a unit test, every push): fails if `Math.sin|cos|tan|asin|acos|atan|atan2|hypot|pow|exp|log|cbrt` or a `**` appears under `src/core`, `src/physics`, `src/scoring` or `src/learning`, apart from `src/core/trig.ts`'s comments. `src/validation` is checked too, with `optimiser.ts`'s `Math.exp` on a one-line allow-list (Node only).
- **(b) Golden hashes:** a test runs the ten references (and two or three fixtures) for a fixed 600 frames (10 s, or until done), hashes every frame's node positions (Float64Array bytes, SHA-256), and compares with `tests/fixtures/determinism/hashes.json` (written once, with a dated note). The same comparison runs in the browser (Playwright, Chromium) against the same file, so Node (where the optimiser calibrates) and the browser are checked to agree bit for bit.
- **(c) WebKit in CI, only when `src/physics/**`, `src/core/**` or `src/core/trig.ts` change:** one job, `npx playwright install --with-deps webkit`, running only test (b). **Written but untested:** WebKit can't be downloaded here (the proxy refuses the Playwright download hosts). It costs Actions minutes each time physics changes (about 3 to 5 minutes, my estimate). Your choice (decision 2).

## 5. Steps after approval (test-first)
1. Unit tests for `trig.ts` (accuracy to 1e-12 against `Math.*` over the ranges used, exact values at 0, symmetry, quadrant edges), then `trig.ts`.
2. A long-drive test: a vehicle that falls and tumbles for 20 s gives the same frames every run, and its wheels stay the wheelbase apart (no drift).
3. The replacements (§2), then guard (a), then (b), then (c) as a workflow file if you choose it.
4. Checks: lint, typecheck, `npm test`, the new tests, `npm run test:acceptance -- --only M5,M10,M11,M15,M16`, and `npm run calibrate-check` once (tracked background task, about 15 minutes; I report its result rather than recalibrating). Size against AC-M14-27 (370,143 bytes). If any approved test's hard-coded number moves, I list old and new values and ask you.
5. Handoff in `docs/BUILD-SESSION.md`.

## 6. Decisions (answered 2026-12-17)
**Answers:** 1. approved (own `sin`/`cos`/`atan2`, angle kept). 2. (a) add the WebKit job, run only when physics or core files change. 3. (a) allowed: the session moved to a personal "Bridge-game" environment that allows Playwright's download hosts, so WebKit runs here.

**Evidence from WebKit (2026-12-17):** 20,000 random inputs each, compared with Node. Today's `Math.*` in WebKit differs from Node in `sin` 632, `cos` 664, `atan2` 3,478, `hypot` 6,700 and `x ** 2.5` 10,937 cases; even Chromium differs from Node in `sin`, `cos`, `atan2` and `**` (not `hypot`). The new `trig.ts` functions gave 0 differences in 100,000 results in both browsers.

The questions as asked:
1. **Approve the approach** (own `sin`/`cos`/`atan2` keeping the angle, and `hypot` → `Math.sqrt`)? Recommended: yes. Alternative: a unit direction vector for the vehicle (more change to the physics, no extra benefit that I can see).
2. **WebKit job in CI (guard c):** (a) add it, run only when physics or core files change (recommended: it's the only real check against Safari, and costs minutes only on physics changes); (b) write it but leave it switched off; (c) skip it.
3. **A WebKit try in this chat:** it needs the environment to allow Playwright's download hosts (`cdn.playwright.dev`, `playwright.download.prss.microsoft.com`, `playwright.azureedge.net`). (a) allow them and I run guard (b) in WebKit here once; (b) don't (recommended if you'd rather not widen the network: CI covers it under 2a).
