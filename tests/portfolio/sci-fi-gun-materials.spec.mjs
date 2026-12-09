import {expect, test} from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`the ${lang} technical tools route leads to the matching materials and CV`, async ({page,isMobile}) => {
    const open=locator=>isMobile?locator.tap():locator.click();
    const contents=page.locator('.model-case .paper-toc');
    const jump=async id=>{
      if(isMobile)await open(contents.locator('button'));
      await open(contents.locator(`a[href="#${id}"]`));
      await expect(page).toHaveURL(url=>url.hash==='#'+id);
    };
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    await open(page.locator('.home-routes a[href$="#directory-tools"]'));
    await expect(page.locator('#directory-tools .directory-card')).toHaveCount(3);
    await open(page.locator('#directory-tools [data-directory-page="tools"]'));
    await open(page.locator('a[href*="parameter-lab-ocean"]').first());
    await open(page.locator('a[href*="sci-fi-gun"][href*="hdaFrame=72"]').first());
    await expect(page.locator('.model-transport output')).toHaveText('00:29.00');
    await jump('model-design');
    const design = page.locator('#model-design');
    await expect(design.locator('figure')).toHaveCount(2);
    for(const image of await design.locator('img').all()){
      await expect.poll(()=>image.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    }
    await jump('model-materials');
    const material=page.locator('#model-materials'), stage=material.locator('.material-stage');
    for(const image of await stage.locator('img').all()){
      await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth)).toBe(1980);
    }
    const range=stage.getByRole('slider');
    await expect(range).toHaveValue('50');
    for(const key of ['housing','metal','hose']){
      const pick=material.locator(`button[data-material-focus="${key}"]`);
      await open(pick);
      await expect(pick).toHaveAttribute('aria-pressed','true');
      const transforms=await stage.locator('img').evaluateAll(imgs=>imgs.map(img=>getComputedStyle(img).transform));
      expect(transforms[0]).toBe(transforms[1]);
    }
    await range.scrollIntoViewIfNeeded();
    const box=await range.boundingBox();
    const point=fraction=>({x:box.width*fraction,y:box.height*0.6});
    if(isMobile){
      const session=await page.context().newCDPSession(page);
      const touch=fraction=>[{x:box.x+point(fraction).x,y:box.y+point(fraction).y}];
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touch(0.5)});
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:touch(0.73)});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await session.detach();
    }else{
      await page.mouse.move(box.x+point(0.5).x,box.y+point(0.5).y);
      await page.mouse.down();
      await page.mouse.move(box.x+point(0.73).x,box.y+point(0.73).y,{steps:8});
      await page.mouse.up();
    }
    const cut=await range.inputValue();
    expect(Math.abs(Number(cut)-73)).toBeLessThan(2);
    await open(page.locator('[data-language]'));
    await expect(range).toHaveValue(cut);
    await expect(material.locator('[data-material-focus="hose"]')).toHaveAttribute('aria-pressed','true');
    await expect(material).toBeInViewport();
    await range.press('Home');
    await expect(range).toHaveValue('0');
    await range.press('End');
    await expect(range).toHaveValue('100');
    await jump('model-credits');
    const credits=page.locator('#model-credits');
    await expect(credits).toContainText('Scout Liao');
    await expect(credits).toContainText('Eddie Mendoza');
    await expect(credits.locator('.model-dates')).toContainText('2025');
    await expect(credits.locator('.model-sources a').first()).toHaveAttribute('href','https://www.therookies.co/entries/36167');
    await expect(credits).toBeInViewport();
    await expect(contents.locator('a[aria-current]')).toHaveAttribute('href','#model-credits');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await open(credits.locator('a[href*="cv"]').first());
    await expect(page).toHaveURL(url=>url.pathname.includes('cv'));
    await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?/^zh/:/^en/);
  });
}
