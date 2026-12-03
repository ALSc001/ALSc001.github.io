import { test, expect } from '@playwright/test';

test('the paper outline follows reading position and restores a linked forecast', async ({ page, isMobile }) => {
  await page.goto('/projects/ocean-reconstruction.html?lang=en#parameter-comparison');
  const outline = page.locator('.paper-toc');
  const current = outline.locator('[aria-current="location"]');
  const toggle = outline.locator('.paper-toc-toggle');
  const jump = async (hash) => {
    if (isMobile) await toggle.click();
    await outline.locator(`a[href="${hash}"]`).click();
    await expect(page).toHaveURL(url => url.hash === hash);
    await expect(current).toHaveAttribute('href', hash);
    if (isMobile) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  };

  await expect(current).toHaveAttribute('href', '#parameter-comparison');
  await jump('#wr-pane-0');
  await jump('#wr-pane-1');
  await expect(page.locator('#wr-pane-1')).toBeVisible();
  await page.locator('[data-wr-horizon="1"]').click();
  await expect(page.locator('[data-wr-error]')).toContainText('4.41%');

  await page.goBack();
  await expect(current).toHaveAttribute('href', '#wr-pane-0');
  await expect(page.locator('#wr-pane-0')).toBeVisible();
  await page.goForward();
  await page.reload();
  await expect(current).toHaveAttribute('href', '#wr-pane-1');
  await expect(page.locator('#wr-pane-1')).toBeVisible();

  await page.locator('#capture-review').evaluate(section => section.scrollIntoView());
  await expect(current).toHaveAttribute('href', '#capture-review');
  await page.locator('[data-language]').click();
  await expect(current).toHaveAttribute('href', '#capture-review');
  await expect(current).toHaveText('版本对照与测速');
  if (isMobile) {
    await toggle.click();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
});

test('a wave candidate opens the matching replay and carries its frame to Houdini', async ({ page }) => {
  await page.goto('/projects/inverse-waves.html?lang=en#wave-candidates');
  await page.locator('[data-open-candidate="4"]').click();
  const replay = page.locator('#inverse-replay');
  await expect(page).toHaveURL(url => url.hash === '#inverse-replay');
  await expect(replay.locator('[data-col-a]')).toHaveText('C5');
  await expect(replay.locator('[data-col-b]')).toHaveText('C3');
  await replay.locator('[data-inv-frame]').fill('54');
  await expect(replay.locator('[data-inv-clock]')).toContainText('1205');
  const handoff = new URL(await page.locator('[data-open-wave-case]').getAttribute('href'));
  expect(handoff.hash).toBe('#p05-flow');
  expect(handoff.searchParams.get('labFlowSet')).toBe('5');
  expect(handoff.searchParams.get('labFlowFrame')).toBe('54');
  await page.locator('[data-language]').click();
  await expect(replay.locator('[data-inv-clock]')).toContainText('帧 1205');
  await expect(replay.locator('[data-col-a]')).toHaveText('C5');
});

test('the milk paper keeps its Houdini view when changing language', async ({ page }) => {
  await page.goto('/projects/inverse-waves.html?lang=en#milk-gallery');
  const gallery = page.locator('#milk-gallery');
  await gallery.getByRole('combobox').selectOption('2');
  await gallery.getByRole('button', { name: 'D · Validation' }).click();
  await gallery.getByRole('slider').fill('11');
  await page.locator('[data-language]').click();
  await expect(gallery.getByRole('combobox')).toHaveValue('2');
  await expect(gallery.getByRole('button', { name: 'D 机 · 验证' })).toHaveAttribute('aria-pressed', 'true');
  await expect(gallery.locator('output')).toHaveText('F1023');
  const pipeline = page.locator('#milk-network');
  await pipeline.getByRole('button', { name: /合并五帧/ }).click();
  await expect(pipeline.locator('.chapter-note:visible')).toContainText('+4.1158 mm');
});

test('a tool chapter stays in view after a language switch', async ({ page, isMobile }) => {
  await page.goto('/projects/parameter-lab-milk.html?lang=en#milk-gallery');
  const toc = page.getByRole('navigation', { name: 'On this page' });
  const active = page.locator('.tool-layout .paper-toc [aria-current="location"]');
  await expect(active).toHaveAttribute('href', '#milk-gallery');
  if (isMobile) await toc.getByRole('button').click();
  await toc.getByRole('link', { name: 'Panel tour' }).click();
  await expect(active).toHaveAttribute('href', '#milk-workflow');
  await page.goBack();
  await expect(active).toHaveAttribute('href', '#milk-gallery');
  await page.goForward();
  await expect(active).toHaveAttribute('href', '#milk-workflow');
  await page.locator('[data-language]').click();
  await expect(active).toHaveText('面板导览');
  await expect(page.locator('#milk-workflow h2')).toBeInViewport();
  expect(await page.locator('#milk-workflow').evaluate(section => {
    const nav=document.querySelector('.tool-layout .paper-toc');
    const aside=nav.getBoundingClientRect(), area=section.getBoundingClientRect();
    return nav.querySelector('button').offsetHeight ? area.top>=aside.bottom-1 : aside.right<=area.left;
  })).toBe(true);
});

const toolSubsections = [
  ['oceanscope-en', 'ocean-observations'],
  ['ocean-parameter-lab', 'lab-experiments'],
  ['parameter-lab-ocean', 'lab-progress'],
  ['parameter-lab-milk', 'milk-gallery'],
];

for (const [slug, target] of toolSubsections) {
  test(`the ${slug} outline restores its subsection in both languages`, async ({ page, isMobile }) => {
    await page.goto(`/projects/${slug}.html?lang=en#${target}`);
    const nav = page.locator('.tool-layout .paper-toc');
    const current = nav.locator('[aria-current="location"]');
    const child = nav.locator(`ul ul a[href="#${target}"]`);
    const top = nav.getByRole('link').first();
    await expect(current).toHaveAttribute('href', '#' + target);
    if (isMobile) await nav.getByRole('button').tap();
    await expect(child).toBeVisible();
    if (isMobile) await top.tap();
    else await top.press('Enter');
    await expect(page).toHaveURL(url => url.hash === '#lab-overview' || url.hash === '#ocean-overview');
    await page.goBack();
    await expect(current).toHaveAttribute('href', '#' + target);
    await page.locator('[data-language]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(current).toHaveAttribute('href', '#' + target);
    await page.reload();
    await expect(current).toHaveAttribute('href', '#' + target);
    await expect(page.locator('#' + target)).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
