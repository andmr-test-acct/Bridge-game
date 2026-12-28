# The finish flag on passed levels: the Codex prompt

Decided by the user, 2026-12-28: a faint finish flag (design option B, 44 x 34 px) on the First bridges cards you've passed, with help or without. Pasting the prompt is the user's approval of the criterion, its test and the size change in it.

```
Read AGENTS.md first. A small change: a faint finish flag on the level cards of the First bridges levels you've passed.

Create codex/pass-flag from origin/claude/modest-pasteur-46ep1k, then merge origin/main if it has moved.

Read only: AC-M18-64 in docs/acceptance/M18-real-bridges.md (its last revision, 2026-12-28, is this task; the flag's SVG is there).

First add the test for that revision to tests/acceptance/m18/m18c-pictures.spec.ts (keep AC-M18-64 in its title) and show it fails for the right reason. Then build it, mainly in src/ui/level-select.ts and its styles.

I approve one other test change, and only if the flag needs it: in tests/acceptance/m18/size-m18c.spec.ts and AC-M18-63, raise the growth allowance from 17,000 to 18,500 bytes, marked "*Revised 2026-12-28 (the finish flag)*". The overall limit stays 580,000.

Don't change any other criterion or acceptance test, physics, materials, level files or tests/milestones.json. If one looks wrong, stop and ask.

Run the checks in AGENTS.md, and the acceptance tests for M18, M20 and M23. Report the single file's size before and after. No pull request.

Finish with: branch, full commit ID, pushed or not, counts of tests run, passed and failed, and any question for me.
```
