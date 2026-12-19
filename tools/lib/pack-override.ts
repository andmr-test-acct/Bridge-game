// Test only (M18a1, AC-M18-07): lets a test give the command-line tools an extra pack. When the environment variable
// BRIDGE_PACK_OVERRIDES names a JSON file of the form { "<pack id>": [raw level, …] }, it is put on
// globalThis.__bridgePackOverrides, which src/levels/packs.ts reads when it loads (the same route as the browser tests'
// init script and the Vitest fixture pack). Nothing here is in any build. Import this module before src/levels/packs.
import fs from 'node:fs';

const file = process.env.BRIDGE_PACK_OVERRIDES;
if (file) (globalThis as { __bridgePackOverrides?: unknown }).__bridgePackOverrides = JSON.parse(fs.readFileSync(file, 'utf8'));
