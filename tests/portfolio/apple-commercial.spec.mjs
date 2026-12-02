import { expect, test } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`Apple recreation plays the original and opens its production plates in ${lang}`, async ({ page, isMobile }) => {
    test.setTimeout(60000);
    const press = control => isMobile ? control.tap() : control.click();
    const other = lang === 'en' ? 'zh' : 'en';
    const route = lang === 'zh' ? 'apple-commercial-zh.html' : 'apple-commercial.html';
    await page.goto('/projects/'+route+'?lang='+lang);
    const paper = page.locator('.apple-project');
    const main = page.locator('#full-film video');
    const toc = paper.locator('.paper-toc');
    await expect(page.getByRole('heading',{level:1})).toHaveText(lang==='zh'?'Apple 广告复现':'Recreating an Apple commercial');
    await expect(paper.locator('[data-apple-plate]')).toHaveCount(10);
    await main.evaluate(async v => {v.muted=true;await v.play()});
    await expect.poll(()=>main.evaluate(v=>v.currentTime)).toBeGreaterThan(.2);
    expect(await main.evaluate(v=>v.duration)).toBeCloseTo(34.41,1);
    await main.evaluate(v=>{v.pause();v.currentTime=12});
    await expect.poll(()=>main.evaluate(v=>!v.seeking && v.readyState>=2)).toBe(true);
    await press(page.locator('[data-language]'));
    await expect(page).toHaveURL(url=>url.searchParams.get('lang')===other);
    await expect.poll(()=>main.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2?v.currentTime:0)).toBeCloseTo(12,1);
    await press(page.locator('[data-language]'));

    if(isMobile)await press(toc.locator('.paper-toc-toggle'));
    await press(toc.locator('a[href="#apple-process"]'));
    await expect(paper.locator('.apple-map')).toBeInViewport();
    await press(paper.locator('[data-apple-plate="1"] > span'));
    const dialog=paper.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await press(dialog.locator('[data-apple-zoom]'));
    await expect(dialog.locator('[data-apple-zoom]')).toHaveAttribute('aria-pressed','true');
    for(let i=0;i<10;i++){
      await expect.poll(()=>dialog.locator('img').evaluate(img=>img.complete&&img.naturalWidth>1000)).toBe(true);
      await expect(dialog.locator('footer p')).toContainText((i+1)+' / 10');
      if(i!==9)await press(dialog.locator('[data-apple-step="1"]'));
    }
    await press(dialog.locator('[data-apple-close]'));
    if (isMobile) {
      await press(paper.locator('.apple-map nav [href="#apple-performance"]'));
    } else {
      await press(paper.locator('.apple-flow-nodes [href="#apple-face"]'));
      await expect(page).toHaveURL(url => url.hash === '#apple-face');
    }
    await press(paper.locator('[data-apple-time="9"]'));
    await expect(main).toBeInViewport();
    await expect.poll(()=>main.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2?v.currentTime:0)).toBeCloseTo(9,1);
    await expect(page).toHaveURL(url=>url.hash==='#full-film');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
