# Older tests S10 changes

**PR A (AC-S10-01 to 06): none, so there's no patch.** Checked 2026-12-29 against a throwaway build of the slice (the criteria's trial
patch with Strong at 0.2): the unit and integration tests and the logic tests of M5, M7, M9, S3, S4, S5, S8, S9, S13, S14, S15 and
S16 pass unchanged. Their browser tests weren't run: PR A changes no screen.

**PR B (not written yet):** the criteria list `s05/access.spec.ts` (Tab order), `s09/access.spec.ts` (Tab order) and `s09/room.spec.ts`
(the chooser's list). Its test writer adds the patch here.

**If M18d1 (PR #179) merges first:** its Cable-stayed level joins F1 and F2 by itself (the fixtures read every level).
