import {expect,test} from '@playwright/test';

const clips=[
  {id:'city',count:63,keys:[7,31,54],samples:[[41,22.52],[42,12.64]]},
  {id:'forest',count:83,keys:[4,27,79],samples:[[79,12.92]]}
];

for(const lang of ['en','zh']){
  test(`KIA frame studies and the original cut match in ${lang}`,async({page,context,isMobile})=>{
    test.setTimeout(60000);
    const press=button=>isMobile?button.tap():button.click();
    await page.goto('/projects/kia.html?lang='+lang+'&cut=city#kia-shots',{waitUntil:'domcontentloaded'});
    const stage=page.locator('#kia-shots'),bar=stage.locator('input[type=range]');
    const full=page.locator('#kia-campaign-player'),match=stage.locator('[data-kia-match]');
    for(const [i,clip] of clips.entries()){
      await press(stage.locator('.kia-choices button').nth(i));
      const video=stage.locator('figure:visible video');
      await expect.poll(()=>video.evaluate(v=>v.readyState>=2)).toBe(true);
      const keys=stage.locator('[data-kia-keys]:visible button');
      await expect(keys).toHaveCount(3);
      for(const [n,number] of clip.keys.entries()){
        await press(keys.nth(n));
        await expect(keys.nth(n)).toHaveAttribute('aria-pressed','true');
        await expect(bar).toHaveValue(String(number));
        await expect.poll(()=>video.evaluate(v=>v.paused&&!v.seeking)).toBe(true);
        expect(Math.abs(await video.evaluate(v=>v.currentTime)-(number-1)/25)).toBeLessThan(.025);
      }
      await bar.fill('1');
      await expect(stage.locator('[data-kia-step="-1"]')).toBeDisabled();
      await bar.fill(String(clip.count));
      await expect(stage.locator('[data-kia-step="1"]')).toBeDisabled();
      for(const [number,time] of clip.samples){
        await bar.fill(String(number-1));
        await press(stage.locator('[data-kia-step="1"]'));
        await expect(stage.locator('output')).toContainText(number+' / '+clip.count);
        await expect(match.locator('time')).toHaveText('00:'+time.toFixed(2));
        await expect.poll(()=>video.evaluate(v=>!v.seeking&&v.readyState>=2)).toBe(true);
        await press(match);
        await expect(full).toBeInViewport();
        await expect.poll(()=>full.evaluate(v=>{
          if(!v.paused||v.seeking||v.readyState<2)return -1;
          const frame=new VideoFrame(v);
          const timestamp=frame.timestamp/1e6;
          frame.close();
          return timestamp;
        })).toBeCloseTo(time,4);
        // Compare the decoded shot, including both sides of the reordered City edit.
        const error=await page.evaluate(()=>{
          const pixels=video=>{
            const canvas=document.createElement('canvas');
            canvas.width=48;canvas.height=26;
            const ctx=canvas.getContext('2d');
            ctx.drawImage(video,0,0,48,26);
            return ctx.getImageData(0,0,48,26).data;
          };
          const a=pixels(document.querySelector('.kia-screen figure:not([hidden]) video'));
          const b=pixels(document.querySelector('#kia-campaign-player'));
          let sum=0;
          for(let p=0;p<a.length;p+=4){
            for(let c=0;c<3;c++)sum+=Math.abs(a[p+c]-b[p+c]);
          }
          return sum/(48*26*3);
        });
        expect(error).toBeLessThan(12);
      }
    }
    await press(stage.locator('[data-kia-step="-1"]'));
    await expect(bar).toHaveValue('78');
    await press(page.locator('[data-language]'));
    await expect(bar).toHaveValue('78');
    await expect(stage.locator('#kia-forest video')).toHaveJSProperty('paused',true);
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await press(stage.locator('[data-kia-share]'));
    await expect(stage.locator('[data-share-status]')).toHaveText(/Copied|已复制/);
    const shared=await page.evaluate(()=>navigator.clipboard.readText());
    const other=await context.newPage();
    await other.goto(shared);
    await expect(other.locator('#kia-shots input[type=range]')).toHaveValue('78');
    await expect(other.locator('#kia-forest video')).toBeVisible();
    expect(await other.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await other.close();
    await bar.fill('7');
    const playing=stage.locator('#kia-forest video');
    await press(page.locator('[data-kia-excerpt]'));
    await expect.poll(()=>playing.evaluate(v=>!v.paused&&v.currentTime>=.25)).toBe(true);
    await press(page.locator('[data-language]'));
    await expect.poll(()=>playing.evaluate(v=>!v.paused&&!v.seeking&&v.currentTime>=.25)).toBe(true);
  });
}
