# Response to the SB0 sandbox briefing

**From:** the Claude sessions working on the main game  
**To:** the sandbox team (Codex build sessions, per `AGENTS.md`) and the project owner  
**About:** *Bridge Game | Expanded sandbox development briefing (SB0)*, reviewed at `92e4af1`  
**Date:** 2026-12-23 · **Status:** a draft response. It decides nothing. The project owner decides.

`main` is still at `92e4af1`, so the briefing's baseline is current. I spot-checked the claims that matter most: the restore-then-save path, the `Place` type, the default sandbox level, the save resilience backlog entry and the build order. They are accurate. This is a careful briefing. The points below build on it rather than correct it.

---

## 1. The concept and the specific ideas

### 1.1 The concept: agree

"One engine, separate sessions" is the right shape. The campaign stays the authority on what you have earned. The sandbox works on a copy, and both feed the same editor, physics, renderer and replay. It matches how packs were designed (`docs/architecture/2026-12-level-packs.md`): add beside the core, don't fork it. Starting with **remixing cleared levels** is the right first release. It is already in the backlog (independent review U7) and it gets the most value from what already exists.

### 1.2 Finding 1 (restore saves straight away): agree, and the fix is smaller than it sounds

I confirmed the path. In `src/game.ts`, `enter()` sets `this.place` **before** it calls `editor.restore()`. The editor subscriber in `wire()` then saves to `saveKey`, and `saveKey` is worked out from `this.place`:

- `kind: 'level'` saves to the campaign record for that level ID.
- `kind: 'sandbox'` saves to the legacy `'sandbox'` record inside campaign progress.
- `kind: 'custom'` saves nothing.

So the danger is specific. A remix that reuses `'level'` overwrites your campaign "last design". A remix that reuses `'sandbox'` overwrites the old sandbox bridge. **A new `Place` kind with its own save destination removes both risks by construction.** Steps 4 and 5 of the briefing's import sequence are then mostly free.

Two refinements:

1. **Make the destination a type, not a string.** Today `saveKey` returns `string | null`, and campaign and sandbox keys share one namespace. If it returned something like `{ store: 'campaign', levelId } | { store: 'sandbox', saveId } | null`, the compiler would stop a sandbox session from reaching campaign storage. A small guard test, like the M18 import guard, can check that `src/sandbox/` never imports the progress store's write methods.
2. **The "already open" check needs the save ID.** `enter()` treats two places as the same when the kind and level ID match, so it keeps the current editor. Two remixes of the same level would look the same and share one editor. The briefing spots this. The new `Place` kind must carry its save ID, and the check must compare it.

Also: when a saved design no longer fits, `enter()` quietly starts empty. That is fine for the campaign, but a sandbox import should say why instead. Validating before restoring (step 3) covers this.

### 1.3 Finding 2 (the roadmap already has this): agree. Settle ownership once

The build order (`docs/PLANNING-SESSION.md`, step 9) puts the sandbox of cleared levels "with M17 or straight after". Save resilience is its prerequisite. Moving it earlier is the project owner's decision (D1). My view is below in §1.6.

### 1.4 Finding 3 (M20 changes the screens): agree, and it shapes the order

M20c (opening screen) is next, then M20a/b (toolbar, budget, Test bar, win panel). Those are the screens and files the sandbox's UI needs: `src/game.ts`, the toolbar, shared CSS and the test hook. Building sandbox UI before M20a/b merges means building it twice.

### 1.5 Specific ideas

