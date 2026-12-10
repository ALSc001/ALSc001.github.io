import {expect,test} from '@playwright/test';

for(const lang of ['en','zh']){
  test(`the ${lang} OnePlus credits connect the viewed shots, next project, CV and home card`,async({page,isMobile})=>{
    const open=target=>isMobile?target.tap():target.click();
    const contents=page.locator('.pad-case .paper-toc');
    const credits=page.locator('#pad-credits');
    const jump=async id=>{
      const toggle=contents.locator('button');
      if(await toggle.isVisible())await open(toggle);
      const link=contents.locator(`a[href="#${id}"]`);
      await open(link);
      await expect(page).toHaveURL(url=>url.hash==='#'+id);
      await expect(link).toHaveAttribute('aria-current','location');
      await expect(page.locator('#'+id)).toBeInViewport();
      if(isMobile)await expect(toggle).toHaveAttribute('aria-expanded','false');
    };
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    const card=page.locator('#archive-commercial');
    await open(card.locator('.archive-open'));
    await expect(contents.locator('a')).toHaveCount(4);
    await jump('pad-overview');
    await jump('full-film');
    await jump('pad-shots');
    const tabs=page.locator('#pad-shots [data-pad-select]');
    await expect(tabs.first()).toContainText(/Cinema 4D.*After Effects/);
    await expect(tabs.last()).toContainText('Octane');
    await open(tabs.last());
    await open(page.locator('#pad-shots [data-pad-frame="94"]'));
    await expect(page).toHaveURL(u=>u.searchParams.get('padClip')==='2');
    await jump('pad-credits');
    await expect(page).toHaveURL(u=>!u.searchParams.has('padClip')&&!u.searchParams.has('t'));
    await expect(credits.locator('dd')).toHaveText(['OnePlus','Neo Chu',/Scout Liao/]);
    await expect(credits.locator('a[href*="behance.net"]')).toHaveCount(1);
    await open(page.locator('[data-language]'));
    const other=lang==='en'?'zh':'en';
    await expect(page).toHaveURL(u=>u.hash==='#pad-credits'&&u.searchParams.get('lang')===other);
    await expect(credits).toBeInViewport();
    await jump('pad-shots');
    await expect(tabs.last()).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#pad-shots input[type="range"]')).toHaveValue('95');
    await jump('pad-credits');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await open(credits.locator('.case-next'));
    await expect(page.locator('.kia-case h1')).toHaveText('Kia');
    await page.goBack();
    await expect(credits).toBeInViewport();
    await open(credits.locator('a[href*="cv"]'));
    await expect(page.locator('[data-cv-sheet]')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+other));
    await page.goBack();
    await open(credits.locator('a[href*="#archive-commercial"]'));
    await expect(page).toHaveURL(u=>u.hash==='#archive-commercial'&&u.searchParams.get('lang')===other);
    await expect(card.locator('.archive-open')).toBeInViewport();
  });
}
