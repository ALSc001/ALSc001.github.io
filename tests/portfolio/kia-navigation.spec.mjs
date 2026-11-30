import {test,expect} from '@playwright/test';

for(const lang of ['zh','en']){
  test(`the ${lang} CG route reaches KIA shot credits, CV and the home card`,async({page,isMobile})=>{
    test.setTimeout(60000);
    const open=button=>isMobile?button.tap():button.click();
    const toc=page.locator('.kia-case .paper-toc'),credits=page.locator('#kia-credits');
    const shots=page.locator('#kia-shots'),langSwitch=page.locator('[data-language]');
    async function jump(id){
      const toggle=toc.locator('button');
      if(isMobile)await open(toggle);
      const entry=toc.locator('a[href="#'+id+'"]');
      await open(entry);
      await expect(page).toHaveURL(url=>url.hash==='#'+id);
      await expect(entry).toHaveAttribute('aria-current','location');
      await expect(page.locator('#'+id)).toBeInViewport();
      if(isMobile)await expect(toggle).toHaveAttribute('aria-expanded','false');
    }

    await page.goto('/projects/oneplus-pad.html?lang='+lang+'#pad-credits');
    await open(page.locator('#pad-credits .case-next'));
    await expect(toc.locator('a')).toHaveCount(4);
    await jump('kia-overview');
    await jump('full-film');
    await open(page.locator('[data-kia-film="0"]'));
    const film=page.locator('#kia-campaign-player');
    await expect.poll(()=>film.evaluate(v=>!v.paused&&v.currentTime>.08)).toBe(true);
    await jump('kia-shots');
    await expect(film).toHaveJSProperty('paused',true);
    await expect(shots.locator('figure:visible .kia-software')).toContainText(/Cinema 4D.*After Effects/);
    await open(shots.locator('.kia-choices button').last());
    await expect(shots.locator('figure:visible .kia-software')).toContainText('Octane');
    await open(shots.locator('[data-kia-frame="78"]'));
    await expect(shots.locator('input[type=range]')).toHaveValue('79');

    await jump('kia-credits');
    await expect(page).toHaveURL(u=>u.searchParams.get('cut')==='forest'&&!u.searchParams.has('t'));
    await expect(credits.locator('dd').last()).toContainText('Scout Liao');
    await expect(credits.locator('dd small')).toHaveText(lang==='en'?'Texturing, lighting, animation and FX compositing':'贴图、灯光、动画与特效合成');
    await expect(credits.locator('.pad-sources a')).toHaveAttribute('href','https://www.scoutl.com/raylux-1-1-1');
    await open(langSwitch);
    const other=lang==='en'?'zh':'en';
    await expect(page).toHaveURL(u=>u.searchParams.get('lang')===other&&u.hash==='#kia-credits');
    await expect(toc.locator('[aria-current="location"]')).toHaveAttribute('href','#kia-credits');
    await jump('kia-shots');
    await expect(shots.locator('input[type=range]')).toHaveValue('79');
    await expect(shots.locator('#kia-forest')).toBeVisible();
    await jump('kia-credits');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await open(credits.locator('.case-next'));
    await expect(page.locator('[data-cv-sheet]')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+other));
    await page.goBack();
    await expect(credits).toBeInViewport();
    await open(credits.locator('a[href*="#archive-kia"]'));
    await expect(page).toHaveURL(u=>u.hash==='#archive-kia'&&u.searchParams.get('lang')===other);
    await expect(page.locator('#archive-kia .archive-open')).toBeInViewport();
  });
}
