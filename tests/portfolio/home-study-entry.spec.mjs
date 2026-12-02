import { expect, test } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`the ${lang} home opens both studies and the full panel demo`, async ({page,isMobile}) => {
    test.setTimeout(60000);
    const open = link => isMobile ? link.tap() : link.click();
    const home = lang==='en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    await page.goto(home, {waitUntil:'domcontentloaded'});
    const studies=page.locator('.home-studies'), summary=studies.locator('summary');
    const links=studies.getByRole('link');
    await expect(studies.locator('nav')).toBeHidden();
    await open(summary);
    await expect(links).toHaveCount(2);
    for(const image of await studies.locator('img').all()){
      await expect.poll(()=>image.evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
    }
    await open(page.locator('[data-language]'));
    await expect(studies.locator('nav')).toBeVisible();
    for(const [index,slug] of ['ocean-reconstruction','inverse-waves'].entries()){
      await open(links.nth(index));
      await expect(page).toHaveURL(new RegExp(slug), {timeout:15000});
      await expect(page.locator('body')).toHaveAttribute('data-study',index===0?'reconstruction':'inverse');
      await page.goBack({waitUntil:'domcontentloaded'});
      await expect(studies.locator('nav')).toBeVisible();
    }
    await summary.press('Escape');
    await expect(studies.locator('nav')).toBeHidden();
    await expect(summary).toBeFocused();
    await open(page.locator('.home-routes a').filter({hasText:'Technical Artist'}));
    await expect(page).toHaveURL(/#panel-demo$/);
    const box=page.locator('#panel-demo'),video=box.locator('video');
    await expect(video).toBeInViewport();
    await expect.poll(()=>video.evaluate(el=>el.duration)).toBe(180);
    await open(box.locator('[data-time="115"]'));
    await video.evaluate(el=>el.play());
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(115.2);
    await video.evaluate(el=>el.pause());
    const time=await video.evaluate(el=>el.currentTime);
    await open(page.locator('[data-language]'));
    await expect(video).toHaveAttribute('src',/panel-v005\.mp4$/);
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeCloseTo(time,0);
    await expect(box.locator('[data-time="115"]')).toHaveAttribute('aria-pressed','true');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
