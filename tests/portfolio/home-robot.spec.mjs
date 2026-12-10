import { test, expect } from '@playwright/test';

test('first 3D pose resumes the outgoing raised-arm frame', async ({page})=>{
  await page.goto('/en.html?lang=en',{waitUntil:'domcontentloaded'});
  const hardware=await page.evaluate(()=>{
    const gl=document.createElement('canvas').getContext('webgl2');
    if(!gl)return false;
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    const name=gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  });
  test.skip(!hardware,'Software rendering uses the film on a normal first click.');
  const hero=page.locator('.home-robot'),frame=hero.locator('.home-robot-frame');
  await expect(hero).toHaveClass(/is-playing/);
  await hero.locator('video').evaluate(v=>new Promise(ok=>{v.pause();v.addEventListener('seeked',ok,{once:true});v.currentTime=7.25}));
  await frame.evaluate(f=>{
    const o=new MutationObserver(()=>{
      if(!f.classList.contains('is-ready'))return;
      o.disconnect();f.dataset.firstPose=String(f._anim.state.t);
    });o.observe(f,{attributes:true,attributeFilter:['class']});
  });
  await frame.click();
  await expect(frame).toHaveAttribute('data-first-pose',/.+/,{timeout:20000});
  const time=Number(await frame.getAttribute('data-first-pose'));
  // The edited master starts at source frame 580, following one solver warm-up cycle.
  const period=30+8/9;
  expect(Math.round((time-1-period)*741/period)).toBe((580+174)%741);
});

test('Tan 685 keeps its ground shadow inside the poster and movie frame', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/index.html?lang=zh', {waitUntil:'domcontentloaded'});
  const frame=page.locator('.artist-intro .home-robot-frame'), video=frame.locator('video');
  await expect.poll(()=>frame.locator('img').evaluate(im=>im.complete && im.naturalWidth)).toBe(3840);
  async function checkEdge() {
    const png=await frame.screenshot();
    const [rim,center]=await page.evaluate(async encoded=>{
      const im=new Image();im.src='data:image/png;base64,'+encoded;await im.decode();
      const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
      const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
      const {data}=ctx.getImageData(0,0,c.width,c.height);
      const channel=(x,y)=>Math.min(...data.subarray(4*(y*c.width+x),4*(y*c.width+x)+3));
      let edge=255,body=255;
      for(let x=Math.floor(c.width*.18);x<c.width*.94;x++)edge=Math.min(edge,channel(x,c.height-1));
      for(let y=Math.floor(c.height*.72);y<c.height*.97;y++)edge=Math.min(edge,channel(c.width-1,y));
      for(let y=Math.floor(c.height*.32);y<c.height*.77;y+=3)
        for(let x=Math.floor(c.width*.24);x<c.width*.68;x+=3)body=Math.min(body,channel(x,y));
      return [edge,body];
    },png.toString('base64'));
    expect(rim).toBeGreaterThanOrEqual(251);
    expect(center).toBeLessThan(110);
  }
  await checkEdge();
  await page.locator('.home-robot .pause').click();
  await expect(page.locator('.home-robot')).toHaveClass(/is-playing/);
  await video.evaluate(v=>v.pause());
  for(const second of [.35,14.33]){
    await video.evaluate((v,t)=>new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=t}),second);
    await checkEdge();
  }
});

