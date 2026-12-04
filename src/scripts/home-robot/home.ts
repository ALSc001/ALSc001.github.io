export function mountHomeRobot(host: HTMLElement) {
  const rail = host.querySelector<HTMLButtonElement>('.rail')!;
  const well = rail.querySelector<HTMLElement>('.glass')!;
  const tip = rail.querySelector<HTMLElement>('.state-tip')!;
  const frame = host.querySelector<HTMLElement>('.home-robot-frame')!;
  const video = frame.querySelector('video')!;
  const pause = host.querySelector<HTMLButtonElement>('.pause')!;
  const surface = host.querySelector<HTMLElement>('.surface')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const { signal } = events;
  const looks = ['color', 'clay', 'wire'] as const;
  const zhNames = ['彩色', '白模', '线框'], enNames = ['Color', 'Clay', 'Wireframe'];
  let index = 0, pinned = motion.matches, loading = false, live = false, noGPU = false;
  let feedback = 0;
  let stage: ReturnType<typeof import('./stage.js').mountRobot> | undefined;

  function updateText() {
    const en = document.documentElement.lang === 'en';
    const name = (en ? enNames : zhNames)[index];
    if (surface.textContent !== name) surface.textContent = name;
    tip.textContent = name;
    rail.setAttribute('aria-label', en ? 'Change material. Current material: ' + name : '切换材质，当前为' + name);
    pause.textContent = pinned ? (en ? 'Play animation' : '播放动画') : (en ? 'Pause animation' : '暂停动画');
  }
  function select(next: number) {
    index = Math.max(0, Math.min(2, next));
    host.style.setProperty('--strip', (-100 * index / 3) + '%');
    rail.style.setProperty('--idx', String(index));
    stage?.setLook(looks[index]);
    updateText();
    rail.dataset.feedback = '';
    clearTimeout(feedback);
    feedback = window.setTimeout(() => delete rail.dataset.feedback, 750);
  }

  let drag: { id: number; y: number; index: number; moved: boolean } | undefined;
  rail.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, y: e.clientY, index, moved: false };
    rail.setPointerCapture(e.pointerId);
  }, { signal });
  rail.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dy = e.clientY - drag.y;
    if (Math.abs(dy) > 3) drag.moved = true;
    if (drag.moved) select(drag.index + Math.round(dy / (well.offsetHeight / 3)));
  }, { signal });
  rail.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved) {
      const box = well.getBoundingClientRect();
      const inside = e.clientX >= box.left-3 && e.clientX <= box.right+3 && e.clientY >= box.top && e.clientY < box.bottom;
      const target = Math.floor((e.clientY-box.top)*3/box.height);
      select(inside && target !== index ? target : (index+1)%3);
    }
    drag = undefined;
  }, { signal });
  rail.addEventListener('lostpointercapture', () => { drag = undefined; }, { signal });
  rail.addEventListener('click', e => { if (!e.detail) select((index+1)%3); }, { signal });
  rail.addEventListener('keydown', e => {
    const targets: Record<string, number> = { ArrowDown:index+1, ArrowRight:index+1, ArrowUp:index-1, ArrowLeft:index-1, Home:0, End:2 };
    if (e.key in targets) { e.preventDefault(); select(targets[e.key]); }
  }, { signal });

  // All three passes share one movie clock. The moving first image also covers buffering or blocked autoplay.
  function playMovie() {
    if (!pinned && !live) void video.play().catch(() => {});
  }
  video.addEventListener('playing', () => host.classList.add('is-playing'), { signal });
  for (const event of ['waiting','stalled','error']) {
    video.addEventListener(event, () => {
      if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) host.classList.remove('is-playing');
    }, { signal });
  }
  host.addEventListener('robot-redocked', () => { updateText(); playMovie(); }, { signal });

  // The movie runs independently of WebGL. A deliberate touch on the character activates its original reactions.
  async function activate(x: number, y: number, force = false) {
    if (loading || live || noGPU || motion.matches || pinned) return;
    loading = true;
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      const info = probe?.getExtension('WEBGL_debug_renderer_info');
      const gpu = probe?.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER);
      probe?.getExtension('WEBGL_lose_context')?.loseContext();
      if (!probe || (!force && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gpu)))) { noGPU = true; return; }
      const { mountRobot } = await import('./stage.js');
      if (signal.aborted || pinned) return;
      const small = matchMedia('(max-width:900px), (pointer:coarse)').matches;
      stage = mountRobot(frame, { glb: small ? host.dataset.glbSmall : host.dataset.glb, small, onReady: () => {
        if (signal.aborted) return;
        stage?.setLook(looks[index]);
        live = true;
        video.pause();
        if (!force) stage?.reactAt(x,y);
      } });
    } catch {
      noGPU = true;
    } finally { loading = false; }
  }
  let down: [number, number] | undefined;
  frame.addEventListener('pointerdown', e => { if (e.isPrimary && e.button === 0) down = [e.clientX,e.clientY]; }, { signal });
  frame.addEventListener('pointercancel', () => { down = undefined; }, { signal });
  frame.addEventListener('pointerup', e => {
    const start = down; down = undefined;
    if (!start || Math.hypot(e.clientX-start[0],e.clientY-start[1])>6 || stage) return;
    const rect = frame.getBoundingClientRect();
    void activate((e.clientX-rect.left)*2/rect.width-1, 1-(e.clientY-rect.top)*2/rect.height);
  }, { signal });

  function stopLive() {
    stage?.dispose(); stage = undefined; live = false;
    frame.classList.remove('is-ready');
  }
  function setPaused(value: boolean) {
    pinned = value;
    const poster = frame.querySelector('img')!;
    const source = frame.querySelector('picture source')!;
    if (pinned) {
      stopLive();
      video.pause();
      poster.src = source.srcset;
    } else {
      poster.src = poster.dataset.motion!;
      if (!video.currentSrc && motion.matches) {
        const sources = Array.from(video.querySelectorAll('source'));
        const selected = sources.find(s => !s.dataset.viewport || matchMedia(s.dataset.viewport).matches);
        if (selected) video.src = selected.src;
      }
      playMovie();
    }
    host.classList.toggle('robot-paused', pinned && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA);
    updateText();
  }
  pause.addEventListener('click', () => setPaused(!pinned), { signal });
  motion.addEventListener('change', () => { if (motion.matches) setPaused(true); else setPaused(false); }, { signal });
  updateText();
  video.muted = true;
  if (motion.matches) video.pause();
  else { if (!video.paused && video.readyState>=3) host.classList.add('is-playing'); playMovie(); }
  if (new URLSearchParams(location.search).get('robot') === '3d') void activate(0,0,true);
  return () => { events.abort(); clearTimeout(feedback); stopLive(); video.pause(); };
}
