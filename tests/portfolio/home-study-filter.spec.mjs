import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`the homepage lists two current studies and marks the selected preview in ${lang}`, async ({page, isMobile}) => {
    await page.goto(lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh');
    await expect(page.locator('.artist-status')).toHaveText(lang === 'en' ? 'Two studies in progress' : '两项研究进行中');
    const press = control => isMobile ? control.tap() : control.click();
    const group = page.locator('[data-folio-filter="research"]');
    await press(group);
    await expect(group).toHaveAttribute('aria-pressed', 'true');
    const shown = page.locator('.folio-grid [data-project-tile]:visible');
    await expect(shown).toHaveCount(2);
    expect(await shown.evaluateAll(cards => cards.map(card => card.dataset.projectTile).sort())).toEqual(['inverse', 'reconstruction']);
    const selected = page.locator('#archive-edge [data-choice="1"]');
    if (!isMobile) {
      await selected.hover();
      await expect(selected.locator('span')).toHaveCSS('background-size', /^100%/);
      await expect(selected).toHaveAttribute('aria-pressed', 'false');
    }
    await press(selected);
    await expect(selected).toHaveAttribute('aria-pressed', 'true');
    await expect(selected.locator('span')).toHaveCSS('background-size', /^100%/);
    await expect(page.locator('#archive-edge .archive-screen img')).toHaveAttribute('src', /paper\.webp$/);
  });
}
