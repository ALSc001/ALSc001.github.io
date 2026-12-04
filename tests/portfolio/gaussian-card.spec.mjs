import { test, expect } from '@playwright/test';

for (const lang of ['en','zh']) {
  test('HD smoke and water recordings play, seek and show matched plates in '+lang, async ({page,isMobile}) => {
    const press=el=>isMobile?el.tap():el.click();
    await page.goto('/projects/gaussian-media'+(lang==='zh'?'-zh':'')+'.html#smoke-capture');
    const section=page.locator('#smoke-capture'), video=section.locator('video');
    const timeline=section.getByRole('slider'), choice=section.getByRole('combobox');
    for(const [id,seconds] of [['smoke-hd',2],['smoke-hd-stats',16],['smoke-hd-gs',2],['water-hd',2],['water-eight',3.5],['water-eight-detail',3.5]]){
      if(id==='water-hd')await press(section.locator('[data-record-medium="water"]'));
      await choice.selectOption(id);
      await expect(video).toHaveAttribute('src',new RegExp(id+'\\.mp4$'));
      await expect(timeline).toHaveAttribute('max',String(seconds));
      await timeline.fill('0.5');
      await press(section.locator('[data-record-play]'));
      await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(0.55);
      await press(section.locator('[data-record-play]'));
      expect(await video.evaluate(el=>el.paused)).toBe(true);
    }
    const lab=page.locator('#gs-compare');
    await press(lab.locator('[data-gs-medium="smoke"]'));
    for(const camera of ['030-HD','R012']){
      await press(lab.locator('[data-gs-camera="'+camera+'"]'));
      await lab.locator('[data-gs-layer]').selectOption('vdb');
      const plate=lab.locator('[data-gs-image="right"]');
      await expect(plate).toHaveAttribute('src',new RegExp(camera+'-vdb\\.webp$'));
      await expect.poll(()=>plate.evaluate(el=>el.naturalWidth)).toBe(1920);
    }
    await press(lab.locator('[data-gs-medium="water"]'));
    await lab.locator('[data-gs-layer]').selectOption('png');
    await press(lab.locator('[data-gs-view="detail"]'));
    await lab.locator('[data-gs-frame]').fill('1071');
    await expect(lab.locator('.gs-water-native').last()).toHaveAttribute('src',/1071\.webp$/);
    await expect(lab.locator('.gs-plates')).toHaveAttribute('data-water-pass','png');
  });
}

test('the water cover opens in wipe and keeps native frames during playback', async ({page}) => {
  const older=[];
  page.on('request',request=>{if(/\/gaussian\/water-(gs|ref|png)\.webp$/.test(request.url()))older.push(request.url())});
  const home='/en.html?lang=en', anchor='#gaussian-card';
  await page.goto(home+anchor);
  const card=page.locator(anchor), frame=card.locator('[data-gs-frame]');
  const left=card.locator('[data-gs-image="left"]'), right=card.locator('[data-gs-image="right"]');
  await expect(card.locator('[data-gs-medium]').first()).toHaveAttribute('data-gs-medium','water');
  await expect(card.locator('[data-gs-medium="water"]')).toHaveAttribute('aria-pressed','true');
  await expect(frame).toHaveValue('1079');
  await expect(right).toHaveAttribute('src',/water-hd\/gs-1076\.webp$/);
  await right.scrollIntoViewIfNeeded();
  await expect.poll(()=>right.evaluate(img=>img.naturalWidth)).toBe(3456);
  expect(await right.evaluate(img=>img.clientWidth/img.parentElement.clientWidth)).toBeCloseTo(2,1);
  await expect(card.locator('.gs-plates')).toHaveAttribute('data-view','wipe');
  await expect(card.locator('[data-gs-view], .gs-locator')).toHaveCount(0);
  await expect(card.locator('[data-gs-cut]')).toBeVisible();
  await card.locator('[data-gs-cut]').fill('62');
  await expect(left).toHaveAttribute('src',/water-hd\/mesh-1076\.webp$/);
  await card.locator('[data-gs-layer]').selectOption('png');
  await expect(card.locator('[data-gs-cut]')).toHaveValue('62');
  await card.locator('[data-gs-cut]').press('ArrowRight');
  await expect(card.locator('[data-gs-cut]')).toHaveValue('63');
  await frame.fill('1048');
  await frame.fill('1095');
  await expect(left).toHaveAttribute('src',/water-hd\/mesh-1092\.webp$/);
  await expect(right).toHaveAttribute('src',/water-hd\/png-1092\.webp$/);
  const play=card.locator('[data-gs-play]');
  await play.click();
  await expect.poll(()=>frame.inputValue()).not.toBe('1095');
  await play.click();
  const group=1048+Math.floor((Number(await frame.inputValue())-1048)/4)*4;
  await expect(right).toHaveAttribute('src',new RegExp('png-'+group+'\\.webp$'));
  expect(older).toEqual([]);
  await page.goto(home+'&cam=030&compare=wipe'+anchor);
  await expect(card.locator('[data-gs-camera="030"]')).toHaveAttribute('aria-pressed','true');
  await page.goto(home+'&waterFrame=1081'+anchor);
  await expect(frame).toHaveValue('1081');
  await expect(card.locator('[data-gs-medium="water"]')).toHaveAttribute('aria-pressed','true');
  await page.goto(home+'&media=water&compare=detail&wipe=71'+anchor);
  await expect(card.locator('.gs-plates')).toHaveAttribute('data-view','wipe');
  await expect(card.locator('[data-gs-cut]')).toHaveValue('71');
  await expect(frame).toHaveValue('1048');
});

