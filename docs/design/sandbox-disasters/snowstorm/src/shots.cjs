const { chromium } = require('/home/user/Bridge-game/node_modules/@playwright/test');
(async () => {
  const b = await chromium.launch();
  const S = '/tmp/claude-0/s/760928863339/scratchpad/snow';
  const relabel = (p) => p.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) n.textContent = n.textContent
      .replace(/(Strong|Severe|Extreme) earthquake/, '$1 snowstorm').replace('Earthquake', 'Snowstorm')
      .replace(/Shake again|Shake it!/, 'Let it snow!').replace('Shaking stopped', 'Snow settled').replace('Shaking', 'Snowing');
  });
  for (const [name, bridge, strength, q, depth, slab, wait] of [
    ['1-strong-holds', null, 'strong', 0.25, 0.2, 0, 7000],
    ['2-severe-piling', null, 'severe', 1.5, 0.36, 0, 1900],
    ['3-severe-falls', null, 'severe', 1.5, 0.36, 0, 3700],
    ['4-extreme-avalanche', 'Two towers', 'extreme', 1.0, 0.46, 2.5, 10500],
  ]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    await p.goto('file://' + S + '/wt/dist-single/bridge-game.html');
    await p.getByTestId('menu-sandbox').click();
    await p.getByTestId('sandbox-destroy').click();
    if (bridge) {
      await p.getByTestId('destroy-bridge').click();
      await p.getByTestId('destroy-shelf').getByRole('button', { name: new RegExp(bridge) }).click();
    }
    if (strength !== 'severe') await p.getByTestId('destroy-' + strength).filter({ visible: true }).click();
    await p.evaluate(([q, depth, slab]) => { window.__snow = { q, depth, slab, left: -2 }; }, [q, depth, slab]);
    await p.getByTestId('destroy-shake').filter({ visible: true }).click();
    await p.evaluate(() => {
      const fix = () => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode()); ) { const t = n.textContent
          .replace(/(Strong|Severe|Extreme) earthquake/, '$1 snowstorm').replace('Earthquake', 'Snowstorm')
          .replace(/Shake again|Shake it!/, 'Let it snow!').replace('Shaking stopped', 'Snow settled').replace('Shaking', 'Snowing');
          if (t !== n.textContent) n.textContent = t; } };
      fix(); new MutationObserver(fix).observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    await p.waitForTimeout(wait);
    console.log(name, JSON.stringify(await p.evaluate(() => window.__snow)));
    await p.screenshot({ path: `${S}/out/snow-${name}.jpg`, type: 'jpeg', quality: 72 });
    await p.close();
  }
  await b.close();
})();
