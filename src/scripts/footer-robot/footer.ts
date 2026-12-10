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
  let useMovie = false, movieTimer = 0;
  let loadingLive = false, holdMovie = false, wantsInteraction = false, pendingSalute = false;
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
    window.clearTimeout(movieTimer);
    if (signal.aborted || !visible || document.hidden || motion.matches || host.classList.contains('is-ready')) {
      video.pause(); play.hidden = true; return;
    }
    // A nearby GPU model usually finishes before the first visible frame. Keep the still
    // in place briefly instead of starting a second patrol that disappears in mid-stride.
    if (!useMovie) {
      movieTimer = window.setTimeout(() => { useMovie = true; syncMovie(); }, 850);
      return;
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
    if (host.classList.contains('is-ready') || motion.matches || !visible || video.paused) return;
    host.classList.add('has-movie'); play.hidden = true; updateLabel();
    // The responsive live stage has a different framing from the recorded camera. Once the
    // reader sees the film, keep it until they leave or deliberately interact with the robot.
    if (loadingLive && !wantsInteraction) { holdMovie = true; stage?.setEnabled(false); }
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
    loadingLive = holdMovie = wantsInteraction = pendingSalute = false;
    stage?.dispose(); stage = undefined;
    host.classList.remove('is-ready');
  }
  function fallback() { stopLive(); useMovie = true; updateLabel(); syncMovie(); }
  async function startLive() {
    if (!near || tried || motion.matches || signal.aborted) return;
    tried = true; loadingLive = true;
    const request = ++generation;
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) { fallback(); return; }
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu) && new URLSearchParams(location.search).get('robot') !== '3d') { fallback(); return; }
      const {mountPatrol} = await import('./patrol.js');
      if (signal.aborted || request !== generation) return;
      const small = matchMedia('(max-width:900px), (pointer:coarse)').matches;
      stage = mountPatrol(host, canvas, {
        glb: small ? host.dataset.glbSmall : host.dataset.glb, small,
        onLabel: (label: string) => { if (host.classList.contains('is-ready')) host.dataset.state = label; },
        onReady: (label: string) => {
          loadingLive = false; host.dataset.state = label; syncMovie();
          if (pendingSalute) { pendingSalute = false; stage?.salute(); }
        },
        onError: () => { if (request === generation) fallback(); }
      });
      if (holdMovie) stage.setEnabled(false);
    } catch { if (request === generation) fallback(); }
  }
  const approach = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; void startLive(); },
    {rootMargin: Math.round(innerHeight * 2)+'px 0px'});
  function releaseMovie(interact = false) {
    holdMovie = false; wantsInteraction = interact;
    // Give the ready model the next visible frame before resuming a paused video.
    useMovie = false; stage?.setEnabled(true);
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && holdMovie) releaseMovie();
    syncMovie();
  });
  approach.observe(host); viewport.observe(host);
  // In the recorded frame, a tap on white space should keep playing the video as usual.
  // Sample only the patch under the finger, using the same contain/bottom fit as the video.
  let hitContext: CanvasRenderingContext2D | null | undefined;
  host.addEventListener('pointerdown', event => {
    if (!holdMovie || event.button !== 0 || video.readyState < 2 || !video.videoWidth) return;
    const r = video.getBoundingClientRect();
    const scale = Math.min(r.width / video.videoWidth, r.height / video.videoHeight);
    const x = (event.clientX - r.left - (r.width - video.videoWidth * scale) / 2) / scale;
    const y = (event.clientY - r.bottom) / scale + video.videoHeight;
    if (!(x >= 0 && x < video.videoWidth && y >= 0 && y < video.videoHeight)) return;
    if (hitContext === undefined) {
      const sample = document.createElement('canvas'); sample.width = sample.height = 5;
      hitContext = sample.getContext('2d', {willReadFrequently:true});
    }
    if (!hitContext) return;
    const span = 8 / scale;
    hitContext.fillStyle = 'white'; hitContext.fillRect(0, 0, 5, 5);
    hitContext.drawImage(video, x - span / 2, y - span / 2, span, span, 0, 0, 5, 5);
    const pixels = hitContext.getImageData(0,0,5,5).data;
    let dark = 0;
    for (let i = 0; i < pixels.length; i += 4) if (Math.max(pixels[i], pixels[i+1], pixels[i+2]) < 210) dark++;
    if (dark < 4) return;
    pendingSalute = true; releaseMovie(true);
  }, {signal});
  function requestEmailInteraction(event: Event) {
    if (!loadingLive || !(event.target instanceof Element) || !event.target.closest('.home-footer-email')) return;
    wantsInteraction = true;
    if (holdMovie) releaseMovie(true);
  }
  document.addEventListener('focusin', requestEmailInteraction, {signal});
  document.addEventListener('pointerover', requestEmailInteraction, {signal});
  canvas.addEventListener('webglcontextlost', fallback, {signal});
  document.addEventListener('visibilitychange', syncMovie, {signal});
  motion.addEventListener('change', () => {
    if (motion.matches) { stopLive(); tried = false; useMovie = false; host.classList.remove('has-movie'); host.dataset.state = 'guard'; }
    else void startLive();
    syncMovie();
  }, {signal});
  return () => {
    listeners.abort(); viewport.disconnect(); approach.disconnect(); watch.disconnect(); window.clearTimeout(movieTimer);
    stopLive(); video.pause(); video.removeAttribute('src'); video.load();
  };
}
