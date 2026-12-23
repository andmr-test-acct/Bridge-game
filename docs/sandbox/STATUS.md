# Sandbox handoff

**2026-12-23 · S1 slice (b) tests · Awaiting Claude's review and user approval**

| Revision | SHA or branch |
|---|---|
| Branch | `codex/sb-b-tests` |
| Starting origin/main, PR #111 merged | `41e0df00c057311f2319e59aed4b9bb0d7f91203` |
| User-approved AC-S1-09 to 23, rechecked by Claude | `721c4f028da78cc4285f907e33c5964baf0b5178` |
| Empty entry points only, separate stub commit | `6968ac86e20e96e5052fde1b33d135fdd501f067` |
| Last test change and tested revision | `26f9310035a4c93c36ec7b933b74bab061bb52c4` |

The handoff commit adds documentation only. Review the full pushed SHA in the session summary. Slice (a) remains built and gated. The [criteria](../acceptance/S1-sandbox.md) and [decisions](decisions.md) are approved. The new tests have not been approved.

**For Claude** — M22's `src/sandbox/campaign-view.ts` is absent from this main. Neither the type nor the adapter was recreated. Only the tests' inferred fake supplies the five reads. Before stubbing, both test files failed to load the missing catalogue and start-options modules and zero tests ran. Both stub functions take an unknown view and return undefined. Replace those signatures with M22's type in the build after M21 and M22 merge.

## Evidence at the tested revision

Node v24.22.3, npm ci. Scope since #111 was two empty entry points and five S1 test and fixture files. No earlier milestone reads them. No registry change or M2 run.

| Command | Run | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| `npm run acceptance:logic -- tests/acceptance/s01/` | 306 | 262 | 44 | 0 |
| `BRIDGE_FAST_FAIL=1 npx playwright test tests/acceptance/s01/ --project acceptance` | 2 | 2 | 0 | 0 |

Every new failure was an assertion. No import, collection or setup failures remained. The first missing result stops each test before its later checks. The runner's `mentionsCriteria` found all five IDs in their files and `builtPattern` matched all 44 distinct titles.

| ID | Failed | First assertion and subsequent checks |
|---|---:|---|
| AC-S1-09 | 3 | Catalogue returned undefined instead of the empty, filtered or complete ordered list. |
| AC-S1-10 | 9 | Five expected catalogue rows or an empty list before testing changes, selection and forbidden reads. Four expected a refusal for an outsider and got undefined. |
| AC-S1-11 | 4 | Expected a successful choices request before checking fresh Empty, the two hand-counted decks and a blocked intermediate joint. Only Road should fail in the last case. |
| AC-S1-12 | 7 | Expected a successful choices request before comparing absent, equal or distinct Best and Last and mutating each in isolation. |
| AC-S1-13 | 21 | Expected a successful choices request even with unusable individual candidates. Fourteen cases check first faults for either slot, one the Stone union, four the store inputs and two deferred size checks. The real store must refuse 25,001 characters and still accept 25,000 at s10 with a shorter name. |

The existing 256 slice (a) logic tests and six guards still pass. The existing two build tests check a non-empty file within 430,000 bytes (395,071 here). No UI tests added. In a throwaway archive of the tested SHA, `npm run acceptance:logic -- tests/acceptance/s01/guards.test.ts` ran six, four passed, two failed, none skipped. The import guard identified `catalogue.ts: imports ../storage/progress` and the storage guard reported two `setItem("outside-test")` calls in its memory harness. Neither violation entered the branch.

Lint and trace passed (`npm run lint`, `npm run trace`). Trace found 13 of 22 automated S1 criteria, with the nine browser criteria and one manual criterion reserved for the UI. `npm run typecheck` passed after allowing the tsx pipe. It skips s01 while S1 is in progress. `node_modules/.bin/tsc -p .test-cache/tsconfig.s01.json` passed separately. The temporary config extends `../tsconfig.json` and includes `../tests/acceptance/s01/*.ts` and `../src/**/*.d.ts`.

The first `npm test` ran 778, with 769 passes, nine failures and none skipped. The environment blocked child processes and local listeners (`EPERM` in probe and static-server tests, missing CLI output in calibrate-check). With those permissions available, `npm run test:frozen -- test` on the same SHA ran 778, all passed, none skipped. No test or config changes.

Separate in-memory checks with the existing store and editor confirmed the boundary fixtures. A 23,957-character design gave “This save exceeds the 25,000 character limit.” with a 40-character name and then saved as s10 at exactly 25,000 including the key with 39. The narrowed build area gave “Outside the build area”.

## Cost and next step

- Local checks took about five minutes including retries.
- About two minutes went on the restricted run.
- No CI or PR.
- Slowest new failure was the full catalogue at 10 ms.
- Run S1 directly and check its types separately until the gate includes it.

No open product questions. Claude reviews the exact pushed SHA. Resolve any must-fix findings here, then await recheck, user approval and merge. Use the [build prompt](S1-b-build-prompt.md) only after the approved tests, M21 and M22 merge. Q2 allows zero growth for (b), 12,000 bytes for the later UI and 430,000 overall. Keep UI tests and UI build separate, also waiting for M20b.
