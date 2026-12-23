# Sandbox integration: questions (2026-12-23)

The draft criteria are in [../acceptance/M22-sandbox-integration.md](../acceptance/M22-sandbox-integration.md), 8 of them, written to the recommended options. "Tried" means a throwaway version, not in the repository. You can answer in one line, for example "all recommended, but 5 (b)".

**Q1. What number does it get?**
- **(a) Recommended: M22,** a Claude-owned milestone, as M21 is. It has its own status in CI, and the sandbox team's S1 file stays theirs. The README's "M22+ Post-MVP" row would become "M23+".
- (b) A Claude-owned section of S1. It keeps the sandbox in one file, but two teams would then edit the same criteria, tests folder and status.

**Q2. When is it built?**
- **(a) Recommended: after M20b and M21 both merge.** M21 changes the same saving code and defines what a damaged design is, which this change reuses. The tests can be written now.
- (b) After M20b, before M21. Slice (b) needs both anyway, so this saves little, and M21's build would have to redo part of it.

**Q3. Who makes the two small additions in `src/sandbox/`?** The game needs the `CampaignView` type, which slice (b) was going to add later. It also needs a save's name when one opens, which the store doesn't return.
- **(a) Recommended: Claude, in this change.** They are one type and one extra field. The sandbox team is told, and slice (b) starts from them.
- (b) The sandbox team, in a small change of its own first. It keeps the folder theirs, but adds a round of build and review before this can start.

**Q4. A sandbox save can't be opened or written. Where does the player see why?** Nobody can open one until the sandbox screens are built.
- **(a) Recommended:** this change keeps the reason ready, and the sandbox screens show it. **Their criteria must then include it.** M21's approved notice doesn't change.
- (b) Add a row to M21's notice now. The message would be in place from the start, but it reopens AC-M21-07 for something nobody can reach yet.

**Q5. How much may the single file grow?** The store enters the game here. Tried: **12,388 bytes** more, where the architecture note guessed 4 to 8 KB.
- **(a) Recommended: at most 13,500 more, and 414,000 in all.** The totals in earlier slices' size tests go up to match. The overall limit stays 430,000 for now.
- (b) Ask the sandbox team to shrink the store first. About 10,800 bytes are the store and its checks. I haven't tried how much could go.

*Coming next, not needed today:* the 430,000 limit looks too low for all that's planned. M20a's estimate has the rest of M18 adding about 23,500 to 28,500 bytes. On top of this change that gives **about 436,000 to 441,000**, before any sandbox screens. I'd settle it when M18c or the sandbox screens are planned, whichever is first.

**Q6. May AC-S1-08 get a dated note?** It says the single file grows by 0 bytes, and its test compares every later build with 395,071. That can't hold once the game uses the store.
- **(a) Recommended:** yes: "*Revised (date) (M22; the user agreed): this held for slice (a), and was checked when it merged. Later slices have their own size limits.*" The growth check goes, and the 430,000 check stays.
- (b) Keep it, and update its number at every merge. The test would then only repeat the last measurement.

**This one is needed sooner than the rest.** PR #107 makes AC-S1-08 a blocking check. The M20b build is already 397,363 bytes, so once both are on `main`, the check fails whichever merges first.

## For the sandbox team (no answer needed)
- **The budget still shows** in a sandbox save ("$4,050 left", "Over budget by…") until the sandbox screens hide it (Arch §8).
- **Every edit reads and checks every save.** Tried with 75 large saves (about 446,000 characters): about 4 ms an edit in Node on this machine. An iPad will be slower, so measure it there with the screens.
- **A bridge that began as the loaded solution** isn't offered as your last design, even after you've changed it. The mark stays until the bridge is empty.
