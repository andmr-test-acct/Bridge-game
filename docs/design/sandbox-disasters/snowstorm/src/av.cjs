const { chromium } = require('/home/user/Bridge-game/node_modules/@playwright/test');
(async () => {
  const b = await chromium.launch();
  const S = __dirname;
  for (const [name, ready] of [
    ['4a-avalanche-sliding', (g) => g.front > 12],
    ['4b-avalanche-at-rest', (g) => g.front > 29],
  ]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto('file://' + S + '/wt/dist-single/bridge-game.html');
    await p.getByTestId('menu-sandbox').click();
    await p.getByTestId('sandbox-destroy').click();
    await p.getByTestId('destroy-bridge').click();
    await p.getByTestId('destroy-shelf').getByRole('button', { name: /Two towers/ }).click();
    await p.getByTestId('destroy-extreme').filter({ visible: true }).click();
    await p.addStyleTag({ content: '[data-testid=destroy-card]{display:none!important}' });
    await p.evaluate(() => { window.__snow = { q: 1.0, depth: 0.46, slab: 0.5, at: 2.5, v: 6, left: -2 }; });
    await p.getByTestId('destroy-shake').filter({ visible: true }).click();
    await p.evaluate(() => {
      const fix = () => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode()); ) { const t = n.textContent
          .replace(/(Strong|Severe|Extreme) earthquake/, '$1 snowstorm').replace('Earthquake', 'Snowstorm')
          .replace(/Shake again|Shake it!/, 'Let it snow!').replace('Shaking stopped', 'Snow settled').replace('Shaking', 'Snowing');
          if (t !== n.textContent) n.textContent = t; } };
      fix(); new MutationObserver(fix).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    await p.waitForFunction(`(${ready})(window.__snow)`, null, { timeout: 40000, polling: 'raf' }).catch(async () => console.log('gave up', JSON.stringify(await p.evaluate(() => window.__snow))));
    console.log(name, JSON.stringify(await p.evaluate(() => window.__snow)));
    await p.screenshot({ path: `${S}/out/snow-${name}.jpg`, type: 'jpeg', quality: 72 });
    await p.close();
  }
  await b.close();
})();
