import { expect, test } from '@playwright/test';

for (const lang of ['en','zh']) {
  test(`the ${lang} home opens both studies and the full panel demo`, async ({page,isMobile}) => {
    test.setTimeout(60000);
    const open = link => isMobile ? link.tap() : link.click();
    const home = lang==='en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    await page.goto(home, {waitUntil:'domcontentloaded'});
    const studies=page.locator('.home-studies'), summary=studies.locator('summary');
    const links=studies.getByRole('link');
    await expect(studies.locator('nav')).toBeHidden();
    await open(summary);
    await expect(links).toHaveCount(2);
    for(const image of await studies.locator('img').all()){
      await expect.poll(()=>image.evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
    }
    await open(page.locator('[data-language]'));
    await expect(studies.locator('nav')).toBeVisible();
    for(const [index,slug] of ['ocean-reconstruction','inverse-waves'].entries()){
      await open(links.nth(index));
      await expect(page).toHaveURL(new RegExp(slug), {timeout:15000});
      await expect(page.locator('body')).toHaveAttribute('data-study',index===0?'reconstruction':'inverse');
      await page.goBack({waitUntil:'domcontentloaded'});
      await expect(studies.locator('nav')).toBeVisible();
    }
    await summary.press('Escape');
    await expect(studies.locator('nav')).toBeHidden();
    await expect(summary).toBeFocused();
    await open(page.locator('.home-routes a').filter({hasText:'Technical Artist'}));
    await expect(page).toHaveURL(/#panel-demo$/);
    const box=page.locator('#panel-demo'),video=box.locator('video');
    await expect(video).toBeInViewport();
    await expect.poll(()=>video.evaluate(el=>el.duration)).toBe(180);
    await open(box.locator('[data-time="115"]'));
    await video.evaluate(el=>el.play());
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(115.2);
    await video.evaluate(el=>el.pause());
    const time=await video.evaluate(el=>el.currentTime);
    await open(page.locator('[data-language]'));
    await expect(video).toHaveAttribute('src',/panel-v005\.mp4$/);
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeCloseTo(time,0);
    await expect(box.locator('[data-time="115"]')).toHaveAttribute('aria-pressed','true');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}

for (const lang of ['en', 'zh']) {
  test(`home identity links lead to the VFX routes and two current studies in ${lang}`, async ({page, isMobile}) => {
    const home = lang === 'en' ? '/en.html?lang=en' : '/index.html?lang=zh';
    const activate = locator => isMobile ? locator.tap() : locator.press('Enter');
    await page.goto(home);
    const roles = page.locator('.artist-identities a');
    await expect(page.locator('.artist-bio > p')).toHaveCount(2);
    await expect(page.locator('.artist-bio > p').last()).toContainText('OceanScope');
    await expect(roles).toHaveText(lang === 'en'
      ? ['VFX Artist', 'Master’s Student in Visualization']
      : ['VFX 艺术家', '可视化硕士研究生']);
    for (const role of await roles.all()) {
      expect((await role.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await activate(roles.first());
    await expect(page.locator('body')).toHaveAttribute('data-page', 'vfx');
    for (const name of ['CG Generalist', 'FX Artist', 'Motion Graphics']) {
      await expect(page.getByRole('link', {name: new RegExp(name)}).first()).toBeVisible();
    }
    await page.goBack();
    await activate(roles.last());
    const studies = page.locator('#current-studies');
    await expect(studies).toBeInViewport();
    await expect(studies.getByRole('link')).toHaveCount(2);
    await activate(studies.getByRole('link').last());
    await expect(page.locator('body')).toHaveAttribute('data-study', 'inverse');
    await page.goBack();
    await expect(studies).toBeInViewport();
    await expect(page.locator('#archive-reels small')).toHaveText(['1:52','2:24','1:20']);
    await expect(page.locator('#fx-shot2')).toContainText(lang === 'en' ? 'current cut' : '当前剪辑');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const lang of ['en','zh']) {
  test(`Fluid Lab hub opens the ocean-only walkthrough in ${lang}`, async ({page, isMobile}) => {
    const suffix = lang === 'zh' ? '-zh' : '';
    const open = locator => isMobile ? locator.tap() : locator.click();
    await page.goto(`/projects/ocean-parameter-lab${suffix}.html?lang=${lang}`, {waitUntil:'domcontentloaded'});
    await expect(page.locator('#lab-stages li')).toHaveCount(3);
    await expect(page.locator('#lab-overview a')).toHaveAttribute('href', /inverse-waves/);
    const experiments = page.locator('#lab-experiments a');
    await expect(experiments.nth(1)).toHaveAttribute('href', /parameter-lab-milk/);
    await open(experiments.first());
    await expect(page.locator('#lab-progress a')).toHaveCount(1);
    await expect(page.locator('#lab-progress a')).toHaveAttribute('href', /inverse-waves.*#inverse-replay$/);
    const guide=page.locator('[data-lab-guide="ocean"]'),video=guide.locator('video'),phases=guide.locator('[data-phase]');
    await expect(phases).toHaveCount(3);
    await expect.poll(()=>video.evaluate(el=>el.duration)).toBeCloseTo(104,1);
    // Also load the caption track in English, where captions are optional.
    await video.evaluate((el,lang)=>{Array.from(el.textTracks).find(track=>track.language===lang).mode='showing'},lang);
    await expect.poll(()=>video.evaluate((el,lang)=>Array.from(el.textTracks).find(track=>track.language===lang).cues?.length, lang)).toBe(21);
    for(const [i,time] of [0,44,55].entries()){
      await open(phases.nth(i));
      await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeCloseTo(time,1);
      await expect(guide.locator('[data-phase-content]:visible')).toHaveAttribute('data-phase-content',String(i));
      await expect(guide.locator('.lab-panel-image a')).toHaveAttribute('href',new RegExp('ocean-v005-'+['reference','candidate','replay'][i]+'\\.webp$'));
      await expect(guide.locator('audio')).toHaveAttribute('src',new RegExp('ocean-'+lang+'-'+i+'\\.mp3$'));
    }
    await video.evaluate(el=>{el.muted=true;return el.play()});
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(55.2);
    await open(page.locator('[data-language]'));
    await expect.poll(()=>video.evaluate(el=>el.paused)).toBe(false);
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(55);
    await expect(phases.last()).toHaveAttribute('aria-pressed','true');
    await video.evaluate(el=>{el.pause();el.currentTime=103.7;return el.play()});
    await expect.poll(()=>video.evaluate(el=>el.ended)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });
}

for (const lang of ['en','zh']) {
  test(`milk tour links the capture setup to each v005 milk chapter in ${lang}`, async ({page,isMobile}) => {
    const open = el => isMobile ? el.tap() : el.press('Enter');
    const suffix=lang==='zh'?'-zh':'';
    await page.goto(`/projects/ocean-parameter-lab${suffix}.html?lang=${lang}#lab-experiments`);
    await open(page.locator('#lab-experiments a').last());
    const field=page.locator('#milk-field'), plates=field.locator('figure a');
    await expect(plates).toHaveCount(3);
    await expect(page.locator('input[type=file], a[href$="artist-study.pdf"]')).toHaveCount(0);
    await expect(page.locator('#lab-progress a')).toHaveAttribute('href', /inverse-waves.*#milk-study$/);
    for(const plate of await plates.all()){
      await plate.scrollIntoViewIfNeeded();
      await expect.poll(()=>plate.locator('img').evaluate(el=>el.complete && el.naturalWidth>0)).toBe(true);
      expect((await plate.boundingBox()).height).toBeGreaterThan(44);
    }
    const gallery=page.locator('#milk-gallery'), slider=gallery.getByRole('slider');
    await slider.focus();
    await slider.press('Home');
    await slider.press('ArrowRight');
    await open(gallery.getByRole('button',{name:/D (机|·)/}));
    await expect(slider).toHaveValue('1');
    await expect(gallery.locator('video')).toHaveAttribute('src', /[dD][^/]*[.]mp4$/);
    const guide=page.locator('[data-lab-guide="milk"]'),video=guide.locator('video'),phases=guide.locator('[data-phase]');
    await expect(phases).toHaveCount(3);
    await expect.poll(()=>video.evaluate(el=>el.duration)).toBe(180);
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeCloseTo(115,0);
    await video.evaluate((el,lg)=>{Array.from(el.textTracks).find(track=>track.language===lg).mode='showing'},lang);
    await expect.poll(()=>video.evaluate((el,lg)=>Array.from(el.textTracks).find(track=>track.language===lg).cues?.length,lang)).toBe(36);
    for(const [i,time] of [115,125,145].entries()){
      await open(phases.nth(i));
      await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeCloseTo(time,1);
      await expect(phases.nth(i)).toHaveAttribute('aria-pressed','true');
      await expect(guide.locator('.lab-panel-image a')).toHaveAttribute('href',new RegExp('milk-v005-'+['input','apply','validation'][i]+'[.]webp$'));
      await expect(guide.locator('audio')).toHaveAttribute('src',new RegExp('milk-'+lang+'-'+i+'[.]mp3$'));
    }
    await video.evaluate(el=>{el.muted=true;return el.play()});
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(145.2);
    await open(page.locator('[data-language]'));
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(145);
    await expect.poll(()=>video.evaluate(el=>el.paused)).toBe(false);
    await expect(phases.last()).toHaveAttribute('aria-pressed','true');
    await video.evaluate(el=>{el.pause();el.currentTime=70});
    await expect(guide.locator('[data-outside-milk]')).toBeVisible();
    await open(phases.first());
    await expect(guide.locator('[data-outside-milk]')).toBeHidden();
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeCloseTo(115,0);
    const flow=page.locator('#milk-case .os-stepbar select');
    await flow.scrollIntoViewIfNeeded();
    await flow.selectOption('4');
    await expect(page.locator('#milk-case .milk-wipe')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });
}
