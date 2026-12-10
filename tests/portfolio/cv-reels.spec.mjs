import { test, expect } from '@playwright/test';

for (const lang of ['en', 'zh']) {
  test('CV section links reach the same headings in both languages from '+lang, async ({page,isMobile}) => {
    const path=lang==='zh'?'/cv-zh.html?lang=zh':'/cv.html?lang=en';
    await page.goto(path);
    const nav=page.locator('.cv-jumps');
    if(isMobile) await expect(nav.getByRole('link')).toHaveText(lang==='zh'
      ? ['研究','工作经历','影视项目','奖学金'] : ['Research','Experience','Film projects','Scholarships']);
    else await expect(nav).toBeHidden();
    for(const id of ['cv-research','cv-experience','cv-film','cv-scholarships']){
      if(isMobile) await nav.locator(`a[href$="#${id}"]`).tap();
      else await page.goto(path+'#'+id);
      const heading=page.locator('#'+id).getByRole('heading').first();
      await expect(page).toHaveURL(url=>url.hash==='#'+id);
      await expect(heading).toBeInViewport();
      await page.locator('[data-language]').click();
      await expect(page.locator('html')).toHaveAttribute('lang',lang==='zh'?'en':'zh-CN');
      await expect(heading).toBeInViewport();
      await page.reload();
      await expect(heading).toBeInViewport();
      await page.locator('[data-language]').click();
    }
    if(isMobile){
      await page.locator('[data-cv-filter="research"]').tap();
      await expect(page.locator('#cv-film')).toBeHidden();
      await nav.locator('a[href$="#cv-film"]').tap();
      await expect(page.locator('#cv-film h3').first()).toBeInViewport();
      await page.goBack();
      await expect(page.locator('[data-cv-filter="research"]')).toHaveAttribute('aria-pressed','true');
    }
    const awards=page.locator('.cv-skills #cv-scholarships li');
    await expect(awards).toHaveCount(3);
    await expect(awards.first()).toContainText('DreamWorks');
    const award=awards.first().getByRole('link',{name:/DreamWorks/});
    const event=awards.first().getByRole('link',{name:/Viz-a-GoGo/});
    await expect(award).toHaveAttribute('href',/pvfa\.tamu\.edu\/news\/.*#:~:text=DreamWorks%20Alumni%20Award%3A%20Xuefan%20Liao$/);
    await expect(event).toHaveAttribute('href','https://viz-a-gogo.com/website_7e77c08d/winners/');
    const courses=page.locator('.cv-course-list a');
    const certificates=['b024a2f8bc41463ab0cbbdbdd781650a','b77c23bfc33a40de8e7fbf6a869873a3','1d01627fa8f446308ab55a01102b5cd2'];
    await expect(courses).toHaveText(lang==='zh'?['Python 编程入门','Java 面向对象编程入门','数据结构与算法']:['Introduction to Python Programming','Introduction to Object-Oriented Programming with Java','Data Structures & Algorithms']);
    for(const [i,id] of certificates.entries())await expect(courses.nth(i)).toHaveAttribute('href','https://credentials.edx.org/credentials/'+id+'/');
    await page.emulateMedia({media:'print'});
    await expect(nav).toBeHidden();
    await expect(award).toBeVisible();
    await expect(event).toBeHidden();
  });
}

for (const lang of ['en','zh']) {
  test(`CV demos play and research chapter links reopen in ${lang}`, async ({page,context}) => {
    await page.goto((lang === 'zh' ? '/cv-zh.html?lang=zh' : '/cv.html?lang=en')+'#cv-work');
    const panel=page.locator('#cv-player'), video=panel.locator('video');
    await expect(panel).toBeHidden();
    await expect(page.locator('.cv-reel-row')).toHaveCount(3);
    for (const id of ['oceanscope','fluid-lab','reconstruction']) {
      await page.locator('[data-cv-demo="'+id+'"]').click();
      await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
    }
    await video.evaluate(v=>v.pause());
    await page.locator('[data-cv-chapter="gaussian"]').click();
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeCloseTo(18,1);
    await page.locator('[data-language]').click();
    await expect(page.locator('[data-cv-chapter="gaussian"]')).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>video.evaluate(v=>[v.readyState>=2,v.paused,Math.round(v.currentTime)])).toEqual([true,true,18]);
    await page.locator('[data-cv-chapter="inverse"]').click();
    await expect.poll(()=>video.evaluate(v=>Math.round(v.currentTime))).toBe(8);
    const deepURL=page.url();
    expect(new URL(deepURL).hash).toBe('#cv-player');
    const shared=await context.newPage();
    await shared.goto(deepURL);
    await expect(shared.locator('#cv-player')).toBeInViewport();
    await expect(shared.locator('[data-cv-chapter="inverse"]')).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>shared.locator('#cv-player video').evaluate(v=>v.readyState>=2 && Math.round(v.currentTime))).toBe(8);
    await shared.close();
    await page.locator('[data-cv-close]').click();
    await expect(panel).toBeHidden();
    await expect(page).not.toHaveURL(/demo=/);
    for (const hash of ['#fx-reel','#cg-reel','#motion-reel']) {
      const link=page.locator('.cv-reel-row a[href$="'+hash+'"]');
      await link.click();
      await expect(page.locator(hash).locator('video, iframe').first()).toBeVisible();
      await page.goBack();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  });
}

