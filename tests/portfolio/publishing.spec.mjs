import { test, expect } from '@playwright/test';

test('home remembers a language change and opens the research overview', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('[data-language]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', /^zh/);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', /^zh/);
  await page.locator('.home-routes').getByRole('link', { name: /研究项目/ }).click();
  await expect(page).toHaveURL(/research-tools-zh\.html\?lang=zh/);
  await expect(page.locator('#ongoing-studies')).toBeVisible();
});

for (const lang of ['en', 'zh']) {
  test(`the ${lang} artist route and CV download work`, async ({ page, request }) => {
    await page.goto(lang === 'en' ? '/en.html' : '/index.html?lang=zh');
    await page.locator('.vfx-entry').click();
    await expect(page.locator('html')).toHaveAttribute('lang', new RegExp('^' + lang));
    const reel = page.locator('a[href*="cg-demo-reel.html"]').first();
    await expect(reel).toBeVisible();
    await reel.click();
    await expect(page.locator('video').first()).toBeVisible();
    await page.goto(lang === 'en' ? '/cv.html' : '/cv-zh.html');
    const pdf = page.locator(`a[href$="ALSc001-CV-${lang}.pdf"]`).first();
    await expect(pdf).toBeVisible();
    const response = await request.get(new URL(await pdf.getAttribute('href'), page.url()).href);
    expect(response.ok()).toBeTruthy();
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });
}
