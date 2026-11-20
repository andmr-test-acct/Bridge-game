import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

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
    plugins: single ? [viteSingleFile({ removeViteModuleLoader: true }), renameSingleFile(outDir)] : [],
  };
});
