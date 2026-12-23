# Sandbox handoff

**2026-12-23 · S1 slice (b) and UI · Draft awaiting Claude's recheck and user approval**

| Revision | SHA or branch |
|---|---|
| Branch | `codex/sb-bu-criteria` |
| Starting origin/main, including #107 and #108 | `bfda46016a862a43cfc16cb4e8bf366cb50c416a` |
| Last criteria commit | `8750eca5f11a728f166cb39cb36bb8dc8c89607b` |
| Approved slice (a) | Criteria `df855bb` with AC-S1-08 revisions, tests `5c59056` plus Claude's guards, build `0ab9dda` merged in #107 |
| Approved (b) and UI criteria SHA | Pending recheck and user approval |

The following handoff commit changes only this status. Use the full pushed branch head supplied in the session summary for review.

## Decisions and scope

The user continued the trial. One planning session covers both slices. Each still has separate tests and build sessions. S1 is in progress. AC-S1-01 to 08 stay intact. Only the 430,000-byte overall check remains in AC-S1-08.

The [draft](../acceptance/S1-sandbox.md) adds AC-S1-09 to 13 for the catalogue and starting designs and AC-S1-14 to 23 for the browser and manual journey. M22's approved criteria merged in #108. Its build supplies the campaign view, named saves, routing and reasons in `Game.sandboxMessage`. Slice (b) builds after M21 and M22 merge. The UI follows those builds, slice (b) and M20b.

Read the merged store and checked the opening, toolbar, editor, pack data and M20b criteria on its build branch. Documentation only. No tests or builds run, no PR. No campaign or guide data touched.

## Review 1 and next step

Claude reviewed `1190aa453ed6283b42f81550bfa81537eb5f9398` with no must-fix items. The review and answers are on `claude/modest-babbage-mbzc29` at `8608007546e8d82efa43e2fbaee67bacf7c1da5b` in `docs/sandbox/reviews/sb-bu-criteria-review-1.md` and `docs/sandbox/decisions.md`.

The user chose A on all five questions and kept the UI as one slice of ten criteria. The draft records the approved hooks, 0 bytes of growth for (b), 12,000 for the UI and 430,000 overall, Remixes beside Sandbox, Road on world copies, automatic saves and confirmed deletion. No questions remain open.

- SF2 — Proposed dated notes and unchanged contracts are listed in the UI section. Claude adds the notes to the earlier files after approval.
- SF3 — Claude writes the browser campaign-protection check in the UI tests phase. The sandbox team leaves it alone.
- The two decision blocks have distinct headings. The approved slice (a) criteria remain unchanged.

Claude rechecks the exact pushed SHA. The user then approves the draft before merge. Start the [slice (b) tests phase](S1-b-tests-prompt.md) after merge. No UI tests in that phase. Reserve laptop and real iPad landscape sign-off for the UI build.
