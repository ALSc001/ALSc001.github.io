import { test, expect } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`the tracked robot opens its gripper rig in place in ${lang}`, async ({page,isMobile})=>{
    await page.goto((lang==='zh'?'/index.html':'/en.html')+'?lang='+lang+'#fx-shot2');
    await page.locator('#fx-shot2 .f1160-project').click();
    const study=page.locator('.character-study'), pin=study.locator('.gripper-pin');
    const toggle=study.locator('.gripper-toggle'), player=study.locator('#gripper-player'), video=player.locator('video');
    const trigger=isMobile?toggle:pin;
    await trigger.scrollIntoViewIfNeeded();
    const frame=study.locator('.character-frame'),height=(await frame.boundingBox()).height;
    await expect(player).toBeHidden();
    expect(await video.getAttribute('src')).toBeNull();
    if(isMobile)await trigger.tap();else await trigger.press('Enter');
    await expect(player).toBeInViewport();
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>130&&v.currentTime<140)).toBe(true);
    await video.evaluate(v=>v.pause());
    await video.focus();await page.keyboard.press('ArrowRight');
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(134);
    const time=await video.evaluate(v=>v.currentTime);
    await page.locator('[data-language]').click();
    await expect(player.getByRole('heading')).toHaveText(lang==='en'?'机械臂与夹爪':'Arm and gripper');
    await expect.poll(()=>video.evaluate(v=>v.readyState>=2&&v.paused&&v.currentTime)).toBeCloseTo(time,1);
    expect(Math.abs((await frame.boundingBox()).height-height)).toBeLessThan(2);
    if(isMobile)await toggle.tap();else await toggle.press('Escape');
    await expect(player).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(pin).toBeInViewport();
    await expect(study.locator('.character-portrait')).toBeVisible();
    // Reopening starts at the chapter, even after a seek and language change.
    await toggle.click();
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>=130&&v.currentTime<134)).toBe(true);
    await page.locator('[data-language]').click();
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>130)).toBe(true);
    await toggle.click();
    expect(await video.evaluate(v=>v.paused)).toBe(true);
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
