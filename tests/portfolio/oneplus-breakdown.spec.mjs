import {expect,test} from '@playwright/test';

for(const lang of ['en','zh']){
  test(`the ${lang} OnePlus breakdown pauses on all six original frames and shares the inspected shot`,async({page,context,isMobile})=>{
    const open=el=>isMobile?el.tap():el.click();
    await page.goto(lang==='en'?'/en.html?lang=en':'/index.html?lang=zh');
    const card=page.locator('#archive-commercial');
    await open(card.locator('.archive-open'));
    const desk=page.locator('#pad-shots'),video=desk.locator('video'),range=desk.getByRole('slider');
    const shots=desk.locator('[data-pad-select]'),prev=desk.locator('[data-pad-step="-1"]'),next=desk.locator('[data-pad-step="1"]');
    const frameAt=v=>v.paused&&v.readyState>=2&&!v.seeking?Math.floor(v.currentTime*25+0.000001):-1;
    await expect(video).toHaveCount(1);
    const original=await video.elementHandle();
    for(const [i,offsets] of [[0,[28,84,102]],[1,[13,94,170]]]){
      await open(shots.nth(i));
      const panel=desk.locator(`[data-pad-board="${i}"]`);
      for(const f of offsets){
        const key=panel.locator(`[data-pad-frame="${f}"]`);
        await open(key);
        await expect.poll(()=>video.evaluate(frameAt)).toBe(f);
        await expect(key).toHaveAttribute('aria-pressed','true');
        await expect(range).toHaveValue(String(f+1));
        // The actual decoded image should match its original-film thumbnail.
        const meanDiff=await key.evaluate(async b=>{
          const im=b.querySelector('img');await im.decode();
          const canvas=document.createElement('canvas');canvas.width=24;canvas.height=14;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});
          const pixels=source=>{ctx.drawImage(source,0,0,24,14);return ctx.getImageData(0,0,24,14).data};
          const a=pixels(im),v=pixels(document.getElementById('pad-break-player'));
          return v.reduce((sum,n,j)=>sum+Math.abs(n-a[j]),0)/a.length;
        });
        expect(meanDiff).toBeLessThan(12);
      }
    }
    expect(await original.evaluate(v=>v.isConnected)).toBe(true);
    await open(prev);
    await expect.poll(()=>video.evaluate(frameAt)).toBe(169);
    await open(next);
    await range.fill('112');
    await expect.poll(()=>video.evaluate(frameAt)).toBe(111);
    await open(page.locator('[data-language]'));
    await expect(shots.nth(1)).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>video.evaluate(frameAt)).toBe(111);
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await open(desk.locator('[data-pad-share]'));
    await expect(desk.locator('[data-share-status]')).toHaveText(/Copied|已复制/);
    const sharedURL=await page.evaluate(()=>navigator.clipboard.readText());
    expect(sharedURL).toBe(page.url());
    await expect(page).toHaveURL(u=>u.hash==='#pad-shots'&&u.searchParams.get('padClip')==='2'&&Math.floor(Number(u.searchParams.get('t'))*25)===111);
    const tab=await context.newPage();await tab.goto(sharedURL);
    await expect.poll(()=>tab.locator('#pad-shots video').evaluate(frameAt)).toBe(111);await tab.close();
    await video.evaluate(v=>v.play());
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime>4.6)).toBe(true);
    await open(page.locator('[data-language]'));
    await expect.poll(()=>video.evaluate(v=>!v.paused&&!v.seeking&&v.currentTime>4.6)).toBe(true);
    await open(desk.locator('[data-pad-frame="13"]'));
    await expect.poll(()=>video.evaluate(frameAt)).toBe(13);
    await open(shots.first());
    await expect.poll(()=>video.evaluate(frameAt)).toBe(102);
    await range.fill('199');
    await expect(next).toBeDisabled();
    await range.fill('1');
    await expect(prev).toBeDisabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
