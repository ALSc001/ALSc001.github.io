import {expect, test} from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`the ${lang} OnePlus campaign plays both featured sequences in the full film`, async ({page,isMobile}) => {
    const open=target=>isMobile?target.tap():target.click();
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    const card=page.locator('#archive-commercial');
    await open(card.locator('.archive-film-link'));
    const film=page.locator('#full-film'),video=film.locator('video');
    const jumps=film.getByRole('button');
    await expect(page).toHaveURL(url=>url.hash==='#full-film');
    await expect(page.locator('.pad-intro')).toContainText('The Mill');
    await expect(film.locator('video')).toHaveCount(1);
    await expect(jumps).toHaveCount(2);
    await expect(film.locator('[aria-pressed=true]')).toHaveCount(0);
    const original=await video.elementHandle();
    for (const [i,time] of [[1,46],[0,23]]) {
      await open(jumps.nth(i));
      await expect.poll(()=>video.evaluate((v,t)=>!v.paused&&!v.seeking&&v.currentTime>t&&v.currentTime<t+5,time)).toBe(true);
      await expect(jumps.nth(i)).toHaveAttribute('aria-pressed','true');
      expect(Math.abs(await video.evaluate(v=>v.duration)-60)).toBeLessThan(0.1);
      expect(await original.evaluate(v=>v.isConnected)).toBe(true);
    }
    await open(page.locator('[data-language]'));
    await expect.poll(()=>video.evaluate(v=>!v.paused&&!v.seeking&&v.currentTime>=23&&v.currentTime<30.76)).toBe(true);
    await expect(page).toHaveURL(url=>url.hash==='#full-film');
    await expect(jumps.first()).toHaveAttribute('aria-pressed','true');
    await video.evaluate(v=>{v.pause();v.currentTime=38.4});
    await expect(film.locator('[aria-pressed=true]')).toHaveCount(0);
    await open(page.locator('[data-language]'));
    await expect.poll(()=>video.evaluate(v=>v.paused&&!v.seeking&&Math.abs(v.currentTime-38.4)<0.05)).toBe(true);
    await expect(film.locator('[aria-pressed=true]')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);

    // Existing excerpt links use the local shot time, independently of campaign time.
    await page.goto('/projects/oneplus-pad.html?lang='+lang+'&padClip=2&t=2.4#pad-shots');
    const excerpt=page.locator('[data-pad-clip="1"] video');
    await expect(excerpt).toBeVisible();
    await expect.poll(()=>excerpt.evaluate(v=>v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-2.4)<0.015)).toBe(true);
    await expect(page.locator('#full-film video')).toHaveJSProperty('paused',true);
    await expect(film.locator('[aria-pressed=true]')).toHaveCount(0);
  });
}
