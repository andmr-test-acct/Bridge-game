# M2: Scaffold, Acceptance Criteria

**Status:** **Done**, signed off on 2026-11-18. AC-M2-16 was confirmed on 2026-11-20 after the merge to `main`.
**Goal:** a project skeleton that runs in all three ways (§14.3): the single file, the local dev server and GitHub Pages. It shows a canvas with a grid and terrain that you can pan and zoom, with tests and CI in place.

## Running and building
- **AC-M2-01** `[Browser]` (§14.3). *Given* `npm install` has been run, *when* `npm run dev` starts and the page is opened, *then* a canvas fills the whole browser window and no console errors appear.
- **AC-M2-02** `[Build]` (§14.3). *When* `npm run build` runs, *then* it succeeds and produces `dist/index.html`. Every script, stylesheet and asset reference in it is relative, so none starts with `/` or `http`.
- **AC-M2-03** `[Build]` (§14.3). *When* `npm run build:single` runs, *then* it succeeds and produces exactly one file, `bridge-game.html`. That file has no external `src` or `href` references apart from `data:` URIs.
- **AC-M2-04** `[Browser]` (§14.3). *Given* `bridge-game.html`, *when* it is opened from `file://` in Chromium with the network turned off, *then* the scene draws and no console errors appear.
- **AC-M2-05** `[Browser]` (§14.3). *Given* `dist/` is served under the subpath `/Bridge-game/`, as GitHub Pages does, *when* the page is opened, *then* the scene draws with no failed requests.

## Scene and camera
- **AC-M2-06** `[Browser]` (§14.1). *When* the app starts, *then* the test hook reports a demo scene with two terrain banks and a grid with 1 m spacing. Both banks are visible inside the window at the default zoom.
- **AC-M2-07** `[Browser]`. *Given* the default view, *when* the user drags with the right or middle mouse button, or holds Space and drags with the left button, *then* the camera pans. The point in the world that was under the cursor when the drag started stays under the cursor, to within 1 px.
  - *Revised 2026-12-28 (a fault in the game made this test fail now and then in CI; the user agreed):* holding Space and dragging with the left button also pans when you press Space straight after going from the Sandbox screen to Build.
    - The Sandbox button you pressed lets go of the keyboard focus at once, not at the browser's next frame.
    - *Cause:* the hidden button kept the focus, so the Sandbox screen's key handler (`keys` in `src/ui/sandbox/remixes.ts`) stopped the Space key press before the camera saw it.
    - The existing AC-M2-07 tests are unchanged. One test is added: right after the button's `click()` returns, `document.activeElement` is not inside the hidden Sandbox screen.
- **AC-M2-08** `[Browser]`. *When* the user scrolls the mouse wheel over the canvas, *then* the view zooms around the cursor. The point in the world under the cursor stays put to within 1 px, and the zoom level stays between its configured minimum and maximum.
- **AC-M2-09** `[Browser]`. *When* the browser window is resized, *then* the canvas resizes to fill it. The canvas's internal resolution equals its displayed size × `devicePixelRatio`, so lines stay crisp.

## Quality tooling
- **AC-M2-10** `[Build]` (§15). `npm test`, `npm run lint` and `npm run typecheck` all exit with code 0 on the scaffold.
- **AC-M2-11** `[Build]` (§14.2). The ESLint import rule stops `src/core`, `src/physics`, `src/scoring`, `src/learning/diagnosis` and `src/validation` from importing DOM code or `src/ui`/`src/render`. A deliberately rule-breaking test fixture fails lint.
- **AC-M2-12** `[Logic]` (TESTING §3). *Given* `tests/milestones.json`, *then* the acceptance runner behaves by status:
  - for a `done` milestone, a failing test fails the run;
  - for an `in-progress` milestone, a failing test is reported but doesn't fail the run. *Revised 2026-12-22 (user: a finished criterion stayed broken through two merges):* once the milestone has a `built` list, only the listed criteria's tests run, and a failure there fails the run;
  - for a `planned` milestone, its tests are skipped.
- **AC-M2-13** `[Logic]` (TESTING §4). *Given* an acceptance file that contains a criterion ID that isn't tagged `[Manual]` and that no test title mentions, *when* `npm run trace` runs for an `in-progress` milestone, *then* it exits with a non-zero code and names the missing ID.
- **AC-M2-14** `[Browser]` (TESTING §6). The test build exposes `window.__bridgeTest`. Neither the production `dist/` build nor `bridge-game.html` exposes it.

## CI and deployment
- **AC-M2-15** `[Manual]` (§14.3). On a push to the branch, the CI workflow runs lint, type checks, unit and integration tests, acceptance tests (filtered by status), E2E tests and both builds. It passes, and `bridge-game.html` can be downloaded as a workflow artifact.
- **AC-M2-16** `[Manual]` (§14.3). The deploy workflow exists. While the repository is private or Pages is turned off, it is skipped and doesn't fail.

## Implementation tests expected
- **Unit:**
  - camera conversion between world and screen coordinates, both ways;
  - zooming around a point;
  - zoom clamping;
  - grid line generation for a given view.
- **Integration:** the input handler, camera and renderer together. Simulated mouse events lead to the expected camera state.
- **E2E:** none. The first workflow, WF-01, starts in M3.

## Manual sign-off
- [x] AC-M2-15: the CI run is green, and the artifact downloads and opens by double-click on your laptop. CI run #1 passed and the `bridge-game` artifact was produced. The single file was checked on a laptop and shows the expected scene.
- [x] AC-M2-16: the deploy workflow is skipped without failing. Checked on 2026-11-20 after [PR #1](https://github.com/andmr-test-acct/Bridge-game/pull/1) was merged. In the "Deploy to GitHub Pages" run on `main`, the `check` job succeeded (the repository is private) and the `deploy` job was skipped; the run's result was success.
- [x] Panning and zooming feel smooth on your laptop. Accepted as they are: Space + drag pans on a trackpad, and two-finger gestures zoom. Trackpad-first controls are recorded as a future item in REQUIREMENTS §11.
