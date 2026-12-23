import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { compactLevelJson } from './tools/lib/strip-calibration';

// Build modes (REQUIREMENTS §14.3):
//   vite build                -> dist/                        production site, no test hook
//   vite build --mode single  -> dist-single/bridge-game.html one self-contained file, no test hook
//   vite build --mode test    -> dist-test/                   site with window.__bridgeTest
//   vite (dev server)         -> test hook enabled for local debugging

/** Rename the single-file output from index.html to bridge-game.html. */
function renameSingleFile(outDir: string): Plugin {
  return {
    name: 'bridge:rename-single-file',
    apply: 'build',
    closeBundle() {
      const from = path.resolve(outDir, 'index.html');
      if (fs.existsSync(from)) fs.renameSync(from, path.resolve(outDir, 'bridge-game.html'));
    },
  };
}

/**
 * Drop each bundled level's `calibration` block (about 56 KB the game never reads) from the production and single-file builds,
 * and write its `reference` in the compact form (M18a1, AC-M18-08; `expandReference` reads it). Level files in sub-folders
 * of src/levels (a pack's folder) are covered too.
 * Not the test build (some browser tests may read what the bundle holds) and not the dev server. Vitest uses vitest.config.ts,
 * so tests and tools keep reading the full source files. `enforce: 'pre'` runs this before Vite's own JSON-to-module step.
 */
function stripLevelCalibration(): Plugin {
  const levelFile = /[\\/]src[\\/]levels[\\/](?:[^\\/]+[\\/])*[^\\/]+\.json$/;
  return {
    name: 'bridge:strip-level-calibration',
    apply: (_config, env) => env.command === 'build' && env.mode !== 'test',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0];
      if (!levelFile.test(file)) return null;
      return { code: compactLevelJson(code), map: null };
    },
  };
}

/** index.html's comments, line breaks and indentation ship as written, so drop them before the script is inlined (M19b2, AC-M19-21). */
const compactHtml: Plugin = {
  name: 'bridge:compact-html',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/\/\*.*?\*\/|\n\s*/g, '') },
};

export default defineConfig(({ command, mode }) => {
  const single = mode === 'single';
  const outDir = single ? 'dist-single' : mode === 'test' ? 'dist-test' : 'dist';
  return {
    // Relative asset paths so the same build works from file://, localhost and a Pages subpath.
    base: './',
    define: {
      __BRIDGE_TEST_HOOK__: JSON.stringify(command === 'serve' || mode === 'test'),
    },
    build: {
      outDir,
      emptyOutDir: true,
      target: 'es2022',
    },
    plugins: [compactHtml, stripLevelCalibration(), ...(single ? [viteSingleFile({ removeViteModuleLoader: true }), renameSingleFile(outDir)] : [])],
  };
});
