# Message for the M18a2 build chat (2026-12-19; both planning chats, consolidated)

Two planning chats revised M18a2 after the user's play-test: the stone look and the Stone arch's difficulty. Everything is on `claude/gallant-goldberg-0pilmn`, which already contains `claude/jolly-fermat-zvck5w`. **Merge `origin/claude/gallant-goldberg-0pilmn` into your branch first.** The criteria are in `docs/acceptance/M18-real-bridges.md` (each change is marked "Revised 2026-12-19"). The exact values are in `docs/PLANNING-SESSION.md` → "Start here" (Stone arch) and `docs/design/m18a2-stone-look.md` §6 (stone look).

**A. The stone look (the user's decision): Direction B, cream guide.**
- Direction B (irregular courses), with the cream stone guide `#f6f0e2`. The guide core stays 3 px for all materials. Spec: the design note §6, plus the M18a2 conventions and AC-M18-11.
- You may revise the approved tests that pin the old look numbers (the user agreed). Mark each change "// M18a2 revision":
  - `tests/acceptance/m18/stone-look.test.ts`
  - `stone-look.spec.ts`: change only the colour, mortar and guide-colour assertions. **Keep the new stone legend tests** (`analysis-legend-stone`), which the Stone arch work added.
  - `stone-material.test.ts`
  - `tests/unit/render/stone-mortar.test.ts`: a rewrite, covering the block-length table and the joint positions. For example, a 4 m member at 40 px/m gives 7 joints.
  - the comment in `tests/support/hook-m18a2.ts`
- Values in `src`:
  - `src/core/materials.ts`: colour `#aca69c`.
  - `src/render/looks.ts`: fill `#aca69c`; a new detail role, dark `#948e84`; mortar `#3d3830`; highlight `#c9c4ba`; the stone guide colour exception `#f6f0e2`.
  - `src/render/structure-draw.ts`:
    - full-width 2 px joints
    - the BLOCK table
    - the stop and 8 px skip rules
    - tint alternation
    - Force Analysis overlays at 0.4 and 0.14 alpha
- Re-run the stone-look criteria and `--only M14` for the looks.

**B. The Stone arch, made easier.**
Apply the nine items under "Stone arch difficulty" in "Start here":
1. The new level file is `tests/fixtures/m18/stone-arch-draft.json`. It has:
   - ledges at −2 m
   - `gridSpacing` 0.25
   - a build area up to y 0.75, so a slight hump in the road is allowed
   - the $3,111 reference
   - budget $4,050, ★★ $3,470 and ★★★ $2,890, with calibration 2759
   - the new level note and hints 1 and 2
2. The eight known designs: copy `tests/fixtures/m18/known-designs-stone-arch.json` over `tests/fixtures/known-designs/stone-arch.json`.
3. The snap opens at the level's `gridSpacing` (1, 0.5 or 0.25; anything else opens at 1 m).
4. The `mechanism` rule gets a `'stone'` variant, with the stone-fill sentence. The stone-pulled card gets pull wording 2.
5. The Force Analysis legend gets a stone line, `analysis-legend-stone`.
6. On every level, while a hint's guide is on, the line "The guide is now drawn on the canvas." (`hint-guide-on`) shows under the button. The button text stays "Show guide" / "Hide guide".
7. Size (see C).
8. Confirm the suspected `considerStart` bug in `src/validation/optimiser.ts`: it keeps any passing start without comparing costs. If it is real, fix it with a test.
9. Use the re-recorded world determinism hashes.
- Run these:
  - `npm run test:acceptance -- --ids AC-M18-10,AC-M18-11,AC-M18-12,AC-M18-13,AC-M18-14`
  - the new `hint-guide-line.spec.ts` and `stone-arch-grid.test.ts`
  - the M8 hint tests
- The touch drag that should be accepted at (1.25, 0.5) has not been checked yet. Confirm it once it's built.

**C. Size (settled by the user, 2026-12-19).** One target now covers both pieces of work: **`size-m18a2.spec.ts` at most 321,000 bytes** (it was 319,000). Direction B measured +473 bytes (318,830 to 319,303). The Stone arch changes are estimated at +0.55 to 0.75 KB, which would leave about 1 KB spare. M18a1's old `size.spec.ts` (315,000) will fail: change it or remove it. Report the real byte total and each delta (look, Stone arch).

**Report back:** what passes and what doesn't, the byte figures, and whether the `considerStart` fault was real.
