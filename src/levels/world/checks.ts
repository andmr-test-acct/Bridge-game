// The world pack's lesson checks and restricted runs (M18a1; the rows arrive with its levels). The main pack's tables stay in
// src/validation/lessons.ts and restricted.ts; `lessonsFor` and `runsFor` look in both.
import type { RestrictedRunId } from '../../core/level';
import type { LessonCheck } from '../../validation/lessons';

// The Stone arch has no lesson check and no restricted run (M18a2, AC-M18-13): it teaches "stone is weak when pulled" through its
// wrong attempt and card. Its restricted-run row is empty, as First crossing's is; it has no lesson row at all.
// The Stone viaduct (M18b1, AC-M18-19): both rows hold at 24 m, because the stored restricted runs find no design (by step count).
export const WORLD_LESSONS: Record<string, LessonCheck[]> = {
  'stone-viaduct': [
    { lesson: 'Short arches need piers', kind: 'matters', with: 'level', without: 'pier-without', dearer: 'without' },
    { lesson: 'One pier is not enough', kind: 'matters', with: 'level', without: 'one-pier', dearer: 'without' },
  ],
  cantilever: [{ lesson: 'Reach out from the piers', kind: 'matters', with: 'level', without: 'pier-without', dearer: 'without' }],
  suspension: [{ lesson: 'Hang the road from a cable', kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' }],
  'cable-stayed': [{ lesson: 'Hang the road from the towers', kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' }],
  'tied-arch': [{ lesson: 'On soft ground, tie the arch (soil against rock)', kind: 'matters', with: 'level', without: 'rock-anchors', dearer: 'with' }],
};
// The Railway truss (M18b2, AC-M18-25) has no lesson row and no restricted run: its wrong attempt and card carry its lesson.
export const WORLD_RESTRICTED_RUNS: Record<string, RestrictedRunId[]> = { cantilever: ['pier-without'], suspension: ['no-cable'], 'cable-stayed': ['no-cable'], 'stone-arch': [], 'stone-viaduct': ['pier-without', 'one-pier'], 'tied-arch': ['rock-anchors'] };
