# The expanded sandbox: seams, storage and re-tests

*Architect's note, 2026-12-23, at `main` 8247f9a. Asked for by the owner's decision 7 (`docs/sandbox/decisions.md`). Both teams build to it; changing it is a reviewed decision.*

## 1. The question, and what a good answer does

The first release lets you copy a level you have cleared (at least one star, assisted included), start from empty, road only, your best or your last design, build with no spending limit, run the shared simulation and keep separate saves. Campaign progress, the guide flag and the legacy sandbox record (`progress.last('sandbox')`) never change.

A good answer fixes, before any code: the save destination type, the new `Place` kind, the read-only campaign accessor, the storage format and measured caps, construction rules, import checks, lint and coverage rules, the module layout per slice, and what each slice re-tests. It should make a campaign write from a sandbox session impossible by construction, not just by testing.

## 2. The coupling today (checked in the code)

- `src/game.ts:33`: `Place = { kind: 'level'; index } | { kind: 'sandbox' } | { kind: 'custom' }`.
- `saveKey` (`game.ts:861`) returns `string | null`: the level ID, `'sandbox'`, or null. The editor subscriber in `wire()` (`game.ts:894`) calls `progress.saveLast(key, design)` on every edit.
- `enter()` (`game.ts:865`) sets `this.place` before `editor.restore()`. **`Editor.restore()` (`src/core/editor.ts:137`) checks nothing and emits**, so restoring saves at once, and the `try/catch` round it almost never fires. Any check must happen before `restore()`.
- The "already open" test in `enter()` compares kind, index (for levels) and `level.id`.
- There are exactly five campaign writes in `game.ts`: `recordResult` (278), `guideDone` (306, 569), `revealHint` (835), `saveLast` (895). `recordResult`, `revealHint` and the `guideDone` at 306 are behind `place.kind === 'level'` (306 through `tourOn`, which needs `tourLevel`). The `guideDone` in `askTour()` (569) has no check of its own: it is reached only from the guide's welcome card, which needs `tourLevel`. The storage guard (§13) catches it if that ever changes. Only `saveLast` goes through `saveKey`.
- `place.kind === 'sandbox'` is tested 17 times in `game.ts` (with the other kinds) and in `src/ui/screens.ts:256`, `src/ui/toolbar.ts:192,244`, `src/ui/level-title.ts:7`, `src/render/effects-frame.ts:62`. These decide "no evaluation, no hints, Menu not Levels".
- `src/app.ts:274-302` keeps `place` in browser history and calls `game.navigate(st.screen, st.place)` on Back. A sandbox place in history may name a save that has since been deleted.
- `src/storage/progress.ts`: one key `bridge-game.progress` (v1), `bridge-game.progress.corrupt`, `bridge-game.guide`. `last(id)` returns a copy but does not yet check the design's shape (save resilience adds that).
- No other `bridge-game.*` key exists apart from the test-only `bridge-game.probe`. `src/sandbox/` does not exist.

## 3. Save destination type (integration task)

Replace `saveKey` in `src/game.ts` with:

```ts
export type SaveDestination =
  | { store: 'campaign'; levelId: string }
  | { store: 'legacy-sandbox' }
  | { store: 'sandbox'; saveId: string }
  | null; // custom levels: nothing is saved
```

`private get destination(): SaveDestination` maps `level` to campaign, `sandbox` to legacy-sandbox, the new kind to sandbox, `custom` to null. The subscriber calls one `saveDesign(dest, design)` with an exhaustive `switch` (a `never` check in the default arm):

- `campaign`: `progress.saveLast(dest.levelId, design)`.
- `legacy-sandbox`: `progress.saveLast(SANDBOX_ID, design)`.
- `sandbox`: `sandboxStore.saveDesign(dest.saveId, design)`, which returns `{ ok: true } | { ok: false; reason }`; a failure sets a notice the player sees.

