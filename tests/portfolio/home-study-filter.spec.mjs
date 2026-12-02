import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test(`changing filters from a shared research card survives a reload in ${lang}`, async ({page}) => {
    const home=lang==='en'?'/en.html':'/index.html';
    await page.goto(home+'?lang='+lang+'&filter=research#paper-evidence');
    const tools=page.locator('[data-folio-filter="tools"]');
    await tools.click();
    await expect(page).toHaveURL(/#work$/);
    await page.reload();
    await expect(tools).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#houdini-card')).toBeVisible();
    await expect(page.locator('#reconstruction-card')).toBeHidden();
  });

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