for (const lang of ['en','zh']) {
  test(`CV lists three research pages above the reel and credits each film in ${lang}`, async ({page}) => {
    await page.goto(lang === 'zh' ? '/cv-zh.html?lang=zh' : '/cv.html?lang=en');
    for (const id of ['reconstruction','inverse','gaussian']) {
      await page.locator('[data-cv-study="'+id+'"]').click();
      await expect(page.locator('body')).toHaveAttribute('data-study',id);
      await expect(page.locator('html')).toHaveAttribute('lang',new RegExp('^'+lang));
      await page.goBack();
    }
    const sections=page.locator('[data-cv-section]');
    await expect(sections.first()).toHaveAttribute('data-cv-section','research');
    const waveTitle=lang==='zh'?'海洋与牛奶参数反演':'Ocean and milk parameter inference';
    await expect(page.locator('[data-cv-study="inverse"]')).toHaveText(waveTitle);
    await expect(page.locator('[data-cv-id="inverse"] summary strong')).toHaveText(waveTitle);
    await page.locator('[data-cv-filter="film"]').click();
    await expect(sections.first()).toBeHidden();
    const aim=page.locator('[data-cv-id="aim"]');
    await expect(aim.locator('.cv-awards')).toContainText(lang==='zh'?'米兰':'Milan');
    await expect(page.locator('[data-cv-section="film"] summary .cv-project-role')).toHaveText(lang==='zh'
      ? ['视觉特效指导','后期制作','动画制作','开屏动画制作','动态图形设计师']
      : ['Visual Effects Supervisor','Post-production','Animation','Opening Animation','Motion Graphic Designer']);
    await page.locator('[data-cv-filter="research"]').click();
    await expect(aim).toBeHidden();
    await expect(sections.first().locator('details')).toHaveCount(3);
  });
}

test('return from client shots to the translated CV work experience', async ({page}) => {
  await page.goto('/cv.html?lang=en#cv-experience');
  await page.locator('[data-language]').click();
  const experience = page.locator('#cv-experience');
  await expect(experience.locator('h2')).toHaveText('工作经历');
  for (const hash of ['pad-shots', 'kia-shots']) {
    await experience.locator('a[href$="#'+hash+'"]').click();
    await expect(page.locator('#'+hash+' video').first()).toBeVisible();
    await page.goBack({waitUntil:'domcontentloaded'});
    await expect(experience.locator('h2')).toBeInViewport();
    await expect(experience).toContainText('IEG');
  }
});

