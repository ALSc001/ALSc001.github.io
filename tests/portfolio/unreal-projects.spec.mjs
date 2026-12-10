import { test, expect } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`the Unreal cards open their selected scene or rig in ${lang}`, async ({page, isMobile}) => {
    test.setTimeout(75000);
    const press = locator => isMobile ? locator.tap() : locator.click();
    const home = lang === 'en' ? '/en.html' : '/index.html';
    await page.goto(home+'?lang='+lang+'#selected-work');
    const apple = page.locator('#archive-apple');
    const edge = page.locator('#archive-edge');
    let rigLoads=0;
    page.on('request', r=>{if(r.url().includes('/apple-commercial/rig/camera.glb'))rigLoads++});
    await press(apple.locator('[data-choice="1"]'));
    await expect(apple.locator('apple-camera-rig')).toBeVisible();
    await expect(apple.locator('button[data-aim="1"]')).toHaveAttribute('aria-pressed','true');
    await press(apple.locator('h3 a'));
    await expect(page.locator('#apple-camera-rig')).toBeInViewport();
    await expect(page.locator('#apple-scene [data-apple-plate="9"] img')).toHaveAttribute('src',/plate-9\.webp$/);
    expect(rigLoads).toBe(0);
    await press(page.locator('.back-wall'));
    await expect(apple.locator('h3')).toBeInViewport();

    await press(edge.locator('[data-choice="1"]'));
    await press(edge.locator('h3 a'));
    const video = page.locator('#full-film video');
    await expect.poll(()=>video.evaluate(v => v.readyState >= 2 && !v.seeking ? v.currentTime : -1)).toBeCloseTo(28,1);
    expect(await video.evaluate(v=>v.duration)).toBeCloseTo(309.17,1);
    await video.evaluate(async v=>{v.muted=true;await v.play()});
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(28.2);
    await video.evaluate(v=>v.pause());
    await press(page.locator('.edge-shots [data-apple-time="245"]'));
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeCloseTo(245,1);
    await press(page.locator('[data-language]'));
    await expect(page.locator('html')).toHaveAttribute('lang',lang==='zh'?'en':'zh-CN');
    await expect.poll(()=>video.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2?v.currentTime:0)).toBeCloseTo(245,1);

    await press(page.locator('#edge-rig [data-apple-plate="4"]'));
    const dialog=page.getByRole('dialog');
    for(let i=1;i<=3;i++) {
      await expect(dialog.locator('footer p')).toContainText(i+' / 3');
      await expect.poll(()=>dialog.locator('img').evaluate(img=>img.complete&&img.naturalWidth>1000)).toBe(true);
      if(i<3) await press(dialog.locator('[data-apple-step="1"]'));
    }
    await press(dialog.locator('[data-apple-close]'));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await press(page.locator('.back-wall'));
    await expect(edge.locator('h3')).toBeInViewport();
    await press(edge.locator('.archive-film-link'));
    await expect(video).toBeVisible();
    await expect.poll(()=>video.evaluate(v=>v.readyState>=1?v.currentTime:-1)).toBe(0);
  });
}
