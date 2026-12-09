// Frame-time statistics for the test hook (M14d, AC-M14-26). DOM-free.
export interface FrameStats {
  count: number;
  meanMs: number;
  p95Ms: number;
  maxMs: number;
}

export interface FrameStatsInfo {
  frames: FrameStats;
  intervals: FrameStats;
  rebuilds: { count: number; maxMs: number };
  cache: { state: 'valid' | 'stale' | 'off'; width: number; height: number };
}

/** Count, mean, 95th percentile (nearest rank: the sorted value at index ceil(0.95 n) - 1) and maximum; all 0 with no samples. */
export function frameStatsOf(samples: number[]): FrameStats {
  const n = samples.length;
  if (n === 0) return { count: 0, meanMs: 0, p95Ms: 0, maxMs: 0 };
  const sorted = [...samples].sort((a, b) => a - b);
  let sum = 0;
  for (const s of samples) sum += s;
  return { count: n, meanMs: sum / n, p95Ms: sorted[Math.ceil(0.95 * n) - 1], maxMs: sorted[n - 1] };
}

/** Collects what the app measures: each drawn frame's script time, the gaps between frame starts, and the cache rebuilds. */
export class FrameRecorder {
  private times: number[] = [];
  private gaps: number[] = [];
  private lastStart: number | null = null;
  private rebuilds: number[] = [];

  frame(startMs: number, endMs: number): void {
    this.times.push(endMs - startMs);
    if (this.lastStart !== null) this.gaps.push(startMs - this.lastStart);
    this.lastStart = startMs;
  }
  rebuild(ms: number): void {
    this.rebuilds.push(ms);
  }
  reset(): void {
    this.times = [];
    this.gaps = [];
    this.lastStart = null;
    this.rebuilds = [];
  }
  report(): { frames: FrameStats; intervals: FrameStats; rebuilds: { count: number; maxMs: number } } {
    return {
      frames: frameStatsOf(this.times),
      intervals: frameStatsOf(this.gaps),
      rebuilds: { count: this.rebuilds.length, maxMs: this.rebuilds.length ? Math.max(...this.rebuilds) : 0 },
    };
  }
}
