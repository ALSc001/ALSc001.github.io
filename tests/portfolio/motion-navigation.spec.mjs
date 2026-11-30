import { test, expect } from '@playwright/test';

for(const lang of ['en','zh']){
  test(`Motion Graphics keeps its 2D and 3D collections on one page in ${lang}`,async({page,isMobile})=>{
    test.setTimeout(90000);
    const open=loc=>isMobile?loc.tap():loc.click();
    const opposite=lang==='en'?'zh':'en';
    await page.goto((lang==='en'?'/en.html':'/index.html')+'?lang='+lang+'#archive-motion',{waitUntil:'domcontentloaded'});
    await open(page.locator('#archive-motion .archive-open'));
    const reel=page.locator('#motion-reel iframe');
    await expect(reel).toHaveAttribute('src',/1137571589/);
    await reel.evaluate(el=>{window.motionReelWindow=el.contentWindow});
    await open(page.locator('.motion-index a[href="#motion-2d"]'));
    await expect(page).toHaveURL(u=>u.hash==='#motion-2d');
    const gallery=page.locator('[data-motion-gallery="flat"]');
    const select=gallery.locator('select');
    await expect(select.locator('option')).toHaveCount(8);
    async function playClip(container,index){
      await container.locator('select').selectOption(String(index));
      const video=container.locator('video');
      await video.evaluate(v=>{v.muted=true;return v.play()});
      await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(.05);
      await video.evaluate(v=>{v.pause();v.currentTime=1.2});
      await expect.poll(()=>video.evaluate(v=>!v.seeking&&Math.abs(v.currentTime-1.2)<.08)).toBe(true);
    }
    for(let i=0;i<8;i++)await playClip(gallery,i);
    await open(page.locator('[data-language]'));
    await expect(page).toHaveURL(u=>u.searchParams.get('lang')===opposite&&u.hash==='#motion-2d');
    await expect(select).toHaveValue('7');
    await expect.poll(()=>gallery.locator('video').evaluate(v=>v.currentTime)).toBeCloseTo(1.2,1);
    expect(await reel.evaluate(el=>el.contentWindow===window.motionReelWindow)).toBe(true);
    await expect(page.locator('#title-animation button')).toHaveCount(4);
    await open(page.locator('.motion-index a[href="#motion-3d"]'));
    await expect(page).toHaveURL(u=>u.hash==='#motion-3d');
    const product=page.locator('[data-motion-gallery="product"]');
    await expect(product.locator('select option')).toHaveCount(2);
    for(let i=0;i<2;i++)await playClip(product,i);
    await open(page.locator('[data-language]'));
    await expect(product.locator('select')).toHaveValue('1');
    await expect.poll(()=>product.locator('video').evaluate(v=>v.currentTime)).toBeCloseTo(1.2,1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await open(page.locator('.motion-pad'));
    await expect(page).toHaveURL(u=>u.pathname.includes('oneplus-pad')&&u.hash==='#pad-shots'&&u.searchParams.get('lang')===lang);
    await expect(page.locator('#pad-shots')).toBeVisible();
  });
}
