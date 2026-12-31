// free-save-copy joins row 1 after cost. Form IDs remain S7a's.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { expectTouchable } from '../../support/touch';
import { barBox, bottom, contextOf, controlBoxes, cutOff, expectSame, hudBox, IPAD_AIR, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, meet, right, type View, type Boxes } from '../m20/support/toolbar';
import { button, current, field, form, free, nameField, openForm, piece, picker, preview } from './support';
const build = useTestBuild();

const views: View[] = [IPAD_VIEW,IPAD_AIR,LAPTOP_SMALL,LAPTOP,{name:'laptop 1440 x 900',size:{width:1440,height:900},touch:false,tall:false}];
for (const view of views) test.describe(view.name,()=>{
  test.use(contextOf(view));
  test('AC-S12-07: toolbar fits with each vehicle, long cost, Mirror, Cancel and Slow-mo; availability does not move it',async({page})=>{
    await free(page,build.url());
    await expect(button(page)).toBeVisible();
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    const boxes=async(): Promise<Boxes>=>({...await controlBoxes(page),hud:await hudBox(page)});
    const base=await boxes();
    const fits=async()=>{
      const now=await boxes();
      expectSame(now,base,'toolbar');
      expect((await barBox(page)).height).toBeCloseTo(view.touch?104:84,0);
      expect(now['vehicle-picker'].width).toBeCloseTo(view.touch?172:190,0);
      expect(now['analysis-toggle'].x-right(now['free-save-copy'])).toBeGreaterThanOrEqual(20);
      expect(now['free-save-copy'].x).toBeGreaterThanOrEqual(right(now.hud)-0.5);
      expect(await cutOff(page)).toEqual([]);
      for(const [i,[a,b]] of Object.entries(now).entries()) {
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(right(b)).toBeLessThanOrEqual(view.size.width+0.5);
        expect(bottom(b)).toBeLessThanOrEqual(bottom(await barBox(page))+0.5);
        for(const [c,d] of Object.entries(now).slice(i+1)) expect(meet(b,d),`${a} / ${c}`).toBe(false);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      if(view.touch) await expectTouchable(page,page.locator('.toolbar button:visible, .toolbar select:visible'));
    };
    await expect(button(page)).toBeDisabled();
    await fits();
    await piece(page);
    await expect(button(page)).toBeEnabled();
    await byTestId(page,'mirror-toggle').click();
    await byTestId(page,'test-speed').click();
    await preview(page);
    const options=await picker(page).locator('option').evaluateAll(os=>os.map(o=>(o as HTMLOptionElement).value));
    expect(options).toEqual(['car','truck','heavy-truck','monster-truck','truck-convoy','train']);
    for(const vehicle of options){
      await picker(page).selectOption(vehicle);
      // Revised 2026-12-27 (build review; the user agreed)
      // Measure the long label in the same frame as setting it, before the real cost is redrawn.
      const longCost=await page.evaluate(()=>{
        const box=(id:string)=>document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect();
        const cost=document.querySelector('[data-testid="hud-cost"]')!;
        const original=cost.textContent;
        cost.textContent='$99,999';
        const range=document.createRange();
        range.selectNodeContents(cost);
        const text=range.getBoundingClientRect();
        const hud=cost.closest('.hud')!.getBoundingClientRect();
        const view=box('grid-size'), save=box('free-save-copy'), analysis=box('analysis-toggle');
        const result={left:text.left,right:text.right,width:text.width,hudLeft:hud.left,hudRight:hud.right,
          viewRight:view.right,saveLeft:save.left,saveRight:save.right,analysisLeft:analysis.left};
        cost.textContent=original;
        return result;
      });
      expect(longCost.width).toBeGreaterThan(0);
      expect(longCost.left).toBeGreaterThanOrEqual(longCost.viewRight-0.5);
      expect(longCost.left).toBeGreaterThanOrEqual(longCost.hudLeft-0.5);
      expect(longCost.right).toBeLessThanOrEqual(longCost.hudRight+0.5);
      expect(longCost.right).toBeLessThanOrEqual(longCost.saveLeft+0.5);
      expect(longCost.analysisLeft-longCost.saveRight).toBeGreaterThanOrEqual(20);
      await fits();
      // Chromium's native select text box excludes the arrow and padding.
      const session=await page.context().newCDPSession(page);
      try{
        const {root}=await session.send('DOM.getDocument');
        const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'[data-testid="vehicle-picker"]'});
        const {node}=await session.send('DOM.describeNode',{nodeId,depth:2,pierce:true});
        const inner=node.shadowRoots?.flatMap(r=>r.children??[]).find(n=>n.attributes?.includes('-internal-select-inner-element'));
        expect(inner).toBeDefined();
        const {object}=await session.send('DOM.resolveNode',{backendNodeId:inner!.backendNodeId});
        const {result}=await session.send('Runtime.callFunctionOn',{objectId:object.objectId!,functionDeclaration:'function(){return [this.clientWidth,this.scrollWidth,this.clientHeight,this.scrollHeight]}',returnByValue:true});
        const [w,sw,h,sh]=result.value as number[];
        expect(sw,vehicle).toBeLessThanOrEqual(w);
        expect(sh,vehicle).toBeLessThanOrEqual(h);
      }finally{await session.detach();}
    }
  });
});

