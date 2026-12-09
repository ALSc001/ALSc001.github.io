import { test, expect } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`project directory lists all sixteen projects and opens its featured work in ${lang}`, async ({page}) => {
    await page.goto(lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh');
    await page.getByRole('contentinfo').getByRole('link', {name: lang === 'en' ? 'Project index' : '项目目录', exact: true}).click();
    const directory = page.locator('.project-directory');
    const groups = directory.locator('.directory-group');
    await expect(groups).toHaveCount(3);
    for (const [i, count] of [3,3,10].entries()) {
      await expect(groups.nth(i).locator('.directory-card')).toHaveCount(count);
      await expect(groups.nth(i).locator('mark')).toHaveCount(1);
      await expect(groups.nth(i).locator('mark')).toHaveText(new RegExp(lang === 'en' ? 'Start here' : '推荐起点'));
    }
    await directory.locator('nav a[href="#directory-film"]').click();
    await expect(page.locator('#directory-heading-film')).toBeInViewport();
    for (const [id, target] of [['f1160','#full-film video'],['rbd','#full-film video'],['cg','#cg-reel video']]) {
      await directory.locator('[data-directory-page="'+id+'"]').click();
      await expect(page.locator(target).first()).toBeAttached();
      await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+lang));
      await page.goBack();
      await expect(directory).toBeVisible();
    }
    await page.locator('[data-language]').click();
    const next = lang === 'zh' ? 'en' : 'zh';
    await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+next));
    await expect(directory.locator('[data-directory-page="ocean"]')).toHaveAttribute('href',new RegExp('lang='+next));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });
}

for (const lang of ['en','zh']) {
  test('both Aim High titles open the exact CV credit in '+lang, async ({page})=>{
    await page.goto((lang==='en'?'/projects.html':'/projects-zh.html')+'?lang='+lang);
    const field=page.getByRole('searchbox');
    const cards=page.locator('.directory-grid li:not([hidden]) .directory-card');
    for(const term of ['潮·跃','Aim High']){
      await field.fill(term);
      await expect(cards).toHaveCount(1);
      await expect(cards).toHaveAccessibleName(lang==='en'?'Aim High':'潮·跃');
      await expect(cards).toHaveAttribute('href',new RegExp('cv'+(lang==='zh'?'-zh':'')+'\\.html\\?lang='+lang+'#cv-aim-high$'));
      await cards.click();
      const credit=page.locator('#cv-aim-high');
      await expect(page).toHaveURL(url=>url.hash==='#cv-aim-high');
      await expect(credit).toHaveJSProperty('open',true);
      await expect(credit.locator('.cv-project-role')).toHaveText(lang==='en'?'Visual Effects Supervisor':'视觉特效指导');
      await expect(credit.locator('.cv-project-role')).toBeInViewport();
      await page.goBack({waitUntil:'domcontentloaded'});
      await expect(field).toHaveValue(term);
    }
    await cards.click();
    await page.locator('[data-language]').click();
    const otherRole=lang==='en'?'视觉特效指导':'Visual Effects Supervisor';
    await expect(page.locator('#cv-aim-high .cv-project-role')).toHaveText(otherRole);
    await expect(page).toHaveURL(url=>url.hash==='#cv-aim-high');
    await page.reload({waitUntil:'domcontentloaded'});
    await expect(page.locator('#cv-aim-high .cv-project-role')).toBeInViewport();
  });

  test('find projects in either language and keep the search on return in '+lang, async ({page,isMobile})=>{
    await page.goto((lang==='en'?'/en.html?lang=en':'/index.html?lang=zh')+'#work');
    const searchLink=page.locator('#work').getByRole('link',{name:lang==='en'?'Find a project':'查找项目',exact:true});
    if(isMobile) await searchLink.tap();
    else await searchLink.click();
    const directory=page.locator('.project-directory'), field=directory.getByRole('searchbox');
    await expect(page).toHaveURL(url=>url.searchParams.get('lang')===lang && url.hash==='#directory-query');
    await expect(field).toBeFocused();
    await expect(field).toBeInViewport();
    const cards=directory.locator('li:not([hidden]) .directory-card');
    await field.fill(lang==='en'?'绑定':'rigging');
    await expect(cards.first()).toContainText('F1160');
    await field.press('Enter');
    await expect(cards.first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#full-film video').first()).toBeAttached();
    await page.goBack({waitUntil:'domcontentloaded'});
    await expect(field).toHaveValue(lang==='en'?'绑定':'rigging');
    await field.fill('Ｕｎｒｅａｌ');
    await expect(cards).toHaveCount(3);
    await expect(cards.filter({hasText:'Edge of Time'})).toHaveCount(1);
    await page.locator('[data-language]').click();
    await expect(field).toHaveValue('Ｕｎｒｅａｌ');
    await expect(cards).toHaveCount(3);
    await page.reload({waitUntil:'domcontentloaded'});
    await expect(cards).toHaveCount(3);
    await field.fill('水面');
    await expect(directory.locator('#directory-research')).toBeVisible();
    await expect(cards.filter({hasText:'OceanScope'}).first()).toBeVisible();
    await field.fill('nomatch12345');
    await expect(cards).toHaveCount(0);
    await expect(directory.getByRole('status')).toContainText(lang==='en'?'没有找到项目':'No projects found');
    await directory.locator('[data-directory-clear]').click();
    await expect(field).toBeFocused();
    await expect(cards).toHaveCount(16);
    expect(new URL(page.url()).searchParams.has('q')).toBe(false);
    await field.fill('Sci Fi Gun');
    await expect(cards).toHaveCount(1);
    await field.press('Escape');
    await expect(cards).toHaveCount(16);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });

  test('the '+lang+' VFX route covers name six projects and lead to the three first stops', async ({page,isMobile})=>{
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    const open=link=>isMobile?link.tap():link.click();
    await open(page.locator('.vfx-entry'));
    const routes=page.locator('.vfx-routes > a');
    const stage=['#cg-reel','#breakdown','#motion-reel'];
    const names=[['F1160','KIA'],['Explosion',lang==='en'?'Free Guy':'失控玩家'],['OnePlus Buds2',lang==='en'?'To Be Hero X':'凸变英雄X']];
    for(const [i,pair] of names.entries()){
      const link=routes.nth(i);
      for(const [j,label] of pair.entries()){
        const figure=link.locator('figure').nth(j);
        await expect(figure.locator('figcaption')).toContainText(label);
        await expect(figure.locator('figcaption')).toBeVisible();
        await expect.poll(()=>figure.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
      }
      await open(link);
      await expect(page).toHaveURL(url=>url.hash===stage[i]);
      await expect(page.locator(stage[i]).first()).toBeVisible();
      await page.goBack({waitUntil:'domcontentloaded'});
      await expect(routes).toHaveCount(3);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });
}
