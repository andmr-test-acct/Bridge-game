const { chromium } = require('playwright'); const file = 'file:///tmp/claude-0/s/888930961864/scratchpad/wt/dist-single/bridge-game.html';
(async () => { const b = await chromium.launch(); const errs = []; const p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(8000);
  await p.clock.install(); await p.goto(file); await p.clock.runFor(200);
  for (const i of process.argv[2].split(',')) { await p.selectOption('[data-t=level]', i); await p.clock.runFor(100); const name = await p.$eval('[data-t=level]', (s) => s.selectedOptions[0].textContent);
    for (const br of ['ready', 'fixed']) { if (!(await p.$(`[data-t=bridge] option[value=${br}]`))) continue; await p.selectOption('[data-t=bridge]', br);
      for (const t of (process.argv[3] ?? 'severe,extreme').split(',')) { await p.selectOption('[data-t=tier]', t); await p.click('[data-t=go]'); let card = '';
        for (let k = 0; k < 90 && !(await p.$('[data-testid=result-panel]:not([hidden]), .result-backdrop:not([hidden])')); k++) await p.clock.runFor(300);
        const say = await p.textContent('[data-t=say]'); const st = await p.evaluate(() => /Passed!|Not passed/.exec(document.body.innerText)?.[0]);
        if (await p.isVisible('[data-testid=result-explain]')) { await p.click('[data-testid=result-explain]'); await p.clock.runFor(100); card = ' || CARD: ' + await p.textContent('[data-testid=card-title]') + ' ' + (await p.$$eval('.t-bars em', (x) => x.map((e) => e.textContent).join('>'))); await p.click('[data-testid=card-close]'); }
        console.log(`${name} [${br}] ${t}: ${st} | ${say}${card}`); } } }
  console.log('errors', errs); await b.close(); })();
