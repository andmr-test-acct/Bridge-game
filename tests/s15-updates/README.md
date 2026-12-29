# S15 build only

From the repository root run `git apply --check tests/s15-updates/earlier-tests.patch` and then `git apply tests/s15-updates/earlier-tests.patch`. Run S4, S6, S7, S12, S14 and S15 after building.

- AC-S4-02 checks five shelf choices ahead of saves.
- AC-S6-02 checks row order, the ready-made tag and the new empty line. With two saves the picture log now has seven entries. Use the bridge IDs starter, humps, low, legs and towers in getSandboxPictures().drawn. Preserve one drawing per frame and redraw only the edited save.
- S7 checks the leave actions without requiring the former sentence. S12 and S14 have no single-row or exact shelf assumptions to change.

Approved criteria revisions dated 2026-12-29 apply from the S15 build. No earlier test changes apply during the tests phase.
