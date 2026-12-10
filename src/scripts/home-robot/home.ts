export function mountHomeRobot(host: HTMLElement) {
  const rail = host.querySelector<HTMLButtonElement>('.rail')!;
  const well = rail.querySelector<HTMLElement>('.glass')!;
  const tip = rail.querySelector<HTMLElement>('.state-tip')!;
  const frame = host.querySelector<HTMLElement>('.home-robot-frame')!;
  let video = frame.querySelector('video')!;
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
  let movieIndex = -1, onScreen = true, blocked = false;
  let pending: HTMLVideoElement | null = null;
  const network = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
  const compact = network?.saveData || ['slow-2g','2g','3g'].includes(network?.effectiveType ?? '');

  function updateText() {
    const en = document.documentElement.lang === 'en';
    const name = (en ? enNames : zhNames)[index];
    if (surface.textContent !== name) surface.textContent = name;
    tip.textContent = name;
    rail.setAttribute('aria-label', en ? 'Change material. Current material: ' + name : '切换材质，当前为' + name);
    pause.textContent = pinned || blocked ? (en ? 'Play animation' : '播放动画') : (en ? 'Pause animation' : '暂停动画');
  }
  function select(next: number) {
    index = Math.max(0, Math.min(2, next));
    host.style.setProperty('--strip', (-100 * index / 3) + '%');
    rail.style.setProperty('--idx', String(index));
    stage?.setLook(looks[index]);
    if (!live && (!pinned || movieIndex >= 0)) syncMovie();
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

  function playMovie() {
    void video.play().catch(err => {
      if (err.name === 'NotAllowedError' && !signal.aborted && !live && !pinned) {
        blocked = true; host.classList.add('needs-play'); updateText();
      }
    });
  }
  function showMovie() {
    if (live || video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    blocked = false; host.classList.remove('needs-play'); host.classList.add('is-playing'); updateText();
  }
  function failedMovie() {
    host.classList.remove('is-playing');
    blocked = true; host.classList.add('needs-play'); updateText();
    if (onScreen && !document.hidden) void activate(0,0,false,false);
  }
  function unload(movie: HTMLVideoElement) {
    movie.onloadedmetadata = movie.oncanplay = movie.onplaying = movie.onerror = null;
    movie.pause();
    movie.removeAttribute('src');
    movie.load();
  }
  function cancelPending() {
    if (pending) unload(pending);
    pending = null;
  }
  function syncMovie() {
    if (live || signal.aborted) return;
    if (!onScreen || document.hidden) { cancelPending(); video.pause(); return; }
    const src = video.dataset.films + looks[index] + (compact ? '-896' : '') + '.mp4?v=f71f48dd00';
    if (movieIndex === index) {
      cancelPending();
    } else if (movieIndex === -1 || !host.classList.contains('is-playing')) {
      cancelPending();
      if (pinned && movieIndex === -1) return;
      movieIndex = index;
      video.src = src;
    } else if (pending?.getAttribute('src') !== src) {
      cancelPending();
      // Keep the current pass moving while the next pass loads and seeks.
      const next = video.cloneNode(false) as HTMLVideoElement;
      const nextIndex = index;
      pending = next;
      next.muted = true;
      next.preload = 'auto';
      next.onloadedmetadata = () => { next.currentTime = video.currentTime % next.duration; };
      let aligned = false;
      next.oncanplay = () => {
        if (pending !== next || next.seeking) return;
        if (!aligned && Math.abs(next.currentTime - video.currentTime) > .12) {
          aligned = true;
          next.currentTime = video.currentTime % next.duration;
          return;
        }
        next.onloadedmetadata = next.oncanplay = null;
        const previous = video;
        video = next;
        previous.replaceWith(next);
        pending = null;
        movieIndex = nextIndex;
        next.onerror = failedMovie;
        next.onplaying = showMovie;
        unload(previous);
        if (!pinned) playMovie();
      };
      next.onerror = () => {
        if (pending !== next) return;
        cancelPending();
        select(movieIndex);
      };
      next.src = src;
    }
    if (pinned) video.pause(); else playMovie();
  }
  video.onplaying = showMovie;
  video.onerror = failedMovie;
  host.addEventListener('robot-redocked', () => { updateText(); syncMovie(); }, { signal });
  const viewport = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; syncMovie(); }, {rootMargin:'80px'});
  viewport.observe(host);
  document.addEventListener('visibilitychange', syncMovie, {signal});

  // The movie runs independently of WebGL. A deliberate touch on the character activates its original reactions.
  async function activate(x: number, y: number, force = false, react = true) {
    if (loading || stage || live || noGPU || motion.matches || pinned) return;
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
        cancelPending();
        video.pause();
        blocked = false; host.classList.remove('needs-play'); updateText();
        if (!force && react) stage?.reactAt(x,y);
      }, onError: () => { stopLive(); if (!video.error) syncMovie(); } });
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
  frame.querySelector('canvas')!.addEventListener('webglcontextlost', () => {
    noGPU = true; stopLive(); syncMovie();
  }, {signal});
  function setPaused(value: boolean) {
    pinned = value;
    if (pinned) {
      stopLive();
      video.pause();
    } else {
      if (video.error) movieIndex = -1;
      syncMovie();
    }
    host.classList.toggle('needs-play', pinned || blocked);
    updateText();
  }
  pause.addEventListener('click', () => setPaused(!(pinned || blocked)), { signal });
  motion.addEventListener('change', () => { if (motion.matches) setPaused(true); else setPaused(false); }, { signal });
  updateText();
  video.muted = true;
  setPaused(pinned);
  if (new URLSearchParams(location.search).get('robot') === '3d') void activate(0,0,true);
  return () => { events.abort(); clearTimeout(feedback); viewport.disconnect(); cancelPending(); stopLive(); unload(video); };
}
