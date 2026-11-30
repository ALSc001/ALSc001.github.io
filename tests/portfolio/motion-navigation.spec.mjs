import { test, expect } from '@playwright/test';

for(const lang of ['en','zh']){
  test(`Motion Graphics lists the animated clips on one page in ${lang}`,async({page,isMobile})=>{
    test.setTimeout(90000);
    const open=loc=>isMobile?loc.tap():loc.click();
    const opposite=lang==='en'?'zh':'en';
    await page.goto((lang==='en'?'/en.html':'/index.html')+'?lang='+lang+'#archive-motion',{waitUntil:'domcontentloaded'});
    const browse=page.locator('#archive-motion .archive-film-link');
    await expect(browse).toHaveAttribute('href',/#motion-2d$/);
    await open(lang==='zh'?browse:page.locator('#archive-motion .archive-open'));
    const reel=page.locator('#motion-reel iframe');
    await expect(reel).toHaveAttribute('src',/1137571589/);
    await reel.evaluate(el=>{window.motionReelWindow=el.contentWindow});
    await open(page.locator('.motion-index a[href="#motion-2d"]'));
    await expect(page).toHaveURL(u=>u.hash==='#motion-2d');
    const flat=page.locator('[data-motion-gallery="flat"]'),product=page.locator('[data-motion-gallery="product"]');
    await expect(flat.locator('.motion-preview')).toHaveCount(8);
    await expect(product.locator('.motion-preview')).toHaveCount(3);
    await expect(page.locator('.motion-gallery select')).toHaveCount(0);
    const cards=flat.locator('.motion-tile');
    const boxes=await Promise.all([cards.nth(0).boundingBox(),cards.nth(1).boundingBox()]);
    expect(Math.abs(boxes[0].y-boxes[1].y)<2).toBe(!isMobile);

    const toggle=page.locator('[data-pause-group="flat"]'),image=cards.first().locator('img');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0&&i.currentSrc.includes('/loops/'))).toBe(true);
    await open(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>image.evaluate(i=>i.complete&&i.currentSrc.endsWith('to-be-hero-x-title.webp'))).toBe(true);
    await open(toggle);
    await expect.poll(()=>image.evaluate(i=>i.complete&&i.currentSrc.includes('/loops/'))).toBe(true);

    async function playOriginals(group){
      const tiles=group.locator('[data-clip]');
      for(const tile of await tiles.all()){
        await open(tile.locator('[data-play-original]'));
        const video=tile.locator('video');
        await expect(video).toBeVisible();
        await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(.05);
        await video.evaluate(v=>{v.pause();v.currentTime=1.2});
        await expect.poll(()=>video.evaluate(v=>!v.seeking&&Math.abs(v.currentTime-1.2)<.08)).toBe(true);
      }
      await expect(page.locator('.motion-tile video:visible')).toHaveCount(1);
      return tiles.last();
    }
    const flatLast=await playOriginals(flat);
    await open(page.locator('[data-language]'));
    await expect(page).toHaveURL(u=>u.searchParams.get('lang')===opposite&&u.hash==='#motion-2d');
    await expect(flatLast.locator('video')).toBeVisible();
    await expect.poll(()=>flatLast.locator('video').evaluate(v=>v.currentTime)).toBeCloseTo(1.2,1);
    expect(await reel.evaluate(el=>el.contentWindow===window.motionReelWindow)).toBe(true);
    await open(flatLast.locator('.motion-back'));
    await expect(flatLast.locator('.motion-preview')).toBeVisible();
    await expect(flat.locator('[data-clip="to-be-hero-x"] video')).toHaveAttribute('src',/films\/to-be-hero-x\.mp4$/);
    await expect(page.locator('.chapter-player, a[href="#title-animation"]')).toHaveCount(0);
    await open(page.locator('.motion-index a[href="#motion-3d"]'));
    await expect(page).toHaveURL(u=>u.hash==='#motion-3d');
    const last=await playOriginals(product);
    await open(page.locator('[data-language]'));
    await expect(last.locator('video')).toBeVisible();
    await expect.poll(()=>last.locator('video').evaluate(v=>v.currentTime)).toBeCloseTo(1.2,1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await open(product.locator('.motion-pad'));
    await expect(page).toHaveURL(u=>u.pathname.includes('oneplus-pad')&&u.hash==='#pad-shots'&&u.searchParams.get('lang')===lang);
    await expect(page.locator('#pad-shots')).toBeVisible();
  });
}