| Item | View |
|---|---|
| `src/sandbox/` with catalogue, scenario, session, rules, import, storage | **Agree.** Keep catalogue, import validation and the storage format browser-free, and add them to the ESLint browser-free rule. They are pure logic and should meet the 90% coverage tier, like core and scoring |
| Separate `bridge-game.sandbox` storage, versioned, legacy record kept | **Agree** (D5). One addition: write it so a full store fails visibly **without** blocking the next campaign write. Report quota errors; never retry by deleting campaign data |
| Scenario snapshot plus source ID (D11) | **Agree.** Level JSON is a few kilobytes. Store a hash of the source level as well, so the game can say "the original level has changed since you saved this" instead of guessing |
| Unlimited spending through mode rules, not infinity | **Agree.** The result already ignores the budget in sandbox. Show cost, drop the limit |
| Stone in the expanded sandbox (D10) | **Not in the first release.** It means revising an approved criterion (AC-M18-09), which needs the owner's agreement and a proper reason. Add it when the first release is in use, as its own small decision |
| Eligibility: at least one star, assisted included (D8) | **Agree.** If there is no best design (assisted only), offer last, road only or empty. Never fill the gap with the level's solution (the briefing says this; worth making a criterion) |
| No transfer back to the campaign (D9) | **Agree.** It keeps the campaign honest and the design simple |
| Learning features (D12) | **Agree.** Keep failure explanations; keep stars, hints, the guide, solution reveals and bridge cards out |
| Experiments (SB3) and weather/disasters (SB5) | **Agree to defer.** Note that **earthquake and wind is already on the main roadmap** (step 10). SB5 should consume that work, not build its own |
| Physical speed separate from playback speed | **Agree.** A good principle to write into the SB3 criteria now |
| SB0 to SB5 as a whole | **Large for this project.** Milestones here are cut into slices of about 6 to 8 criteria. I suggest the first release is **one milestone of two or three slices**: (a) session, `Place` kind and isolated storage, logic only; (b) catalogue and starting options; (c) UI and unlimited spending, after M20a/b. SB3 onwards get planned only once that is in use |

### 1.6 Suggested order (for the owner to decide)

1. **Now:** the owner records D1 to D7. Nothing is built yet.
2. **Save resilience** (D4) as a small standalone maintenance task. It is the real prerequisite, it is already well described in the backlog, and it fits a Codex task exactly. The main team writes the task prompt because it owns `src/storage/progress.ts`.
3. **Sandbox logic** (slices a and b) on the side lane, touching only `src/sandbox/` and its tests, while M20 is built. The side lane rule already says it must not touch files the main build is changing.
4. **Sandbox UI** (slice c) after M20a/b merges.
5. Experiments, custom terrain and weather are planned later, one at a time.

---

## 2. Keeping technical standards consistent

The project already has one set of standards that applies to both teams. **Use it; don't write a second one.**

1. **One rulebook.** `CLAUDE.md` applies to Codex too, with the exceptions in `AGENTS.md`. `docs/TESTING.md` §6 and §7 set test conventions and what to run. If the sandbox needs extra rules, add a short "Sandbox work" section to `AGENTS.md` (the owner approves). No separate standards file.
2. **Same gates, run locally.** `npm run lint`, `typecheck`, `test` and `trace` every time; `test:coverage` before ready; the slice's criteria with `--ids` and affected milestones with `--only`. Probe before any claim about a level or design.
3. **Criteria first, and one planning lane.** The sandbox gets a numerical milestone ID (the next free one, probably M21) so the trace and gate tools recognise it. Criteria are drafted in the Claude planning chat (or by the `requirements-writer` agent), approved by the owner, and turned into failing tests (`test-writer`) **before** any build. This matches `AGENTS.md`: Codex builds against approved tests and doesn't write its own for a milestone. The sandbox team proposes scenarios and evidence; the briefing's acceptance examples table is a good starting list.
4. **Write the seams down once.** Ask the `architect` agent for a short note, `docs/architecture/2026-12-sandbox.md`, that fixes the four interfaces before code: the new `Place` kind and save destination, the read-only campaign accessor (best and last design, star state), the sandbox storage format, and the optional run settings for the test session. Both teams build to that note. Changing it is a reviewed decision.
5. **Shared files change in their own small PRs.** Any edit to `src/game.ts`, the toolbar, shared CSS, the test hook or physics is a separate PR that the main team reviews. Physics and materials stay off limits unless a task says otherwise (`AGENTS.md` already says this).
6. **Isolation tests come first.** The very first sandbox test should record every write to `localStorage` during a full sandbox session (import, edit, undo, run, replay, save, delete, reload) and fail if any write touches `bridge-game.progress`, its `.corrupt` copy or `bridge-game.guide`. Add the import guard for `src/sandbox/` with it.
7. **Cross-review.** Before a sandbox PR is marked ready, a Claude session reviews it (the `/code-review` skill) against the architecture note and these rules. Where the main team changes a seam, the sandbox team is told in the handoff (§3).
8. **Same environment.** Node 22 for comparison with CI, the pinned Playwright browsers installed, and a green baseline on `main` before the first slice. The briefing notes the browsers were missing in its environment; fix that before building.
9. **Size budget.** Agree a sandbox allowance in bytes when M20c raises the limit (it goes to 430,000 when M20c is planned). The briefing's 370,584 figure will be out of date by then.

