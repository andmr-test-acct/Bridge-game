// Drops a level's top-level `calibration` block (the optimiser's stored result) from its JSON text. The game never reads it,
// so the production and single-file builds strip it (vite.config.ts); tools and tests read the source files, which keep it.

/** The level's JSON without its `calibration` key; every other key keeps its value and order. Anything that isn't a JSON object is returned as it came. */
export function stripCalibration(json: string): string {
  let level: unknown;
  try {
    level = JSON.parse(json);
  } catch {
    return json;
  }
  if (typeof level !== 'object' || level === null || Array.isArray(level) || !('calibration' in level)) return json;
  const { calibration: _calibration, ...rest } = level as Record<string, unknown>;
  return JSON.stringify(rest);
}
