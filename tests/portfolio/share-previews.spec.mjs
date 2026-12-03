import { expect, test } from '@playwright/test';

const cases = [
  ['oneplus-pad', /OnePlus Pad/, 'padClip=2&t=4.44#pad-shots'],
  ['kia', /KIA/, 'cut=forest&t=1.24#kia-shots'],
  ['sci-fi-gun', /Sci-Fi Gun/, 'hdaFrame=72#hda-comparison'],
  ['inverse-waves', /parameter inference/i, 'point=2&versus=5&p05Frame=1193#inverse-replay'],
  ['gaussian-media', /gaussian/i, 'media=water&waterFrame=1071#gs-compare'],
];

test('shared editions open in their advertised language after a different language was saved', async ({page}) => {
  await page.goto('/en.html');
  await page.locator('[data-language]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  for (const path of ['/cv.html', '/projects.html', '/projects/kia.html?cut=forest#kia-shots']) {
    await page.goto(path);
    await expect(page.locator('[data-language]')).toHaveAccessibleName('Switch to Chinese');
    await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === path);
  }
  // The neutral homepage still remembers the visitor's own choice.
  await page.goto('/');
  await expect(page.locator('[data-language]')).toHaveAccessibleName('切换到英语');
  await page.locator('[data-language]').click();
  await page.goto('/projects/oceanscope.html');
  await expect(page.locator('[data-language]')).toHaveAccessibleName('切换到英语');
});

for (const [slug, projectName, view] of cases) {
  test(`${slug} serves localized previews and keeps the shared view`, async ({ page, request }) => {
    const base = '/projects/'+slug;
    for (const lang of ['en','zh']) {
      const path = base+(lang === 'zh' ? '-zh' : '')+'.html';
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const meta = await page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html,'text/html');
        return Object.fromEntries([...doc.querySelectorAll('head meta[content]')].map(tag => [
          tag.getAttribute('property') || tag.name, tag.content
        ]));
      }, await response.text());
      expect(meta['og:title']).toBe(meta['twitter:title']);
      expect(meta['og:title']).toContain('Scout Liao');
      expect(meta['og:description']).toBe(meta.description);
      expect(meta['twitter:description']).toBe(meta.description);
      expect(meta['og:locale']).toBe(lang === 'en' ? 'en_US' : 'zh_CN');
      if (lang === 'en') {
        expect(meta['og:title']).toMatch(projectName);
        expect(meta.description).not.toMatch(/[\u3400-\u9fff]/u);
      } else {
        expect(meta.description).toMatch(/[\u3400-\u9fff]/u);
      }
      expect(meta['og:url']).toBe('https://alsc001.github.io'+path);
      expect(meta['twitter:card']).toBe('summary_large_image');
      expect(meta['twitter:image']).toBe(meta['og:image']);
      expect(meta['twitter:image:alt']).toBe(meta['og:image:alt']);
      expect(meta['og:image']).toBe('https://alsc001.github.io/share/'+slug+'.jpg');
      const cover = await request.get('/share/'+slug+'.jpg');
      expect(cover.status()).toBe(200);
      expect(cover.headers()['content-type']).toContain('image/jpeg');
    }
    await page.goto(base+'.html?lang=en&'+view);
    const fragment = new URL(page.url()).hash;
    await page.locator('[data-language]').click();
    const translated = new URL(page.url());
    expect(translated.pathname).toBe(base+'-zh.html');
    expect(translated.hash).toBe(fragment);
    for (const [key, value] of new URLSearchParams(view.split('#')[0])) {
      expect(translated.searchParams.get(key)).toBe(value);
    }
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content','zh_CN');
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content',/[\u3400-\u9fff]/u);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  });
}
