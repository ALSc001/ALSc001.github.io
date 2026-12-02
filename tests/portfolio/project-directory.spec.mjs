import { test, expect } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`project directory lists all thirteen projects and opens its featured work in ${lang}`, async ({page}) => {
    await page.goto(lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh');
    await page.getByRole('contentinfo').getByRole('link', {name: lang === 'en' ? 'Project index' : '项目目录', exact: true}).click();
    const directory = page.locator('.project-directory');
    const groups = directory.locator('.directory-group');
    await expect(groups).toHaveCount(3);
    for (const [i, count] of [3,3,7].entries()) {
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
