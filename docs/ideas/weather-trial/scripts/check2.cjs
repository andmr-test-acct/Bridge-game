const { chromium } = require('playwright');
const file = 'file:///tmp/claude-0/s/888930961864/scratchpad/wt/dist-single/bridge-game.html';
(async () => { const b = await chromium.launch(); const errs=[];
 const open = async (o={}) => { const c = await b.newContext({viewport:{width:1366,height:768},...o}); const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); await p.clock.install(); await p.goto(file); await p.clock.runFor(400); return p; };
 const say = (p) => p.textContent('[data-t=say]');
 const shake = async (p) => { await p.click('[data-t=go]'); for (let i=0;i<24;i++){ await p.clock.runFor(1000); const s=await say(p); if(!/shaking\.$|Testing/.test(s)||/hold|held|First|across/.test(s)) return s; } return 'NO RESULT '+await say(p); };
 const probe = await open(); const names = await probe.$$eval('[data-t=level] option', x=>x.map(o=>o.textContent)); 
 const level = async (i) => { const p = await open(); await p.selectOption('[data-t=level]', String(i)); await p.clock.runFor(100); await p.selectOption('[data-t=bridge]','ready'); const out=[];
   for (const t of ['strong','severe']) { await p.selectOption('[data-t=tier]',t); out.push('  '+t+': '+await shake(p)); }
   if (await p.$('[data-t=bridge] option[value=fixed]')) { await p.selectOption('[data-t=bridge]','fixed'); for (const t of ['strong','severe']) { await p.selectOption('[data-t=tier]',t); out.push('  stronger, '+t+': '+await shake(p)); } }
   await p.context().close(); return names[i]+'\n'+out.join('\n'); };
 const res = []; const arg=process.argv[2]; const q=arg==='rest'?[]:arg.split(',').map(Number); await Promise.all([0].map(async()=>{ while(q.length){ const i=q.shift(); try { res[i]=await level(i); } catch(e) { res[i]=names[i]+' ERROR '+e.message.slice(0,200); } } }));
 console.log(res.filter(Boolean).join('\n'));
 if (arg!=='rest') { console.log('errors', errs); await b.close(); return; }
 // The picture: does the bank's top edge move while shaking?
 for (const reducedMotion of ['no-preference','reduce']) { const p = await open({reducedMotion}); await p.selectOption('[data-t=tier]','severe'); await p.click('[data-t=go]'); const xs=new Set();
   for (let i=0;i<40;i++){ await p.clock.runFor(50); xs.add(await p.evaluate(()=>{const c=document.querySelector('#scene');const d=c.getContext('2d').getImageData(200,560,400,1).data;for(let x=1;x<400;x++)if(d[x*4]<60&&d[x*4+1]<60)return x;return -1;})); }
   console.log(reducedMotion,'left bank edge at', [...xs].sort((a,b)=>a-b).join(',')); await p.context().close(); }
 // Your own bridge is kept when you try a ready-made one; replay opens.
 const p = await open(); await p.selectOption('[data-t=level]','2'); await p.clock.runFor(200); await p.selectOption('[data-t=bridge]','ready');  await p.selectOption('[data-t=tier]','severe'); console.log(await shake(p)); await p.clock.runFor(3000); await p.click('button:has-text("Replay")'); await p.clock.runFor(1500); await p.screenshot({path:__dirname+'/t-replay.png'}); 
 console.log('errors', errs); await b.close(); })();