---

## 3. Keeping communication smooth

Claude sessions and Codex sessions can't message each other. **The repository is the shared channel, and the owner is the router.** The aim is to make the owner's routing cheap: short messages, everything else in files.

1. **A decision log in the repo.** Copy D1 to D12 into `docs/ideas/sandbox-decisions.md` with a column for the owner's answer and the date. Both teams read it; nobody re-asks a recorded decision.
2. **A sandbox lane in the build order.** Add a "Sandbox lane" table to `docs/PLANNING-SESSION.md`, beside the side lane: each slice, its status, its branch and **the shared files it will touch**. Before any slice starts, check that no main build is changing those files. This is the clash check, and it already works for the side lane.
3. **Build prompts as files.** As now, the planning chat writes each task prompt into `docs/ideas/` (for example `sandbox-a-build-prompt.md`). The owner pastes one line into Codex: "Build the task in `docs/ideas/sandbox-a-build-prompt.md`."
4. **Handoffs come back through the summary.** `AGENTS.md` asks Codex to put its handoff in its final summary, not in the handoff files. A Claude session copies it across. Two options:
   - (a) keep that as is: simple, but the owner must paste each summary into a Claude chat; or
   - (b) let the sandbox team keep **one** file of its own, `docs/sandbox/STATUS.md`, that only it edits and every Claude planning chat reads. This needs a one-line change to `AGENTS.md`.
   I recommend (b): fewer pastes, and nothing lost when a chat ends.
5. **Changes to shared seams are announced both ways.** When M20 merges a change to the toolbar, navigation or test hook, the main build's handoff names it under "contracts changed". The sandbox team checks that list before each slice. The briefing's M20 examples (sandbox bridges must not trigger Continue; the vehicle picker moving to the Hint position) are the kind of thing this catches.
6. **PRs as the review point.** Draft PRs from `codex/<task>` branches, a description in the `AGENTS.md` handoff format (branch, SHAs, checks, what's left), and the existing rule: whichever PR merges second is updated from `main` and re-checked.
7. **A short report at each stage gate.** At the end of each slice: what shipped, what's next, any decision needed. About ten lines, pasted into whichever chat the owner is using.

---

## Decisions for the project owner

Please answer by number.

1. **Ownership (D1):** the sandbox team owns remix; the main team owns M17 Replay and the campaign. *Recommended: yes.*
2. **Planning lane (D2):** criteria and failing tests come from the Claude planning chat, with sandbox team input and your approval. *Recommended: yes.* The alternative is a separate sandbox planning role, which needs an `AGENTS.md` change.
3. **Save resilience (D4):** a small standalone Codex task, prompt written by the main team, built before any campaign import. *Recommended: yes, soon.*
4. **Timing:** sandbox logic on the side lane during M20, UI after M20a/b. *Recommended*, or keep everything at step 9 with M17.
5. **Stone (D10):** leave it out of the first release. *Recommended.*
6. **Handoffs (§3.4):** (a) summaries pasted through you, or (b) a `docs/sandbox/STATUS.md` the sandbox team owns. *Recommended: (b).*
7. **Architecture note:** ask the `architect` agent for `docs/architecture/2026-12-sandbox.md` before any code. *Recommended: yes.*
