# Sandbox handoff

**2026-12-23 · S1 slice (b) and UI · Criteria drafted, awaiting Claude review and user decisions**

| Revision | SHA or branch |
|---|---|
| Branch | `codex/sb-bu-criteria` |
| Starting origin/main, including #107 and #108 | `bfda46016a862a43cfc16cb4e8bf366cb50c416a` |
| Last criteria commit | `97445699cad8ea2f88a367b03bbd5f361abe2f89` |
| Approved slice (a) | Criteria `df855bb` with AC-S1-08 revisions, tests `5c59056` plus Claude's guards, build `0ab9dda` merged in #107 |
| Approved (b) and UI criteria SHA | Pending review and user approval |

The following handoff commit changes only this status and the [next prompt](S1-b-tests-prompt.md). Use the full pushed branch head supplied in the session summary for review.

## Decisions and scope

The user continued the trial. One planning session covers both slices. Each still has separate tests and build sessions. S1 is in progress. AC-S1-01 to 08 stay intact. Only the 430,000-byte overall check remains in AC-S1-08.

The [draft](../acceptance/S1-sandbox.md) adds AC-S1-09 to 13 for the catalogue and starting designs and AC-S1-14 to 23 for the browser and manual journey. M22's approved criteria merged in #108. Its build supplies the campaign view, named saves, routing and reasons in `Game.sandboxMessage`. Slice (b) builds after M21 and M22 merge. The UI follows those builds, slice (b) and M20b.

Read the merged store and checked the opening, toolbar, editor, pack data and M20b criteria on its build branch. Documentation only. No tests or builds run, no PR. No campaign or guide data touched.

## Open questions and next step

1. Which UI files and shared hooks may the sandbox team edit?
2. What growth is allowed in each build? Check earlier size targets with Claude.
3. Separate Remixes entry or a chooser under Sandbox?
4. Allow Road on world copies?
5. Automatic saving alone or also Save a copy?

Options and recommendations are at the top of the draft. Claude reviews the exact handoff SHA. Resolve must-fix findings on this branch, get Claude's recheck and the user's decisions and approval, then merge before the [slice (b) tests phase](S1-b-tests-prompt.md). No UI tests in that phase. Reserve laptop and real iPad landscape sign-off for the UI build.
