import { test, expect } from '@playwright/test';

test('the Gaussian card opens the paper or continues its selected view', async ({ page, context }) => {
  await page.goto('/en.html?lang=en');
  const card = page.locator('#gaussian-card');
  const compare = page.locator('#gs-compare');
  await card.locator('[data-gs-camera="030"]').click();
  await card.locator('[data-gs-view="wipe"]').click();
  await card.locator('[data-gs-cut]').fill('68');

  await card.getByRole('link', { name: 'Open study' }).click();
  await expect(page.locator('.gs-intro h1')).toBeInViewport();
  expect(new URL(page.url()).hash).toBe('');
  await page.goBack();
  await expect(card).toBeInViewport();
  await card.getByRole('link', { name: 'More comparisons' }).click();
  await expect(compare).toBeInViewport();
  await expect(compare.locator('[data-gs-camera="030"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(compare.locator('[data-gs-layer]')).toHaveValue('gradePair');
  await expect(compare.locator('[data-gs-cut]')).toHaveValue('68');
  await page.goBack();

  await card.locator('[data-gs-medium="water"]').click();
  await card.locator('[data-gs-frame]').fill('1071');
  await page.locator('[data-language]').click();
  const resume = card.getByRole('link', { name: '看更多对照' });
  const recipient = await context.newPage();
  await recipient.goto(await resume.evaluate(link => link.href));
  const restored = recipient.locator('#gs-compare');
  await expect(restored).toBeInViewport();
  await expect(restored).toHaveAttribute('data-medium', 'water');
  await expect(restored.locator('[data-gs-frame]')).toHaveValue('1071');
  await expect(recipient.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await recipient.close();
  await card.getByRole('link', { name: '看研究' }).click();
  await expect(page.locator('.gs-intro h1')).toBeInViewport();
});

for (const lang of ['en', 'zh']) {
  test(`the first smoke fit opens and resumes the matched frame in ${lang}`, async ({ page, isMobile }) => {
    const home = lang === 'en' ? '/en.html' : '/index.html';
    await page.goto(home + '?lang=' + lang + '#gaussian-card');
    const card = page.locator('#gaussian-card');
    const first = card.locator('[data-gs-camera="c00"]');
    const press = button => isMobile ? button.tap() : button.click();
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    for (const [side, pass] of [['left','ref'], ['right','fit']]) {
      const image = card.locator(`[data-gs-image="${side}"]`);
      await expect(image).toHaveAttribute('src', new RegExp('first-fit-f1175-c00-' + pass));
      await expect.poll(() => image.evaluate(node => node.naturalWidth)).toBeGreaterThan(0);
    }
    await press(card.locator('[data-gs-view="wipe"]'));
    await card.locator('[data-gs-cut]').fill('73');
    await expect(card.locator('[data-gs-cut]')).toHaveValue('73');
    await press(card.locator('[data-gs-view="detail"]'));
    await expect(card.locator('.gs-locator img')).toHaveAttribute('src', /first-fit-f1175-c00-fit/);
    await press(card.locator('[data-gs-camera="029"]'));
    await page.reload();
    await expect(card.locator('[data-gs-camera="029"]')).toHaveAttribute('aria-pressed', 'true');
    await press(card.locator('[data-gs-medium="water"]'));
    await press(card.locator('[data-gs-play]'));
    await expect.poll(() => card.locator('[data-gs-frame]').inputValue()).not.toBe('1048');
    await press(card.locator('[data-gs-play]'));
    await press(card.locator('[data-gs-medium="smoke"]'));
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('[data-gs-continue]')).toHaveAttribute('href', /#gs-compare$/);
    await press(card.locator('[data-gs-continue]'));
    const compare=page.locator('#gs-compare');
    await expect(compare).toBeInViewport();
    await expect(compare.locator('[data-gs-image="right"]')).toHaveAttribute('src', /first-fit-f1175-c00-fit/);
    await expect(compare.locator('[data-gs-layer]')).toBeHidden();
    await press(compare.locator('[data-gs-camera="029"]'));
    await expect(compare.locator('[data-gs-layer]')).toBeVisible();
    await compare.locator('[data-gs-layer]').selectOption('png');
    await page.reload();
    await expect(compare.locator('[data-gs-image="right"]')).toHaveAttribute('src', /smoke-029-png/);
    await press(compare.locator('[data-gs-medium="water"]'));
    await expect(compare.locator('[data-gs-timing]')).toContainText('0.797');
    await press(compare.locator('[data-gs-medium="smoke"]'));
    await expect(compare.locator('[data-gs-camera="c00"]')).toHaveAttribute('aria-pressed','true');
    await expect(compare.locator('[data-gs-timing]')).toBeHidden();
    const smoke=page.locator('#gs-smoke-verdict');
    await press(smoke.locator('[data-verdict-route="volume"]'));
    await press(smoke.locator('[data-verdict-setting="1"]'));
    await expect(smoke.locator('[data-verdict-route="volume"]')).toContainText('94.819 ms');
    await expect(smoke.locator('[data-verdict-fps]')).toContainText('10.4 FPS');
    await expect(smoke.locator('[data-verdict-metrics]')).toContainText('0.047918');
    const water=page.locator('#gs-water-verdict');
    await press(water.locator('[data-verdict-setting="1"]'));
    await expect(water.locator('[data-verdict-route="splats"]')).toContainText('1.762 ms');
    const csv=water.locator('a[download]');
    const response = await page.request.get(await csv.evaluate(el => el.href));
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('Mesh,1536,0.79695,0.8728');
    const legacy = new URL(page.url());
    legacy.search = new URLSearchParams({lang, smoke:'png'});
    legacy.hash = 'gs-compare';
    await page.goto(legacy.href);
    await expect(compare.locator('[data-gs-camera="029"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(compare.locator('[data-gs-image="right"]')).toHaveAttribute('src', /smoke-029-png/);
  });
}