test('CV files stay visible in both languages after entering from a project', async ({page}) => {
  await page.goto('/projects/kia.html?lang=en');
  const mast = page.locator('.folio-mast nav');
  await expect(mast.getByRole('link', {name:'GitHub'})).toHaveCount(0);
  await mast.locator('a[href*="cv"]').click();
  const actions = page.locator('.cv-actions');
  for (const lang of ['en','zh']) {
    if (lang === 'zh') await page.locator('[data-language]').click();
    await expect(page.locator('.folio-mast a, .folio-colophon a').filter({hasText:'GitHub'})).toHaveCount(0);
    await expect(actions.locator('a, button')).toHaveCount(4);
    await expect(actions.locator('.cv-pdf')).toHaveAttribute('href', /Xuefan-Liao-one-page\.pdf$/);
    await expect(actions.locator('a[download]')).toHaveAttribute('download', 'ALSc001-CV-'+lang+'.pdf');
    await expect(page.locator('.cv-contact').getByRole('link',{name:'alsc001.github.io'})).toHaveAttribute('href','https://alsc001.github.io/');
    await expect(actions.locator('[data-print]')).toBeVisible();
    for (const file of ['one-page','two-pages']) {
      const preview = actions.locator('a[href$="Xuefan-Liao-'+file+'.pdf"]');
      await expect(preview).toBeVisible();
      await expect(preview).toHaveAttribute('target', '_blank');
      expect(await preview.getAttribute('download')).toBeNull();
    }
  }
});

for (const lang of ['en', 'zh']) {
  test(`CV sidebar order and production credits in ${lang}`, async ({ page }) => {
    const zh = lang === 'zh';
    await page.goto(zh ? '/cv-zh.html?lang=zh' : '/cv.html?lang=en');
    const sidebar = page.locator('.cv-skills');
    await expect(sidebar.locator('h2')).toHaveText(zh
      ? ['教育背景', /奖学金/, '专业方向', /志愿者经历/] : ['Education', /Scholarships/, 'Practice', /Volunteering/]);
    await expect(sidebar.locator('#cv-volunteering dt')).toHaveCount(4);
    await expect(sidebar).toContainText(zh ? '可视化理学硕士（论文型）' : 'M.S. in Visualization (Thesis)');
    await expect(sidebar).toContainText(zh ? 'Python、PyTorch、Houdini VEX' : 'Python, PyTorch, Houdini VEX');
    const experience = page.locator('#cv-experience');
    await expect(experience).toContainText(zh ? '制作视觉设计素材' : 'created visual assets');
    const volunteerBox = await sidebar.locator('#cv-volunteering').boundingBox();
    const experienceBox = await experience.boundingBox();
    if (page.viewportSize().width < 620) {
      expect(volunteerBox.y + volunteerBox.height).toBeLessThanOrEqual(experienceBox.y + 1);
    } else {
      expect(volunteerBox.x + volunteerBox.width).toBeLessThanOrEqual(experienceBox.x + 1);
    }
    await expect(page.locator('[data-cv-id="gaussian"] mark')).toHaveCount(0);
    const hero = page.locator('[data-cv-id="hero"]');
    const campaigns = page.locator('[data-cv-id="campaigns"]');
    await expect(campaigns.locator('summary .cv-project-intro')).toHaveText(zh ? /OPPO.*华为.*巴黎欧莱雅/ : /OPPO.*Huawei.*L’Oréal Paris/);
    await expect(hero).toHaveJSProperty('open', false);
    await expect(hero.locator('summary .cv-summary')).toContainText(zh ? '片名动画' : 'animated title');
    await hero.locator('summary').click();
    await expect(hero.locator('a[href*="youtube.com"]')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=DY-0ntGxoPo');
    await hero.locator('a[href$="#title-animation"]').click();
    await expect(page.locator('#title-animation')).toBeVisible();
  });
}