for (const [path, names] of [
  ['/en.html?lang=en', ['Color', 'Clay', 'Wireframe']],
  ['/index.html?lang=zh', ['彩色', '白模', '线框']],
]) {
  test('the homepage robot plays on arrival and changes passes on one clock at ' + path, async ({ page, isMobile }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const robot = page.locator('.artist-intro .home-robot');
    const video = robot.locator('video');
    await expect(robot).toBeInViewport();
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0.15);
    await expect(robot).toHaveClass(/is-playing/);
    const movie = await video.evaluate(v => [v.videoWidth,v.videoHeight,v.duration]);
    expect([896,1280]).toContain(movie[1]);
    expect(movie[0]).toBe(movie[1]*3);
    expect(movie[2]).toBeGreaterThan(30);
    const figure = await robot.boundingBox();
    const caption = await robot.locator('figcaption').boundingBox();
    expect(caption.y + caption.height).toBeLessThanOrEqual(figure.y + figure.height + 1);
    expect(caption.y).toBeGreaterThan(figure.y + figure.height * 0.8);
    const film = robot.getByRole('link');
    await expect(film).toHaveCount(1);
    await expect(film).toHaveAttribute('href', names[0]==='Color' ? /f1160\.html\?lang=en#full-film$/ : /f1160-zh\.html\?lang=zh#full-film$/);
    await video.evaluate(v => {v.currentTime = 7;});
    await expect.poll(() => video.evaluate(v => !v.seeking && v.currentTime)).toBeGreaterThanOrEqual(7);
    const start = 7;
    const rail = robot.locator('.rail');
    const well = await robot.locator('.glass').boundingBox();
    const x = well.x + well.width / 2;
    const center = well.y + well.height / 2;
    if (isMobile) await page.touchscreen.tap(x, center);
    else await page.mouse.click(x, center);
    await expect(robot.locator('.surface')).toHaveText(names[1]);

    if (isMobile) {
      const session = await page.context().newCDPSession(page);
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y:center }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y:center + well.height/3 }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await session.detach();
    } else {
      await page.mouse.move(x, center);
      await page.mouse.down();
      await page.mouse.move(x, center + well.height/3, { steps: 4 });
      await page.mouse.up();
    }
    await expect(robot.locator('.surface')).toHaveText(names[2]);
    await expect.poll(() => video.evaluate(v=>Math.abs(v.getBoundingClientRect().right-v.parentElement.getBoundingClientRect().right))).toBeLessThan(1);
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime)).toBeGreaterThan(start);
    await page.locator('[data-language]').click();
    await expect(robot.locator('.surface')).toHaveText(names[2] === '线框' ? 'Wireframe' : '线框');
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime)).toBeGreaterThan(start);
    await rail.focus();
    await page.keyboard.press('Home');
    await expect(robot.locator('.surface')).toHaveText(names[0] === '彩色' ? 'Color' : '彩色');
    await film.click();
    await expect(page.locator('#full-film video')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang',names[0]==='彩色'?'en':'zh-CN');
  });
}

test('the three material buttons select panels of the same decoded frame', async ({page}) => {
    const models = [];
    page.on('request', req => {
      if (/\/robots\/tan685(_m)?\.glb$/.test(new URL(req.url()).pathname)) models.push(req.url());
    });
    await page.goto('/en.html?lang=en', {waitUntil:'domcontentloaded'});
    const host = page.locator('.artist-intro .home-robot'), video = host.locator('video');
    await expect(host).toHaveClass(/is-playing/);
    const src=await video.evaluate(v=>{v.dataset.original='true';v.addEventListener('seeking',()=>v.dataset.sought='true');return v.currentSrc});
    const before=await video.evaluate(v=>v.currentTime);
    const positions=await host.evaluate(h=>{
      const rail=h.querySelector('.rail'),v=h.querySelector('video');
      return ['ArrowDown','ArrowDown','Home'].map(key=>{
        rail.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
        return Math.round((v.parentElement.getBoundingClientRect().left-v.getBoundingClientRect().left)/v.parentElement.clientWidth);
      });
    });
    expect(positions).toEqual([1,2,0]);
    expect(await video.evaluate(v=>[v.currentSrc,v.dataset.original,!!v.dataset.sought])).toEqual([src,'true',false]);
    expect(models).toEqual([]);
    await expect(host.locator('img')).toBeHidden();
    await expect.poll(()=>video.evaluate(v=>!v.paused&&v.currentTime)).toBeGreaterThan(before);
});

test('a slow first request keeps the HD still until playback, and buffering retains the decoded frame', async ({page}) => {
  let release;
  const gate = new Promise(resolve => {release = resolve});
  await page.route(/\/robots\/tan685-materials(?:-896)?\.mp4/, async route => { await gate; await route.continue(); });
  try {
    await page.goto('/en.html?lang=en', {waitUntil:'domcontentloaded'});
    const host = page.locator('.artist-intro .home-robot');
    await expect(host.locator('img')).toHaveAttribute('src', /tan685-still-hd.webp/);
    await expect(host.locator('img')).toBeVisible();
    release();
    await expect(host).toHaveClass(/is-playing/);
    await host.locator('video').evaluate(v => { v.dispatchEvent(new Event('waiting')); v.dispatchEvent(new Event('stalled')); });
    await expect(host.locator('img')).toBeHidden();
  } finally { release(); }
});

test('reduced motion makes no movie request until Play and Save-Data uses the compact full sequence', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(() => Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
  const movies=[];
  page.on('request', req => {if(req.url().includes('/robots/') && req.url().includes('.mp4')) movies.push(req.url());});
  await page.goto('/en.html?lang=en');
  const host=page.locator('.artist-intro .home-robot');
  await expect(host.locator('img')).toBeVisible();
  expect(movies).toEqual([]);
  await host.getByRole('button',{name:'Play animation'}).click();
  await expect(host).toHaveClass(/is-playing/);
  expect(await host.locator('video').evaluate(v=>[v.videoWidth,v.videoHeight,Math.floor(v.duration)])).toEqual([2688,896,30]);
});
