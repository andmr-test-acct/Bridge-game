# Sandbox handoff

**2026-12-25 · S2 BUILD · `codex/s2-build` · Claude review**

| Revision | SHA |
|---|---|
| Approved Step 2 tests | `317ce8fe7b588f6b91e29ff4760696fe35894102` |
| Original S2 base | `360f5c532ead07a2c8d68a51f01f9b682b6c592e` |
| Current merge base with M23 (#127) | `459eccc63147f316495d6d4da7e6aeecfeae62a3` |
| Pushed and tested implementation | `dd03be048a1828df08428a1fd50fcea510c44489` |

The opening leads to Sandbox, which offers Free build, a chooser for cleared levels and the saved remixes. On-screen Back, Cancel and Menu change the screen directly. Browser history follows these routes when available. Deleting a save restores focus to its neighbour or Free build. S2 stays in progress and runs in CI group E. M23 stays in group F.

The approved AC-S1-22 change clips control and text rectangles against every scrolling ancestor for the specified visibility checks. The wrapping assertions stay as written. The four viewport cases failed before text clipping and passed after it. Their four long-label wrapping cases passed as well, before and after the M23 merge.

M23 brought the clean base to 445,624 bytes. S2 measures 448,591 bytes with Node v24.22.3, an increase of 2,967 bytes. AC-S2-08 uses the new merge base. The M23 fixes have merged, so AC-M23-31 keeps the feature markers and overall size limit under TESTING §6.

## Verification

The merged implementation passed lint, typecheck, trace and all 35 focused browser cases. The full CI-mode acceptance run took 60m 08s.

| Suite | Result |
|---|---|
| S2 | 23 browser tests passed. |
| S1 | 313 logic and 92 browser tests passed. AC-S1-21 waits for First crossing before opening the chooser. The existing campaign test is still Claude’s task. |
| M22 | 87 logic and 14 browser tests passed. |
| M20 | 75 logic and 192 browser tests passed in the full run. Three AC-M20-21 cases measured 7 px under Test against 8 px required, also on the unmodified merge base. |
| M23 | 131 logic and 62 browser tests passed. The failures were in badge timing, demo playback, Help startup and celebration timing. |
| M2 | 12 browser tests passed. The nested unit and integration command passed 838 of 839 cases and exited 1 after a probe hit its 3-second subprocess timeout. All three probe cases passed in isolation. The acceptance worker also timed out reporting its result. |

All six timing cases selected for a one-worker rerun passed on the branch. On the base, AC-M23-26 still found the celebration missing at 2.2 seconds. The other five cases passed. The first run’s M20 double-tap, layout and toolbar failures and M23 badge-delay failure did not reproduce on the branch.

The coverage run before the M23 merge timed out after 120 seconds on the optimiser case with the pier fixed as not bought. GitHub Actions were not run from this branch.

## What remains

Claude reviews the pushed implementation and adds the chooser step to AC-S1-21. AC-S2-07 still needs the laptop, real landscape iPad and Claude app checks. If main moves again before review, measure the new base and refresh AC-S2-08.
