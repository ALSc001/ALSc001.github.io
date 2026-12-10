import {expect,test} from '@playwright/test';

for(const lang of ['zh','en']){
  const en=lang==='en', home=en?'/en.html?lang=en':'/index.html?lang=zh';
  test('the home introduction links straight to OceanScope and the inference paper in '+lang,async({page,isMobile})=>{
    await page.goto(home);
    const nav=page.locator('.home-research-links');
    const links=nav.getByRole('link');
    await expect(links).toHaveCount(2);
    await expect(page.locator('details.home-studies')).not.toHaveAttribute('open','');
    for(const [i,path] of [en?'oceanscope-en.html':'oceanscope.html',en?'inverse-waves.html':'inverse-waves-zh.html'].entries()){
      const a=links.nth(i);await expect(a).toBeVisible();
      if(isMobile)await a.tap();else await a.click();
      await expect(page).toHaveURL(u=>u.pathname.endsWith('/'+path)&&u.searchParams.get('lang')===lang);
      await expect(page.locator('main h1').first()).toBeVisible();
      await page.goBack();
    }
    for(const [filter,id] of [['tools','oceanscope-card'],['research','inverse-card']]){
      await page.goto(home+'&filter='+filter+'#'+id);
      await expect(page.locator('#'+id)).toBeInViewport();
      expect(new URL(page.url()).pathname).toBe(en?'/en.html':'/index.html');
      await expect(page.locator('[data-folio-filter="'+filter+'"]')).toHaveAttribute('aria-pressed','true');
    }
  });
  test('aim the camera on the card, return to film, and open the production rig in '+lang,async({page,isMobile})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    let models=0;page.on('request',r=>{if(r.url().includes('/apple-commercial/rig/camera.glb'))models++});
    const press=button=>isMobile?button.tap():button.click();
    await page.goto(home);
    const card=page.locator('#archive-apple'),rig=card.locator('apple-camera-rig');
    await expect(rig).toBeHidden();
    await press(card.locator('[data-choice="1"]'));
    await expect(rig).toBeVisible();
    for(const i of [2,0,1]){
      const btn=rig.locator('[data-aim="'+i+'"]');await press(btn);
      await expect(btn).toHaveAttribute('aria-pressed','true');
      await expect.poll(()=>rig.locator('img').evaluate(im=>im.complete&&im.naturalWidth>320)).toBe(true);
    }
    const first=rig.locator('[data-aim="0"]');await first.focus();await first.press('ArrowRight');
    await expect(rig.locator('[data-aim="1"]')).toBeFocused();
    await press(card.locator('[data-choice="0"]'));await expect(rig).toBeHidden();
    await expect(card.locator('.archive-screen img')).toHaveAttribute('src',/poster\.webp$/);
    await press(card.locator('[data-choice="1"]'));await press(card.locator('h3 a'));
    await expect(page).toHaveURL(/#apple-camera-rig$/);
    const detail=page.locator('#apple-camera-rig apple-camera-rig');
    await expect(detail).toBeInViewport();await press(detail.locator('[data-aim="2"]'));
    await expect(detail.locator('output')).toHaveText('C');
    expect(models).toBe(0);
  });
}