**Why this stops sandbox sessions reaching campaign writes:** the `sandbox` arm has no level ID to pass, `progress` is only called in the two campaign arms, and adding a fourth kind fails to compile until it is routed. The other four campaign writes stay behind `place.kind === 'level'`, which the new kind never matches. A routing test (integration task) checks it in practice; the import guard (§5) checks `src/sandbox/` can't call `Progress` at all.

## 4. The new `Place` kind (integration task)

```ts
| { kind: 'sandbox-save'; saveId: string }
```

1. `navigate('build', { kind: 'sandbox-save', saveId })` loads the save through the sandbox store. If it is missing, unreadable, from a newer version or fails the import check (§9), it does not open Build: it stays on the current screen with the reason. This also covers a Back press to a deleted save.
2. The game's level is the save's scenario (§6) with `id` set to `sandbox:<saveId>`. A campaign ID never becomes `this.level.id` in a sandbox session, so even a read like `progress.stars(this.level.id)` (game.ts:276) finds nothing.
3. "Already open": `same` is true only if both places are `sandbox-save` with the **same `saveId`** (and, as now, the same `level.id`). Two saves of one level are different places, so each open runs `loadLevel()`, which builds a new `Editor` and `Builder` (history, selection), resets the vehicle choice and invalidates the analysis. Opening save B after save A never shares A's editor.
4. Within one visit, the vehicle choice and analysis state belong to that save's visit. Whether the chosen vehicle is remembered across visits is a field in the save's rules (§8), not game state.
5. A helper `inSandbox(place)` (true for `sandbox` and `sandbox-save`) replaces the "is it the sandbox" checks listed in §2, so remixes get no evaluation, hints, guide or Next. `level-title.ts` gets its own branch (the save's name).

## 5. Read-only campaign accessor (interface in slice (b), adapter in the integration task)

**Option A (recommended): the sandbox owns the interface, the game supplies it.** `src/sandbox/campaign-view.ts` declares a type only:

```ts
export interface CampaignView {
  stars(levelId: string): 0 | 1 | 2 | 3;      // with or without help (eligibility: >= 1)
  ownStars(levelId: string): 0 | 1 | 2 | 3;
  best(levelId: string): Design | null;       // a checked copy, or null
  last(levelId: string): Design | null;       // a checked copy, or null
  levelOpen(levelId: string): boolean;
}
```

The adapter `campaignView(progress)` lives in `src/storage/campaign-view.ts` (main team's file, written by the integration task). It calls only `Progress` read methods and `levelOpen` from `src/levels/packs.ts`, and returns `structuredClone`d designs that pass `parseDesign` against the level's anchors and pier slots; anything else is null. It has no route to `referenceOf` or a level's `reference`: a missing best or last is null, never the bundled solution.

**Option B:** `src/sandbox/` imports `Progress` directly and promises to call only reads. Rejected: the type would expose `saveLast` and `recordResult`, and only a test would stop their use.

Option A lets slice (b) be built and tested against a fake view before the integration task exists. **Guard test** (slice (a), Claude-written, modelled on `tests/acceptance/m18/guard.test.ts`): no file under `src/sandbox/` imports `src/storage/progress` or any `src/storage/*` module, or refers to `localStorage`, `sessionStorage` or `bridge-game.progress`/`bridge-game.guide`; with a fixture check that the regex catches a planted import.

## 6. Sandbox storage format (slice (a))

**Option A (recommended): an index plus one key per save.**
- `bridge-game.sandbox.index`: `{ version: 1, nextId: number, saves: [{ id, name, sourceLevelId, updatedAt, chars }] }`.
- `bridge-game.sandbox.save.<id>`: one save, IDs `s1`, `s2`, ... from `nextId` (deterministic and testable; no clock or random).

**Option B: one `bridge-game.sandbox` document holding everything.** Simpler, but every edit rewrites every save (the editor saves on each change), one corrupt byte loses all saves, and a quota failure blocks every save at once.

Option A isolates damage to one key and keeps each write to one save's size. The cost is keeping the index in step, handled by the write order below.

**A save (version 1):**

| Field | Contents |
|---|---|
| `version` | `1` |
| `id`, `name` | `s7`; the player's name for it (trimmed, 1 to 40 characters) |
| `source` | `{ packId, levelId, levelHash }` |
| `start` | `'empty' \| 'road' \| 'best' \| 'last'` (how it began; for display only) |
| `scenario` | an **allow-list** copy of the source `LevelSpec`: `schemaVersion, name, gridSpacing, terrain, anchors, buildArea, mirrorAxisX, budget, vehicles, stallSeconds, timeLimit, road, goal, pierSlots, riverbed, mood`. Never `reference`, `hints`, `why`, `card`, `calibration`, `objectives`, `stars` |
| `rules` | construction rules, §8 |
| `design` | a `Design` (schema 1) |
| `createdAt`, `updatedAt` | ISO strings from an injected `now()` |

An allow-list means a future level field (say, a second reference) never leaks in by default. `levelHash` is FNV-1a 32-bit (hex) over the canonical JSON of the same allow-list taken from the current source level, so a hint rewording does not say "the original level has changed". Pure string maths, no `crypto.subtle` (async, browser-only). The scenario must pass `parseLevelSpec` when read.

**Writes.** The store takes an injected `SandboxStorage` (`getItem`, `setItem`, `removeItem`, `length`, `key(i)`), declared in `src/sandbox/`, never `StorageLike` from progress. For a change: check the caps (§7); write the save key; then write the index. If the save write throws (quota or blocked), stop: the old value is still there, the index is unchanged, and the failure is returned for the player to see. If the index write fails after it, the next load repairs the index from the keys (below). The store only ever calls `setItem`/`removeItem` on keys starting `bridge-game.sandbox.`; it never calls `clear()` and never touches another key, even to make room.

**Reading and isolation.**
- A save key that fails to parse is listed as "can't be read", kept byte for byte, never rewritten or removed except when you delete it.
- A save with `version` above the supported one is listed as "made by a newer version": read-only, never overwritten or removed automatically.
- An unreadable index is copied to `bridge-game.sandbox.index.corrupt` and rebuilt by scanning keys with the save prefix. An index with a newer version makes the whole sandbox store read-only for this version (no writes at all).
- One bad save never stops the others listing or opening.

Older versions upgrade on read (none yet). The legacy sandbox record stays in `bridge-game.progress` and is not migrated.

## 7. Measured storage caps (slice (a) criteria; the owner approves)

**How measured.** A throwaway script (`npx tsx`, scratchpad, not committed) at 8247f9a. It filled a `Progress` over an in-memory storage: for each of the 13 levels in `ALL_LEVELS`, `recordResult` with 3 stars and its reference design (from `referenceOf`) as best, the same as last, 4 hints, plus a legacy sandbox design. Then it built a version-1 save (§6 fields) for the three largest references. All figures are characters of `JSON.stringify`.

| Measured | Characters |
|---|---|
| Full campaign save, 13 levels, best and last each set | **69,023** (about 5,300 per level) |
| Largest reference design (railway-truss, 78 members, 33 joints) | 4,906 (about 63 per member) |
| Largest allow-list scenario (heavy-river) | 1,184 (the full level JSON is 18,752; calibration is most of it) |
| Sandbox save: railway-truss / heavy-river / stone-viaduct | **5,862 / 3,931 / 6,161** |

**Budget.** About 5 MB per origin, counted as UTF-16, is about **2,500,000 characters** (keys and values). Estimates beyond the measured: your own designs may run to twice the reference size; the campaign may grow to about 30 levels; a corrupt copy can double it once.

| Proposed | Value | Reason |
|---|---|---|
| Per save | **25,000 characters** | About 4 times the largest measured save; about 380 members. A save over it is refused with the reason |
| All sandbox keys together | **500,000 characters** (about 1 MB) | About 80 typical saves, or 20 at the per-save limit |
| Number of saves | **100** | Keeps the list short and the index small |
| Left for everything else | about 2,000,000 characters | About 29 times today's campaign; 30 levels at twice the size with a corrupt copy is an estimated 640,000 |

The store tracks `chars` (key length plus value length) for each save in the index, and refuses a write that would pass a cap, before calling `setItem`. Caps protect the campaign; quota errors are still caught, since another site's data, private browsing or Safari can give less.

## 8. Construction rules (slice (a) model, slice (b) choices)

```ts
interface SandboxRules {
  spending: 'unlimited';               // only value in the first release
  materials: MaterialId[];             // fixed when the save is made
  vehicles: 'choice';                  // you choose; the default is the source level's
  vehicle?: VehicleChoice;             // the last one you picked, if any
}
```

1. **Spending.** The scenario keeps the source's finite `budget` (`parseLevelSpec` requires it), and `spending: 'unlimited'` says it is not a limit. Cost is still shown; the UI slice hides "/ budget" and "Over budget". No infinity, no `Number.MAX_SAFE_INTEGER`. Runs are not evaluated in either sandbox kind (`inSandbox`), so the budget never fails a run.
2. **Materials** (decision E): `source.materials ∪ DEFAULT_LEVEL.materials`, in `MATERIAL_IDS` order. Stone arch and Stone viaduct keep `masonry`; other remixes and the default sandbox do not get it. The game hands the editor a `LevelSpec` with `materials` set from the rules.
3. **Vehicle.** The source level's vehicles are the default (as `defaultChoice` already does); you may pick any `VEHICLE_CHOICES` entry. Alternative: lock to the source's vehicles. Recommended: choice, since the sandbox is for trying things.

## 9. Import check (slice (a))

`checkImport(design, scenario, rules)` returns `{ ok: true; design } | { ok: false; reason }` and runs before `restore()`, on every open and every starting design. It never changes the design. It checks:

1. Format: `parseDesign` rules (schema 1, unique joint and member IDs, finite positions, no self-member, known material).
2. Member ends name a design joint, a scenario anchor, or a bought pier slot.
3. `piers` are pier slot IDs of the scenario.
4. Every material is in `rules.materials` (so a Stone member can't enter a non-Stone remix).
5. It fits the geometry: joints inside `buildArea`, each member no longer than its material's `maxLength` (the editor's own tests at `editor.ts:302,392`).
6. Size: the serialised save is within the per-save cap.

The reason names the first failure in plain words ("Member m12 uses Stone, which this sandbox doesn't have"). A refused design leaves the original (campaign or save) untouched.

## 10. Lint and coverage (integration task changes the config)

Recommended: all of `src/sandbox/**` is browser-free and in the 90% tier; sandbox screens live in `src/ui/` (as all screens do) and stay in the general 80% tier. The integration task adds `'src/sandbox/**'` to `BROWSER_FREE` in `eslint.config.js` and `'src/sandbox/**': { lines: 90 }` to `vitest.config.ts`. Until then, slice (a) meets both by convention and its review checks it. Storage and time are injected, so nothing in `src/sandbox/` needs a browser global.

## 11. Module layout and dependency direction

```
src/ui/sandbox-*.ts  ->  src/game.ts  ->  src/sandbox/*  ->  src/core/*, src/levels/packs (data only)
                              \-> src/storage/campaign-view.ts (implements src/sandbox/campaign-view.ts)
```

`src/sandbox/` never imports `src/game.ts`, `src/ui`, `src/render`, `src/storage` or physics.

| Slice | Adds | Touches outside `src/sandbox/` |
|---|---|---|
| (a) logic | `save-format.ts` (types, parse, upgrade), `hash.ts`, `rules.ts`, `import-check.ts`, `store.ts` (index, caps, isolation), `session.ts` (the save to a `LevelSpec` plus rules, for the game) | none |
| Integration (Claude, after M20c2) | `SaveDestination`, `sandbox-save` place, `inSandbox`, `SandboxStore` built in `Game` with the same storage as `Progress`, `src/storage/campaign-view.ts`, lint and coverage config | `game.ts`, `level-title.ts`, `toolbar.ts`, `screens.ts`, `effects-frame.ts` (the "is sandbox" checks only) |
| (b) catalogue | `campaign-view.ts` (type), `catalogue.ts` (eligible levels: `stars >= 1` and open), `start-options.ts` (empty, road, best, last where `checkImport` passes) | none |
| UI (after M20a/b) | the screens | `src/ui/`, `app.ts`, CSS |

## 12. What each step re-tests

How I know: grep of `tests/` at 8247f9a. Files naming the sandbox: M6, M8, M12, M13, M18, M19, M20 and 4 integration tests. Files reading saves or `localStorage`: M6, M7, M8, M9, M13, M18, M19, M20. Files using browser history: M6 to M9, M20. No e2e file names the sandbox; `wf05-reload` reads saves.

| Layer | (a) | Integration | (b) | UI |
|---|---|---|---|---|
| lint, typecheck, `npm test`, trace | yes | yes | yes | yes |
| Slice's own criteria (`acceptance:logic` while planned) | yes | yes (its own criteria) | yes | yes |
| Earlier milestones (`--only`) | **none**: no existing file imports `src/sandbox/` | **M6, M7, M8, M9, M12, M13, M18, M19, M20** (union of the greps) | **none** (new sandbox files only) | **all browser milestones** (shared layout, §7) |
| Single-file size (AC-M14-27 spec) | one `build:single` to confirm no change (not imported) | yes: sandbox logic enters the bundle here (estimate 4 to 8 KB) | yes | yes, against the UI allowance |
| e2e | no | `wf05-reload` | no | yes, plus touch on iPad landscape |
| Determinism, lessons, `calibrate-check`, M14 exact baselines | no (no physics or level change) | no | no | no |
| Campaign-protection tests (Claude) | storage guard and import guard | routing tests | guards re-run in `npm test` | full workflow with before-and-after campaign values |

## 13. Guards (whichever option)

- No write, remove or clear of `bridge-game.progress`, `.corrupt` or `bridge-game.guide` from sandbox code or a sandbox session; the legacy `'sandbox'` record unchanged.
- Older saves still load: `bridge-game.progress` v1 is untouched; the sandbox store has its own version.
- No bundled solution ever stands in for a missing best or last.
- No physics change; levels 9 and 10 designs never appear in a document or fixture text (reference designs used here stayed in the scratchpad).
- Size limit (`tests/fixtures/m14d/size-baseline.json`) checked at each step.

## 14. Decisions for you

1. Destination type as §3. Recommended: yes.
2. Place kind `{ kind: 'sandbox-save'; saveId }`, level ID `sandbox:<saveId>`, `inSandbox` helper. Recommended: yes.
3. Accessor: (A) sandbox-owned interface with a game adapter, or (B) direct `Progress`. Recommended: A.
4. Storage: (A) index plus one key per save, or (B) one document. Recommended: A.
5. Caps: 25,000 characters per save, 500,000 in all, 100 saves. Recommended: yes (alternative: 1,000,000 in all).
6. Vehicle: (a) your choice, source default, or (b) locked to the source. Recommended: a.
7. Lint and coverage on all of `src/sandbox/**`, screens in `src/ui/`. Recommended: yes.

## Open questions

- A campaign `last` design with `origin: 'solution'` (you loaded the answer): offer it as "last", or treat it as unavailable? Recommended: unavailable, as it is the bundled solution in all but name.
- Should you be able to delete a "newer version" save from this version? Recommended: yes, only by an explicit delete.

## Also noticed

- `Editor.restore()` emits, so `enter()` saves a restored design at once and its "start empty" fallback almost never runs: worth a line in the save-resilience criteria.
- Two tabs editing one save: last write wins. Not addressed in the first release.
