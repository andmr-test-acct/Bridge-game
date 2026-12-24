// Compare the fingerprints: node det-run.cjs chromium|self <out.json>. "self" is whatever engine runs this file (Node or Bun).
const fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/det.js', 'utf8');
(async () => {
  let text, name;
  if (process.argv[2] === 'chromium') {
    const { chromium } = require('playwright');
    const b = await chromium.launch();
    const p = await b.newPage();
    name = 'chromium ' + b.version();
    await p.setContent('<!doctype html>');
    await p.addScriptTag({ content: code });
    text = await p.evaluate(() => window.__hashes());
    await b.close();
  } else {
    (0, eval)(code);
    text = globalThis.__hashes();
    name = typeof Bun !== 'undefined' ? 'bun ' + Bun.version + ' (JavaScriptCore)' : 'node ' + process.version;
  }
  fs.writeFileSync(process.argv[3], text);
  console.log(name, Object.keys(JSON.parse(text)).length, 'runs');
})();
