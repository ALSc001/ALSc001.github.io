import { test, expect } from '@playwright/test';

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
    expect(movie.slice(0,2)).toEqual([1280,1280]);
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
    await expect.poll(() => video.evaluate(v => v.currentSrc)).toContain('tan685-wire.mp4');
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

test('a slow pass switch keeps the previous pass moving until the new frame is ready', async ({page}) => {
  let release;
  const gate = new Promise(resolve => {release = resolve});
  await page.route(url => url.pathname.endsWith('/robots/tan685-clay.mp4'), async route => {await gate; await route.continue()});
  try {
    await page.goto('/en.html?lang=en', {waitUntil:'domcontentloaded'});
    const host = page.locator('.artist-intro .home-robot'), video = host.locator('video');
    await expect(host).toHaveClass(/is-playing/);
    await video.evaluate(v => {v.currentTime = 7});
    await host.getByRole('button',{name:'Change material. Current material: Color',exact:true}).press('ArrowDown');
    await expect.poll(() => video.evaluate(v => !v.paused && v.currentTime)).toBeGreaterThan(7.4);
    expect(await video.evaluate(v => v.currentSrc)).toContain('tan685-color.mp4');
    await expect(host.locator('img')).toBeHidden();
    const before = await video.evaluate(v => v.currentTime);
    release();
    await expect.poll(() => video.evaluate(v => v.currentSrc)).toContain('tan685-clay.mp4');
    expect(await video.evaluate(v => v.currentTime)).toBeGreaterThanOrEqual(before - .15);
  } finally {release()}
});

test('a slow first request keeps the HD still until playback, and buffering retains the decoded frame', async ({page}) => {
  let release;
  const gate = new Promise(resolve => {release = resolve});
  await page.route(url => url.pathname.endsWith('/robots/tan685-color.mp4'), async route => { await gate; await route.continue(); });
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
  expect(await host.locator('video').evaluate(v=>[v.videoWidth,v.videoHeight,Math.floor(v.duration)])).toEqual([896,896,30]);
});
