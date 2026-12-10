import { test, expect } from '@playwright/test';

async function touchSwipe(session,x,y,dx,dy){
  const send=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  await send('touchStart',[{x,y}]);
  for(let i=1;i<=8;i++)await send('touchMove',[{x:x+dx*i/8,y:y+dy*i/8}]);
  await send('touchEnd',[]);
}

for(const [home,mode] of [['en.html?lang=en',0],['index.html?lang=zh',1]]){
  test('OceanScope separates scrolling from selecting a transect on '+home,async({page,isMobile})=>{
    await page.goto('/'+home+'#oceanscope-card');
    const card=page.locator('#oceanscope-card'),surface=card.locator('.ocean-transect-overlay');
    const row=card.locator('[data-ocean-row]'),column=card.locator('.paper-profile input');
    await card.locator('[data-folio-mode="'+mode+'"]').click();
    const position=async()=>{
      await surface.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const box=await surface.boundingBox();
      return {x:box.x+box.width*.5,y:box.y+box.height*.6};
    };
    let {x,y}=await position();
    if(!isMobile){
      await page.mouse.move(x,y);await page.mouse.down();
      const start=await row.inputValue();
      await page.mouse.move(x,y-42,{steps:5});
      await expect(row).not.toHaveValue(start);
      await page.mouse.up();
      return;
    }
    const session=await page.context().newCDPSession(page);
    const scroll=()=>page.evaluate(()=>window.scrollY);
    const before=await scroll(),initialRow=await row.inputValue(),initialColumn=await column.inputValue();
    await touchSwipe(session,x,y,0,-85);
    await expect.poll(scroll).toBeGreaterThan(before+20);
    await expect(row).toHaveValue(initialRow);
    await expect(column).toHaveValue(initialColumn);

    // Wait for native scrolling (including momentum) to settle before the next gesture.
    await page.evaluate(()=>new Promise(resolve=>{
      let last=scrollY,still=0;
      function frame(){still=scrollY===last?still+1:0;last=scrollY;if(still>=6)resolve();else requestAnimationFrame(frame)}
      requestAnimationFrame(frame);
    }));
    ({x,y}=await position());
    await touchSwipe(session,x,y,60,0);
    await expect(row).toHaveValue(initialRow);
    await expect(column).toHaveValue(initialColumn);
    await page.touchscreen.tap(x,y-35);
    await expect(row).not.toHaveValue(initialRow);
    const selected=Number(await row.inputValue());
    await row.press(selected===1?'ArrowRight':'ArrowLeft');
    await expect(row).toHaveValue(String(selected===1?2:selected-1));

    await card.locator('#expand').tap();
    await expect(card.locator('.viewer')).toHaveClass(/expanded/);
    const box=await surface.boundingBox(),startY=box.y+box.height*.55;
    const savedScroll=await scroll();
    const point={x:box.x+box.width/2,y:startY};
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    const dragStart=await row.inputValue();
    await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,y:startY-85}]});
    await expect(row).not.toHaveValue(dragStart);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    expect(await scroll()).toBe(savedScroll);
    await card.locator('#expand').tap();
    await expect(card.locator('.viewer')).not.toHaveClass(/expanded/);
    await session.detach();
  });
}

test('OceanScope keeps the selected sample when sharing from the compact card', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en.html?lang=en#oceanscope-card');
  const card = page.locator('#oceanscope-card');
  await card.locator('[data-folio-mode="0"]').click();
  await expect(card.locator('[data-surface="wave"]')).toBeVisible();
  await card.locator('[data-folio-mode="1"]').click();
  await card.locator('[data-layer="heightB"]').click();
  await card.locator('[data-ocean-row]').press('ArrowLeft');
  await card.locator('.paper-profile input').press('ArrowRight');
  await card.locator('#timeline').press('End');
  await expect(card.locator('#clock')).toContainText('1096');

  await card.locator('#expand').click();
  await expect(card.locator('.viewer.expanded')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(card.locator('#expand')).toHaveAttribute('aria-pressed', 'false');

  await card.locator('[data-share-transect]').click();
  await expect(card.locator('[data-share-status]')).toHaveText('Copied');
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(shared).hash).toBe('#oceanscope-card');
  const recipient = await context.newPage();
  await recipient.goto(shared);
  const restored = recipient.locator('#oceanscope-card');
  await expect(restored.locator('[data-ocean-row]')).toHaveValue('22');
  await expect(restored.locator('.paper-profile input')).toHaveValue('59');
  await expect(restored.locator('[data-layer="heightB"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(restored.locator('#clock')).toContainText('1096');
});
