// The world pack's lesson checks and restricted runs (M18a1; the rows arrive with its levels). The main pack's tables stay in
// src/validation/lessons.ts and restricted.ts; `lessonsFor` and `runsFor` look in both.
import type { RestrictedRunId } from '../../core/level';
import type { LessonCheck } from '../../validation/lessons';

export const WORLD_LESSONS: Record<string, LessonCheck[]> = {};
export const WORLD_RESTRICTED_RUNS: Record<string, RestrictedRunId[]> = {};
