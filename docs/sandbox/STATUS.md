# Sandbox handoff

**2026-12-24 · S2 Sandbox screen · Criteria for Claude’s recheck on codex/s2-criteria**

| Revision | SHA |
|---|---|
| Criteria branch base | `daecc8ddd448d3bd1b6de9ef5325a5f146a81c9a` |
| Reviewed draft | `4f7051dd009a9f999d79c7293f6d56d2ce05d245` |
| Claude’s review 1 and the owner’s decisions | `97229ce0d0c5ef1b9eb4b70867e69f85d29f662a` |
| Last criteria revision | `36262b666cb3bffb474722026765dd25066128e4` |

The last commit updates this handoff. The session summary gives the pushed SHA. Documents only. No PR or tests.

## Decisions and follow-up

All design questions are settled. [S2 criteria](../acceptance/S2-sandbox-screen.md) now cover direct navigation without browser history, the Claude app on iPad, plain S1 level buttons, quieter row actions, fixed Free build text, Enter and a 3,000-byte allowance. Six earlier criteria need revisions. Keep the picture criterion intact.

The provisional inventory matches origin/main after #123 (`263f280d38bf16570e41e1b76a728ec5dc65e342`) and #124’s draft head at the decisions SHA. Recount on origin/main once #124 merges, including any new iPad regression title. Current totals are 38 main-lane and 40 S1 titles in 38 files. Show the list to the coordinator before approval.

Claude rechecks the revised draft before owner approval. In the tests phase the shared openFreeBuild helper and compatible route changes can land early in a tests-only PR. Keep UI-dependent changes with the build. Claude owns the campaign check. Wait for the new-player play-test findings before building and coordinate src/game.ts and src/app.ts with the main lane at build start. Keep the S1 laptop and real iPad follow-up, including VoiceOver and the on-screen keyboard.
