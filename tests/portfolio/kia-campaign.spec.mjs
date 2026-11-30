import {expect,test} from '@playwright/test';

for(const lang of ['zh','en']){
  test(`the ${lang} KIA card opens the chosen campaign and plays its matching excerpt`,async({page,context,isMobile})=>{
    const open=target=>isMobile?target.tap():target.click();
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    const card=page.locator('#archive-kia');
    await open(card.locator('[data-choice="1"]'));
    for(const entry of await card.locator('h3 a,.archive-screen a,.archive-film-link').all()){
      await expect(entry).toHaveAttribute('href',/cut=forest#full-film$/);
    }
    await expect(card.locator('.archive-open')).toHaveAttribute('href',/cut=forest#kia-shots$/);
    await open(card.locator(isMobile?'.archive-film-link':'.archive-screen a'));
    const section=page.locator('#full-film'),video=section.locator('video'),picks=section.locator('button');
    const langButton=page.locator('[data-language]');
    await expect(section).toBeInViewport();
    await expect(video).toHaveCount(1);
    await expect(picks.last()).toHaveAttribute('aria-pressed','true');
    await expect(video).toHaveAttribute('data-src',/kia-forest\.mp4$/);
    const player=await video.elementHandle();
    for(const [i,cut] of [[1,'forest'],[0,'city']]){
      await open(picks.nth(i));
      await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>.13&&v.readyState>=2)).toBe(true);
      await expect(video).toHaveAttribute('data-src',new RegExp('kia-'+cut+'\\.mp4$'));
      expect(Math.abs(await video.evaluate(v=>v.duration)-30)).toBeLessThan(.05);
      await expect(picks.nth(i)).toHaveAttribute('aria-pressed','true');
      await expect(page).toHaveURL(u=>u.searchParams.get('cut')===cut&&u.hash==='#full-film'&&!u.searchParams.has('t'));
      expect(await player.evaluate(v=>v.isConnected)).toBe(true);
      await open(section.locator('[data-kia-excerpt]'));
      const excerpt=page.locator('#kia-'+cut+' video');
      await expect.poll(()=>excerpt.evaluate(v=>!v.paused&&v.currentTime>.04)).toBe(true);
      await expect(excerpt).toBeInViewport();
      await expect(video).toHaveJSProperty('paused',true);
      await expect(page).toHaveURL(u=>u.hash==='#kia-shots'&&u.searchParams.get('cut')===cut);
    }
    await open(picks.first());
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.readyState>=2)).toBe(true);
    await video.evaluate(v=>v.currentTime=8.4);
    await expect.poll(()=>video.evaluate(v=>!v.seeking&&v.currentTime>=8.38)).toBe(true);
    await open(langButton);
    await expect.poll(()=>video.evaluate(v=>!v.paused&&!v.seeking&&v.currentTime>=8.38)).toBe(true);
    await video.evaluate(v=>{v.pause();v.currentTime=11.24});
    await expect.poll(()=>video.evaluate(v=>!v.seeking&&Math.abs(v.currentTime-11.24)<.05)).toBe(true);
    await open(langButton);
    await expect.poll(()=>video.evaluate(v=>v.paused&&!v.seeking&&Math.abs(v.currentTime-11.24)<.05)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const deep=await context.newPage();
    await deep.goto('/projects/kia.html?lang='+lang+'&cut=forest&t=1.36#kia-shots');
    const oldShare=deep.locator('#kia-forest video');
    await expect.poll(()=>oldShare.evaluate(v=>v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-1.36)<.025)).toBe(true);
    await expect(deep.locator('#full-film video')).toHaveJSProperty('paused',true);
    await open(deep.locator('[data-language]'));
    await expect.poll(()=>oldShare.evaluate(v=>v.paused&&v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-1.36)<.025)).toBe(true);
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await open(deep.locator('[data-kia-share]'));
    await expect(deep.locator('[data-share-status]')).toHaveText(/Copied|已复制/);
    const copied=await deep.evaluate(()=>navigator.clipboard.readText());
    const url=new URL(copied);
    expect(url.hash).toBe('#kia-shots');
    expect(url.searchParams.get('cut')).toBe('forest');
    expect(Math.abs(Number(url.searchParams.get('t'))-1.36)).toBeLessThan(.025);
    await deep.goto('about:blank');
    await deep.goto(copied);
    await expect.poll(()=>oldShare.evaluate(v=>v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-1.36)<.025)).toBe(true);
    await deep.close();
  });
}