test.describe('keyboard',()=>{
  test.use(contextOf(LAPTOP));
  test('AC-S12-01: keyboard walks Menu, View, Save a copy, Analysis, vehicle, Speed and Test in order',async({page})=>{
    await free(page,build.url());
    await expect(button(page)).toBeVisible();
    for(const nonempty of [false,true]){
      if(nonempty) await piece(page);
      await byTestId(page,'levels-button').focus();
      // Revised 2026-12-30 (S20: Help is in Create, before Force Analysis; the user agreed)
      for(const id of ['levels-button','grid-size','free-save-copy','help-button','analysis-toggle','vehicle-picker','test-speed','test-start']){
        await expect(byTestId(page,id)).toBeFocused();
        await page.keyboard.press('Tab');
      }
    }
  });
  test('AC-S12-07: native modal traps both Tab directions, selects Name, isolates shortcuts and announces error once',async({page})=>{
    await free(page,build.url());
    await piece(page);
    const before=await current(page);
    await openForm(page);
    await expect(form(page)).toHaveRole('dialog');
    await expect(form(page)).toHaveAccessibleName('Save a copy');
    expect(await form(page).evaluate(e=>!!(e.closest('dialog') as HTMLDialogElement)?.open)).toBe(true);
    await expect(nameField(page)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(nameField(page)).toHaveValue(' ');
    await page.keyboard.type('evbm');
    expect(await current(page)).toEqual(before);
    for(const key of ['Tab','Shift+Tab']) for(let i=0;i<6;i++){
      await page.keyboard.press(key);
      expect(await form(page).evaluate(e=>e.contains(document.activeElement))).toBe(true);
    }
    await nameField(page).fill(' ');
    await field(page,'save').click();
    const a=await form(page).ariaSnapshot();
    expect(a.match(/heading "Save a copy"/g)).toHaveLength(1);
    expect(a.match(/Choose a name of 1 to 40 characters\./g)).toHaveLength(1);
    await page.keyboard.press('Escape');
    await expect(button(page)).toBeFocused();
  });
});

test.describe('touch keyboard space',()=>{
  test.use(contextOf(IPAD_VIEW));
  test('AC-S12-07: reduced visible height keeps labelled field, errors and all actions reachable',async({page})=>{
    await free(page,build.url());
    await piece(page);
    await openForm(page);
    await page.setViewportSize({width:1024,height:420});
    await nameField(page).fill(' ');
    await field(page,'save').click();
    for(const control of [nameField(page),field(page,'error'),field(page,'save'),field(page,'cancel')]){
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeInViewport();
    }
    await expectTouchable(page,form(page).getByRole('button'));
  });
});

test.describe('1024 × 768 comparison',()=>{
  test.use({...contextOf(IPAD_VIEW),deviceScaleFactor:1});
  test('AC-S12-01: cost and Save share the former HUD slot; other controls and row 2 stay put',async({page})=>{
    const { seeds }=await import('./support');
    const { openRow, menu }=await import('../s01/ui');
    const { startLevel }=await import('../../support/loop');
    await free(page,build.url(),seeds([{name:'Named baseline'}]));
    await expect(button(page)).toBeVisible();
    await picker(page).selectOption('car');
    const freeBoxes=await controlBoxes(page);
    const freeHud=await hudBox(page);
    const freeBar=(await barBox(page)).height; // Revised 2026-12-29 (S14)
    expect(await cutOff(page)).toEqual([]);
    const title=(await byTestId(page,'level-title').boundingBox())!;
    const save=freeBoxes['free-save-copy'];
    expect(freeHud.x).toBeGreaterThanOrEqual(right(freeBoxes['grid-size'])-0.5);
    expect(save.x).toBeGreaterThanOrEqual(right(freeHud)-0.5);
    expect(await page.locator('.toolbar button.primary:visible').evaluateAll(es=>es.map(e=>e.getAttribute('data-testid')))).toEqual(['test-start']);
    // The old 1024px toolbar's budget slot was 200 CSS px (M20-19 / M23).
    // Campaign Build retains that budget slot and the original left / row 2 geometry.
    await menu(page);
    await startLevel(page,1);
    const campaign=await controlBoxes(page);
    const budget=await hudBox(page);
    expect(budget.width).toBeCloseTo(200,0);
    expect(freeBar).toBeCloseTo((await barBox(page)).height,0); // Revised 2026-12-29 (S14)
    expect(freeHud.x).toBeCloseTo(budget.x,0);
    expect(right(save)).toBeLessThanOrEqual(right(budget)+0.5);
    // Revised 2026-12-29 (S14): free build has Stone, so its material buttons and what follows them may differ; everything still fits at the same height.
    const left=['levels-button','grid-size','undo','redo','clear-design','tool-build','tool-select','tool-erase'];
    const select=(boxes:Boxes,ids:string[])=>Object.fromEntries(ids.map(id=>[id,boxes[id]]));
    // Levels and Menu use the same fixed slot.
    expectSame(select(freeBoxes,left),select(campaign,left),'original left and second row');
    const campaignTitle=(await byTestId(page,'level-title').boundingBox())!;
    expect(title.x).toBeCloseTo(campaignTitle.x,0);
    expect(title.width).toBeCloseTo(campaignTitle.width,0);
    // Named Build retains the original sandbox right group, but has a smaller HUD.
    await byTestId(page,'levels-button').click();
    await byTestId(page,'level-select-back').click();
    await byTestId(page,'menu-sandbox').click();
    await openRow(page,'s1');
    await picker(page).selectOption('car');
    const baseline=await controlBoxes(page);
    const rightGroup=['analysis-toggle','vehicle-picker','test-speed','test-start'];
    expectSame(select(freeBoxes,rightGroup),select(baseline,rightGroup),'original sandbox right group');
  });
});
