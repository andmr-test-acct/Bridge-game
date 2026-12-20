// The world pack's lesson checks and restricted runs (M18a1; the rows arrive with its levels). The main pack's tables stay in
// src/validation/lessons.ts and restricted.ts; `lessonsFor` and `runsFor` look in both.
import type { RestrictedRunId } from '../../core/level';
import type { LessonCheck } from '../../validation/lessons';

// The Stone arch has no lesson check and no restricted run (M18a2, AC-M18-13): it teaches "stone is weak when pulled" through its
// wrong attempt and card. Its restricted-run row is empty, as First crossing's is; it has no lesson row at all.
export const WORLD_LESSONS: Record<string, LessonCheck[]> = {};
export const WORLD_RESTRICTED_RUNS: Record<string, RestrictedRunId[]> = { 'stone-arch': [] };
