import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`the ${lang} HDA comparison connects the selected frame to the original workspace`, async ({page,isMobile}) => {
    const open = target => isMobile ? target.tap() : target.click();
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    const card=page.locator('#archive-procedural');
    await open(card.locator('[data-choice="1"]'));
    await open(card.locator('.archive-open'));
    const comparison=page.locator('#hda-comparison'), screen=comparison.locator('.model-screen video');
    await expect(comparison.locator('output')).toHaveText('00:29.00');
    await expect(comparison.locator('[data-play]')).toBeEnabled();
    await open(comparison.locator('[data-step="1"]'));
    await open(comparison.locator('[data-view="panel"]'));
    await open(comparison.locator('.process-bridge'));
    const desk=page.locator('#hda-process'), recording=desk.locator('video');
    const active=desk.locator('.process-step:not([hidden])');
    await expect(page).toHaveURL(url=>url.hash==='#hda-process');
    await expect.poll(()=>recording.evaluate(v=>!v.paused&&!v.seeking&&v.currentTime>0.1)).toBe(true);
    await expect(recording).toHaveJSProperty('duration',37);
    await expect(active.locator('img')).toHaveAttribute('src',/process-render\.webp$/);
    await open(active.locator('[data-zoom]'));
    await expect(active.locator('[data-zoom]')).toHaveAttribute('aria-pressed','true');
    await expect(recording).toHaveJSProperty('paused',true);
    await recording.evaluate(v=>{v.currentTime=2.5});
    await expect(desk.locator('[data-process-clock]')).toHaveText('0:44');
    await open(page.locator('[data-language]'));
    await expect(active.locator('[data-zoom]')).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>recording.evaluate(v=>v.paused&&!v.seeking&&Math.abs(v.currentTime-2.5)<0.06)).toBe(true);
    await open(active.locator('.process-return'));
    await expect(page).toHaveURL(url=>url.hash==='#hda-comparison');
    await expect(comparison.locator('output')).toHaveText('00:29.04');
    await expect(comparison.locator('[data-view="panel"]')).toHaveAttribute('aria-pressed','true');

    for(const [offset,frame] of [[8,120],[32,288]]){
      await open(desk.locator(`[data-time="${offset}"]`));
      await expect.poll(()=>recording.evaluate((v,start)=>!v.paused&&!v.seeking&&v.currentTime>start,offset)).toBe(true);
      await expect(active.locator('img')).toHaveAttribute('src',/process-interface\.webp$/);
      await open(active.locator('.process-return'));
      await expect(comparison.locator('input')).toHaveValue(String(frame));
      await expect(recording).toHaveJSProperty('paused',true);
    }
    await open(comparison.locator('[data-mark="72"]'));
    await open(comparison.locator('[data-play]'));
    await open(comparison.locator('[data-view="model"]'));
    await expect(screen).toHaveJSProperty('paused',false);
    await open(page.locator('[data-language]'));
    await expect.poll(()=>screen.evaluate(v=>!v.paused&&!v.seeking&&v.currentTime>3)).toBe(true);
    await expect(comparison.locator('[data-view="model"]')).toHaveAttribute('aria-pressed','true');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
