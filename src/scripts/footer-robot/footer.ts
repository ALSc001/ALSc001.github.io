export function mountFooterRobot(host: HTMLElement) {
  const video = host.querySelector('video')!;
  const track = video.querySelector('track')!;
  const canvas = host.querySelector('canvas')!;
  const play = host.querySelector('button')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const {signal} = listeners;
  let stage: ReturnType<typeof import('./patrol.js').mountPatrol> | undefined;
  let visible = false, near = false, tried = false, generation = 0;
  host.dataset.mounted = '1';
  host.dataset.state = 'guard';

  function dock() {
    const footer = document.querySelector('.home-colophon');
    if (footer && footer.previousElementSibling !== host) footer.before(host);
  }
  dock();
  const watch = new MutationObserver(dock);
  watch.observe(document.getElementById('app') || document.body, {childList:true, subtree:true});

  function syncMovie() {
    if (signal.aborted || !visible || document.hidden || motion.matches || host.classList.contains('is-ready')) {
      video.pause(); play.hidden = true; return;
    }
    if (!video.hasAttribute('src')) {
      video.muted = true;
      video.src = video.dataset.src!;
      track.src = track.dataset.src!;
      track.track.mode = 'hidden';
    }
    void video.play().catch(err => {
      if (err.name === 'NotAllowedError' && !signal.aborted && !motion.matches && !host.classList.contains('is-ready')) play.hidden = false;
    });
  }
  function updateLabel() {
    const cue = track.track.activeCues?.[0] as VTTCue | undefined;
    if (cue && !host.classList.contains('is-ready') && !motion.matches) host.dataset.state = cue.text;
  }
  track.track.addEventListener('cuechange', updateLabel, {signal});
  video.addEventListener('playing', () => {
    host.classList.add('has-movie'); play.hidden = true; updateLabel();
  }, {signal});
  video.addEventListener('error', () => {
    host.classList.remove('has-movie'); host.dataset.state = 'guard';
    play.hidden = motion.matches || host.classList.contains('is-ready');
  }, {signal});
  play.addEventListener('click', () => {
    if (video.error) video.load();
    syncMovie();
  }, {signal});
  function stopLive() {
    ++generation;
    stage?.dispose(); stage = undefined;
    host.classList.remove('is-ready');
  }
  function fallback() { stopLive(); updateLabel(); syncMovie(); }
  async function startLive() {
    if (!near || tried || motion.matches || signal.aborted) return;
    tried = true;
    const request = ++generation;
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return;
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu) && new URLSearchParams(location.search).get('robot') !== '3d') return;
      const {mountPatrol} = await import('./patrol.js');
      if (signal.aborted || request !== generation) return;
      const small = matchMedia('(max-width:900px), (pointer:coarse)').matches;
      stage = mountPatrol(host, canvas, {
        glb: small ? host.dataset.glbSmall : host.dataset.glb, small,
        onLabel: (label: string) => { if (host.classList.contains('is-ready')) host.dataset.state = label; },
        onReady: (label: string) => { host.dataset.state = label; syncMovie(); },
        onError: () => { if (request === generation) fallback(); }
      });
    } catch { if (request === generation) fallback(); }
  }
  const approach = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; void startLive(); },
    {rootMargin: Math.round(innerHeight * 2)+'px 0px'});
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMovie(); });
  approach.observe(host); viewport.observe(host);
  canvas.addEventListener('webglcontextlost', fallback, {signal});
  document.addEventListener('visibilitychange', syncMovie, {signal});
  motion.addEventListener('change', () => {
    if (motion.matches) { stopLive(); tried = false; host.classList.remove('has-movie'); host.dataset.state = 'guard'; }
    else void startLive();
    syncMovie();
  }, {signal});
  return () => {
    listeners.abort(); viewport.disconnect(); approach.disconnect(); watch.disconnect();
    stopLive(); video.pause(); video.removeAttribute('src'); video.load();
  };
}
