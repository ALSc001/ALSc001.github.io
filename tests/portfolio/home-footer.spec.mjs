import { test, expect } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`home contact anchor and footer destinations in ${lang}`, async ({ page, isMobile }) => {
    const entry = lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    await page.goto(entry + '#contact');
    const footer = page.getByRole('contentinfo');
    const heading = footer.getByRole('heading', { name: lang === 'en' ? 'Get in touch' : '项目交流', exact: true });
    await expect(heading).toBeInViewport();
    const about = footer.locator('section').filter({ has: page.getByRole('heading', { name: lang === 'en' ? 'About' : '关于我', exact: true }) });
    const bio = await about.locator('p').innerText();
    expect(bio).toContain(lang === 'en' ? 'Texas A&M University' : '德州农工大学');
    expect((await page.locator('.artist-bio').innerText()).startsWith(bio)).toBe(true);
    const email = footer.getByRole('link', { name: 'scoutalchemist001@gmail.com' });
    await expect(email).toHaveAttribute('href', 'mailto:scoutalchemist001@gmail.com');
    if (isMobile) {
      for (const link of await footer.getByRole('link').all()) {
        const box = await link.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
      }
    } else {
      await page.goto(entry);
      await page.locator('.folio-mast .nav-contact').click();
      await expect(heading).toBeInViewport();
    }
    for (const [label, destination] of [
      ['Fluid Parameter Lab', 'tools'],
      [lang === 'en' ? 'View CV' : '查看履历', 'cv'],
      [lang === 'en' ? 'Project index' : '项目目录', 'projects']
    ]) {
      await footer.getByRole('link', { name: label, exact: true }).click();
      await expect(page.locator('body')).toHaveAttribute('data-page', destination);
      await expect(page.locator('html')).toHaveAttribute('lang', new RegExp('^' + lang));
      await page.goBack();
      await expect(footer.locator('#home-contact-title')).toBeVisible();
    }
  });
}
