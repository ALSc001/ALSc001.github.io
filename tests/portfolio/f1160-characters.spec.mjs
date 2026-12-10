import { test, expect } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`the portrait opens three rig chapters in place in ${lang}`, async ({page,isMobile})=>{
    await page.goto((lang==='zh'?'/index.html':'/en.html')+'?lang='+lang+'#fx-shot2');
    await page.locator('#fx-shot2 .f1160-project').click();
    const study=page.locator('.character-study'),frame=study.locator('.character-frame');
    const player=study.locator('.character-rig-player'),video=player.locator('video'),back=player.locator('[data-rig-back]');
    const pins=study.locator('.rig-pin'),chapters=study.locator('.rig-chapter');
    await expect(pins).toHaveCount(3);
    await frame.scrollIntoViewIfNeeded();
    const height=(await frame.boundingBox()).height;
    expect(await video.getAttribute('src')).toBeNull();
    for(const [i,time] of [130,325,365].entries()){
      const trigger=(isMobile?chapters:pins).nth(i);
      if(isMobile)await trigger.tap();else await trigger.press('Enter');
      await expect(player).toBeInViewport();
      await expect.poll(()=>video.evaluate((v,t)=>!v.paused&&v.currentTime>=t&&v.currentTime<t+8,time)).toBe(true);
      await expect(chapters.nth(i)).toHaveAttribute('aria-expanded','true');
      if(i===1){
        await video.evaluate(v=>v.pause());
        await video.focus();await page.keyboard.press('ArrowRight');
        await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(329);
        const position=await video.evaluate(v=>v.currentTime);
        await page.locator('[data-language]').click();
        await expect(player.getByRole('heading')).toHaveText(lang==='en'?'前舱盖':'Front hatch');
        await expect.poll(()=>video.evaluate(v=>v.readyState>=2&&v.paused&&v.currentTime)).toBeCloseTo(position,1);
      }
      if(i===2){
        await page.locator('[data-language]').click();
        await expect(player.getByRole('heading')).toHaveText(lang==='en'?'Head movement':'头部转动');
        await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>=365)).toBe(true);
      }
      expect(Math.abs((await frame.boundingBox()).height-height)).toBeLessThan(2);
      if(isMobile&&i===0){
        // A visitor can close the study with only its top edge in view.
        await back.evaluate(b=>window.scrollBy({top:b.getBoundingClientRect().bottom-innerHeight+12,behavior:'instant'}));
      }
      if(isMobile)await back.tap();else await back.press('Escape');
      await expect(player).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(pins.nth(i)).toBeInViewport();
      expect(await video.evaluate(v=>v.paused)).toBe(true);
    }
    await pins.nth(2).click();
    await chapters.first().click();
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>=130&&v.currentTime<138)).toBe(true);
    await back.click();
    await expect(chapters.first()).toBeFocused();
  });
}

test('F1160 opens the full character plates and returns to the selected thumbnail', async ({ page }) => {
  await page.goto('/projects/f1160.html?lang=en#character-design');
  const gallery = page.locator('#character-design');
  await expect(gallery.getByRole('heading', {level: 2})).toBeInViewport();
  const plates = gallery.locator('.character-thumb');
  const dialog = gallery.getByRole('dialog');
  await expect(plates).toHaveCount(9);
  await plates.first().click();
  await expect(dialog.locator('img')).toHaveAttribute('src', /01\.webp$/);
  await dialog.getByRole('button', {name: 'Previous image'}).click();
  await expect(dialog.locator('footer p')).toContainText('9 / 9');
  await expect.poll(() => dialog.locator('img').evaluate(img => img.complete && img.naturalWidth)).toBe(2314);
  await dialog.getByRole('button', {name: 'Close'}).click();
  await expect(plates.last()).toBeFocused();
  await expect(plates.last()).toBeInViewport();

  await page.locator('[data-language]').click();
  await expect(gallery.getByRole('heading', {level: 2})).toHaveText('角色设计与材质');
  await expect(plates.last()).toBeInViewport();
  await plates.last().click();
  await dialog.getByRole('button', {name: '下一张'}).click();
  await expect(dialog.locator('footer p')).toContainText('1 / 9');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