test('the Gaussian card opens the paper or continues its selected view', async ({ page, context }) => {
  await page.goto('/en.html?lang=en');
  const card = page.locator('#gaussian-card');
  const compare = page.locator('#gs-compare');
  await card.locator('[data-gs-medium="smoke"]').click();
  await card.locator('[data-gs-camera="030-HD"]').click();
  await card.locator('[data-gs-layer]').selectOption('vdb');
  await card.locator('[data-gs-cut]').fill('68');

  await card.getByRole('link', { name: 'Open study' }).click();
  await expect(page.locator('.gs-intro h1')).toBeInViewport();
  expect(new URL(page.url()).hash).toBe('');
  await page.goBack();
  await expect(card).toBeInViewport();
  await card.getByRole('link', { name: 'More comparisons' }).click();
  await expect(compare).toBeInViewport();
  await expect(compare.locator('[data-gs-camera="030-HD"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(compare.locator('[data-gs-layer]')).toHaveValue('vdb');
  await expect(compare.locator('[data-gs-cut]')).toHaveValue('68');
  await page.goBack();

  await card.locator('[data-gs-medium="water"]').click();
  await card.locator('[data-gs-layer]').selectOption('png');
  await card.locator('[data-gs-frame]').fill('1071');
  await page.locator('[data-language]').click();
  const resume = card.getByRole('link', { name: '看更多对照' });
  const recipient = await context.newPage();
  await recipient.goto(await resume.evaluate(link => link.href));
  const restored = recipient.locator('#gs-compare');
  await expect(restored).toBeInViewport();
  await expect(restored).toHaveAttribute('data-medium', 'water');
  await expect(restored.locator('[data-gs-frame]')).toHaveValue('1071');
  await expect(restored.locator('[data-gs-layer]')).toHaveValue('png');
  await expect(recipient.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await recipient.close();
  await card.getByRole('link', { name: '看研究' }).click();
  await expect(page.locator('.gs-intro h1')).toBeInViewport();
});

for (const lang of ['en', 'zh']) {
  test(`the HD smoke cover opens and resumes the matched frame in ${lang}`, async ({ page, isMobile }) => {
    const home = lang === 'en' ? '/en.html' : '/index.html';
    await page.goto(home + '?lang=' + lang + '#gaussian-card');
    const card = page.locator('#gaussian-card');
    const first = card.locator('[data-gs-camera="030-HD"]');
    const press = button => isMobile ? button.tap() : button.click();
    await press(card.locator('[data-gs-medium="smoke"]'));
    await expect(card.locator('.gs-plates')).toHaveAttribute('data-view','wipe');
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('[data-gs-camera="c00"]')).toBeHidden();
    for (const [side, pass] of [['left','ref'], ['right','raw']]) {
      const image = card.locator(`[data-gs-image="${side}"]`);
      await expect(image).toHaveAttribute('src', new RegExp('smoke-030-HD-' + pass));
      await expect.poll(() => image.evaluate(node => node.naturalWidth)).toBe(1920);
    }
    await card.locator('[data-gs-cut]').fill('73');
    await expect(card.locator('[data-gs-cut]')).toHaveValue('73');
    await expect(card.locator('[data-gs-view], .gs-locator')).toHaveCount(0);
    await press(card.locator('[data-gs-camera="R012"]'));
    await page.reload();
    await expect(card.locator('[data-gs-camera="R012"]')).toHaveAttribute('aria-pressed', 'true');
    await press(card.locator('[data-gs-medium="water"]'));
    await press(card.locator('[data-gs-play]'));
    await expect.poll(() => card.locator('[data-gs-frame]').inputValue()).not.toBe('1079');
    await press(card.locator('[data-gs-play]'));
    await press(card.locator('[data-gs-medium="smoke"]'));
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('[data-gs-continue]')).toHaveAttribute('href', /#gs-compare$/);
    await press(card.locator('[data-gs-continue]'));
    const compare=page.locator('#gs-compare');
    await expect(compare).toBeInViewport();
    await expect(compare.locator('[data-gs-image="right"]')).toHaveAttribute('src', /smoke-030-HD-raw/);
    await press(compare.locator('[data-gs-camera="c00"]'));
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
