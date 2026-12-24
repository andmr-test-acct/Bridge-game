const { chromium } = require('playwright');
const file = 'file:///tmp/claude-0/s/888930961864/scratchpad/wt/dist-single/bridge-game.html';
const L = { viewport: { width: 1366, height: 768 } }, I = { viewport: { width: 1180, height: 820 }, hasTouch: true };
const scale = Number(process.env.DPR ?? 1), only = process.env.ONLY?.split(',');
(async () => {
  const errs = [];
  const go = async (name, o, f) => {
    if (only && !only.some((x) => name.startsWith(x))) return;
    const b = await chromium.launch(); const c = await b.newContext({ ...o, deviceScaleFactor: scale }); const p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message));
    const shot = (n) => p.screenshot({ path: `${__dirname}/d-${name}-${n}.png` });
    const pick = async (level, tier, bridge = 'ready') => { await p.selectOption('[data-t=level]', { label: level }); await p.clock.runFor(100); await p.selectOption('[data-t=bridge]', bridge); await p.selectOption('[data-t=tier]', tier); await p.clock.runFor(400); };
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) await p.clock.runFor(100); };
    try { await p.clock.install(); await p.goto(file); await p.clock.runFor(300); await f({ p, shot, pick, step }); } catch (e) { errs.push(name + ' FAILED ' + e.message.slice(0, 300)); await shot('error'); }
    await b.close();
  };
  await Promise.all([
    go('stuff', L, async ({ p, shot, pick, step }) => {
      await pick('3: Stronger stuff', 'severe'); await shot('1warn'); await p.click('[data-t=go]'); await step(3000); await shot("2shake"); await step(800); await shot('3break'); await step(5500); await shot('4result');
      await p.click('[data-testid=result-explain]'); await p.clock.runFor(300); await shot('5card'); await p.click('[data-testid=card-see-it]'); await p.clock.runFor(300); await shot('6fa');
      console.log('stuff', await p.textContent('[data-testid=card-title]'), '|', await p.textContent('[data-testid=card-why]'), '|', await p.textContent('[data-testid=card-fix]')); }),
    go('marsh', L, async ({ p, shot, pick, step }) => {
      await pick('7: Marsh', 'severe'); await p.click('[data-t=go]'); await step(10500); await shot('4result'); await p.click('[data-testid=result-explain]'); await p.clock.runFor(300); await shot('5card'); await p.click('[data-testid=card-see-it]'); await p.clock.runFor(300); await shot('6fa');
      console.log('marsh', await p.textContent('[data-testid=card-title]'), '|', await p.textContent('[data-testid=card-what]'), '|', await p.textContent('[data-testid=card-why]')); }),
    go('soft', I, async ({ p, shot, pick, step }) => {
      await pick('4: Soft ground', 'severe'); await shot('1warn'); await p.click('[data-t=go]'); await step(2400); await shot('2shake'); await step(6500); await p.click('[data-testid=result-explain]'); await p.clock.runFor(300); await shot('5card');
      console.log('soft', await p.textContent('[data-testid=card-title]'), '|', await p.textContent('[data-testid=card-why]')); }),
    go('still', { ...L, reducedMotion: 'reduce' }, async ({ p, shot, pick, step }) => { await pick('3: Stronger stuff', 'severe'); await p.click('[data-t=go]'); await step(2300); await shot('2shake'); }),
  ]);
  console.log('errors', errs);
})();
