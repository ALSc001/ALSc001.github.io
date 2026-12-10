import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test('return to the filtered wave study and its frame in '+lang, async ({page, isMobile}) => {
    const home=lang==='en'?'/en.html?lang=en':'/index.html?lang=zh';
    const open=link=>isMobile?link.tap():link.click();
    await page.goto(home);
    const filter=page.locator('[data-folio-filter="research"]');
    await open(filter);
    await expect(page.locator('.wall-filter-note')).toHaveText(lang==='en'?'2 studies in progress':'2 项在研');
    // the wave study's own card lives on Research & tools; the home page carries it through the plug-in card
    await expect(page.locator('#houdini-card')).toBeVisible();
    await page.goto(lang==='en'?'/research-tools.html?lang=en':'/research-tools-zh.html?lang=zh');
    const card=page.locator('#inverse-card'), title=card.locator('h2 a');
    await open(card.locator('[data-wave-run="3"]'));
    await open(card.locator('[data-wave-delta]'));
    await card.locator('#wave-card-frame').fill('21');
    await open(card.locator('.folio-foot a').last());
    await expect(page.locator('body')).toHaveAttribute('data-study','inverse');
    await page.goBack({waitUntil:'domcontentloaded'});
    await expect(card.locator('[data-wave-run="3"]')).toHaveAttribute('aria-pressed','true');
    await expect(card.locator('[data-wave-delta]')).toHaveAttribute('aria-pressed','true');
    await expect(card.locator('#wave-card-frame')).toHaveValue('21');
    await page.reload({waitUntil:'domcontentloaded'});
    await expect(card.locator('#wave-card-frame')).toHaveValue('21');
  });
}

test('the card return link keeps a selected portfolio cover across language changes', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/en.html?lang=en');
  await page.locator('[data-folio-filter="fx"]').click();
  const card=page.locator('#archive-edge'), title=card.locator('h3 a');
  await card.locator('[data-choice="1"]').click();
  await title.focus();
  await title.press('Enter');
  await expect(page.locator('body')).toHaveAttribute('data-page-id','edge');
  await page.locator('[data-language]').click();
  const back=page.locator('.back-wall');
  await expect(back).toHaveAttribute('href',/filter=fx.*#archive-edge$/);
  await page.reload({waitUntil:'domcontentloaded'});
  await back.click();
  await expect(title).toBeInViewport({ratio:1});
  await expect(title).toHaveClass(/wall-return-mark/);
  await expect(title).toHaveCSS('animation-name','none');
  await expect(page.locator('[data-folio-filter="fx"]')).toHaveAttribute('aria-pressed','true');
  await expect(card.locator('[data-choice="1"]')).toHaveAttribute('aria-pressed','true');
  await expect(card.locator('.archive-screen img')).toHaveAttribute('src',/paper.webp$/);
});
