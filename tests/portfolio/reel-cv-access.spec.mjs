import { test, expect } from '@playwright/test';

for (const lang of ['en','zh']) {
  const english=lang==='en', home=english?'en.html':'index.html';
  test('archived CV addresses keep the chosen edition and view in '+lang,async({page})=>{
    for(const entry of [home,'legacy.html']){
      await page.goto('/'+entry+'?lang='+lang+'&mode=samples#cv',{waitUntil:'commit'});
      await expect(page).toHaveURL(url=>url.pathname===(english?'/cv.html':'/cv-zh.html')&&url.searchParams.get('mode')==='samples'&&url.hash==='');
      await expect(page.locator('html')).toHaveAttribute('lang',english?'en':'zh-CN');
      await expect(page.locator('[data-cv-sheet]')).toBeVisible();
      await expect(page.locator('#cv-scholarships li').first()).toContainText('DreamWorks');
    }
  });
  for (const [id,path,seconds] of [
    ['fx','fx-work.html',112],
    ['motion',english?'motion-graphics.html':'motion-graphics-zh.html',80]
  ]) {
    test(id+' reel plays and seeks on site in '+lang,async({page,baseURL})=>{
      await page.goto('/projects/'+path+'?lang='+lang+'#'+id+'-reel',{waitUntil:'domcontentloaded'});
      const player=page.locator('#'+id+'-reel video');
      await expect(player).toBeVisible();
      await expect(player).toHaveAttribute('controls','');
      expect(await player.evaluate(v=>new URL(v.src).origin)).toBe(new URL(baseURL).origin);
      await player.evaluate(async v=>{v.muted=true;await v.play();window.checkedReel=v;});
      await expect.poll(()=>player.evaluate(v=>v.currentTime)).toBeGreaterThan(.05);
      const info=await player.evaluate(v=>[v.videoWidth,v.videoHeight,Math.floor(v.duration)]);
      expect(info).toEqual([1920,1080,seconds]);
      await player.evaluate(v=>{v.pause();v.currentTime=v.duration-4;});
      await expect.poll(()=>player.evaluate(v=>!v.seeking&&Math.abs(v.currentTime-v.duration+4)<.1)).toBe(true);
      await page.locator('[data-language]').click();
      expect(await player.evaluate(v=>v===window.checkedReel&&v.paused&&Math.abs(v.currentTime-v.duration+4)<.1)).toBe(true);
      await expect(player).toHaveAccessibleName(english?/演示片/:/Demo Reel/);
      await player.evaluate(v=>v.play());
      await expect.poll(()=>player.evaluate(v=>v.currentTime)).toBeGreaterThan(seconds-3.6);
    });
  }
  test('Tan 685 has a keyboard entrance and keeps its material switch in '+lang,async({page})=>{
    await page.goto('/'+home+'?lang='+lang,{waitUntil:'domcontentloaded'});
    const frame=page.locator('.home-robot-frame'),rail=page.locator('.home-robot .rail');
    await expect(frame).toBeEnabled();
    await expect(frame).toHaveRole('button');
    await expect(frame).toHaveAccessibleName(english?/Tan 685 in 3D/:/3D，与探 685/);
    await rail.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(frame).toBeFocused();
    expect(await frame.evaluate(f=>f.matches(':focus-visible')&&getComputedStyle(f).outlineStyle!=='none')).toBe(true);
    await page.keyboard.press(english?'Enter':'Space');
    // Hardware enables the live model. Software-only browsers keep the film and material switch.
    await expect.poll(()=>frame.evaluate(f=>f.classList.contains('is-ready')||f.disabled),{timeout:24000}).toBe(true);
    await rail.focus();await page.keyboard.press('End');
    await expect(page.locator('.home-robot .surface')).toHaveText(english?'Wireframe':'线框');
    await page.keyboard.press('Home');
    await expect(page.locator('.home-robot .surface')).toHaveText(english?'Color':'彩色');
  });
}
