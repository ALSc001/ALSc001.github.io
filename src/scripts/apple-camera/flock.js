import {
  clamp, duration, flock, flyToApple, flyToVFX, foldedAt, paintWires, perched, wingSpread, wireSupports
} from './flight-motion.js';
import { mountFlightSwitch } from './flight-switch.js';

function measure(host, mast, apple) {
  const strip = host.getBoundingClientRect();
  const { width, height:gap } = strip;
  // Only the conductors bleed to the viewport. Keep the 3D scene and both
  // landing positions in card coordinates, excluding any scrollbar gutter.
  const wireWidth = document.documentElement.clientWidth;
  const inset = strip.left;
  const h = innerHeight;
  const mobile = width < 600;
  const divider = mast.getBoundingClientRect();
  const title = mast.firstElementChild.getBoundingClientRect();
  const link = mast.lastElementChild.getBoundingClientRect();
  const poster = apple.querySelector('.archive-body').getBoundingClientRect();
  const far = Math.min(gap * .135, width * .055);
  const ledgeSize = Math.min(gap * .268, width * .116, (link.left - title.right) * .8);
  const clearance = ledgeSize * .58 + 3;
  const ideal = width * (mobile ? .553 : width < 940 ? .739 : .835);
  const vfxX = clamp(ideal, title.right - strip.left + clearance, link.left - strip.left - clearance);
  const vfxY = divider.bottom - strip.top - .5;
  const adX = poster.left - strip.left + poster.width * .826;
  const adY = poster.top - strip.top;
  const adSize = Math.min(ledgeSize, poster.width * .286, apple.firstElementChild.offsetHeight * .7);
  // A local window travels with the bird. Avoid allocating a WebGL surface as tall as the page.
  const stageWidth = Math.min(Math.floor(width), Math.ceil(Math.max(width * .38, 370)));
  const stageHeight = Math.ceil(Math.max(vfxY + ledgeSize, h * .72));
  return { width, wireWidth, inset, gap, h, mobile, far, ledgeSize, vfxX, vfxY, adX, adY, adSize, stageWidth, stageHeight };
}

class CameraFlock extends HTMLElement {
  connectedCallback() {
    // The wall can replace all the cards together on a language change.
    queueMicrotask(() => {
      if (!this.isConnected || this.cleanup) return;
      const work = this.closest('#work');
      const mast = work?.querySelector('#fx-shot2 .plate-mast');
      const apple = work?.querySelector('#archive-apple');
      if (mast && apple) this.cleanup = mountFlight(this, work, mast, apple);
    });
  }

  disconnectedCallback() {
    this.cleanup?.();
    this.cleanup = null;
  }
}

function mountFlight(host, work, mast, apple) {
  const wire = host.querySelector('canvas');
  const shadow = document.createElement('span');
  shadow.hidden = true;
  host.append(shadow);
  const still = new Image();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const { signal } = events;
  let view, stage, loading = false, failed = false, frame = 0;
  let elapsed = 0, clock = 0, last = 0, departure, pointer;
  let previousDistance = 0, movedAt = 0;
  let dirty = true, lastSupports, lastPoses, lastTop;
  let activity = 0, idleTimer = 0;
  const control = mountFlightSwitch(host, signal, () => {
    pointer = lastSupports = lastPoses = null;
    schedule();
  });

  function schedule() {
    clearTimeout(idleTimer);
    if (!frame && !signal.aborted && !host.hidden && !document.hidden) {
      frame = requestAnimationFrame(update);
    }
  }

  function resize() {
    dirty = true;
    schedule();
  }

  function drop() {
    stage?.dispose();
    stage = null;
    shadow.hidden = true;
    control.button.hidden = true;
    delete host.dataset.pose;
    resize();
  }

  function fallback() {
    failed = true;
    drop();
  }

  async function load() {
    if (loading || failed || stage || motion.matches) return;
    loading = true;
    try {
      const { createFlight } = await import('./flight-stage.js');
      if (signal.aborted || host.hidden || motion.matches) return;
      const next = await createFlight(host, flock.length);
      if (signal.aborted || host.hidden || motion.matches) {
        next.dispose();
        return;
      }
      stage = next;
      stage.canvas.addEventListener('webglcontextlost', fallback, {signal});
      last = 0;
      resize();
    } catch {
      if (!signal.aborted) fallback();
    } finally {
      loading = false;
    }
  }

  function update(now) {
    frame = 0;
    if (host.hidden || document.hidden) return;
    const strip = host.getBoundingClientRect();
    const { top } = strip;
    if (!strip.width || !strip.height) return;
    if (dirty) {
      view = measure(host, mast, apple);
      const density = Math.min(2, devicePixelRatio * 1.5);
      wire.style.left = -view.inset + 'px';
      wire.style.width = view.wireWidth + 'px';
      wire.width = Math.round(view.wireWidth * density);
      wire.height = Math.round(view.gap * density);
      stage?.resize(view.stageWidth, view.stageHeight);
      lastSupports = lastPoses = null;
      dirty = false;
    }
    const { width, h, vfxY, adY, stageWidth, stageHeight } = view;
    const divider = top + vfxY;
    const wiresVisible = top + view.gap * .63 > 0 && top + view.gap * .18 < h;
    const inRange = top + view.gap * .25 < h && top + adY > 0;
    const { button, shown } = control;
    const hideSwitch = !inRange || motion.matches || failed;
    if (button.hidden !== hideSwitch) button.hidden = hideSwitch;
    // The other five still move on the wire. Beyond it an invisible hero
    // needs neither a WebGL frame nor a shadow, even when scrolling.
    const hideStage = !shown && !wiresVisible;
    if (stage && stage.canvas.hidden !== hideStage) stage.canvas.hidden = hideStage;
    if (hideStage) {
      shadow.hidden = true;
      last = 0;
      return;
    }
    if (top > h + 500 || top + adY < -200) {
      last = 0;
      return;
    }
    if (!still.src) still.src = host.dataset.assets + 'perched.webp';
    if (!stage) {
      load();
      if (!lastSupports && still.naturalWidth) {
        lastSupports = wireSupports(view, shown ? 0 : duration, 0);
        paintWires(wire, view, lastSupports, still);
      }
      return;
    }
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0;
    last = now;
    if (wiresVisible) activity += dt;
    // Start when the landing spot is visible. A direct link or a fast scroll
    // can already be beyond it, so catch up without moving the visitor's page.
    if (elapsed < duration && divider < h * .92) {
      const catchUp = clamp((.32 - divider/h) / .20, 0, 1);
      elapsed = Math.min(duration, Math.max(elapsed + dt, duration * catchUp));
    }
    if (elapsed >= foldedAt) {
      // Even when the visitor stops near the top, wait for another scroll
      // before leaving a visible divider. Skip that wait if it is offscreen.
      departure = Math.max(departure ?? 0, clamp(divider/h, .08, .92));
    }
    const supports = wireSupports(view, shown ? elapsed : duration, activity);
    if (!lastSupports || supports.some(({u, load, contact}, i) =>
      u !== lastSupports[i].u || load !== lastSupports[i].load || contact !== lastSupports[i].contact
    )) {
      paintWires(wire, view, supports);
      lastSupports = supports;
    }
    // Track native scroll relative to the two measured edges. Both endpoints
    // stay attached to their cards across resizes, reversals and hash jumps.
    const start = (departure ?? .55) * h;
    const range = Math.max(1, adY - vfxY + start - h * .56);
    const distance = elapsed < foldedAt ? 0 : clamp(start - divider - .5, 0, range);
    const flying = distance > 0 && distance < range;
    if (distance !== previousDistance) {
      previousDistance = distance;
      movedAt = now;
    }
    const hovering = flying && now - movedAt >= 1000;
    if (!distance) clock = Math.max(0, Math.min(clock, .42) - dt * 1.35);
    else if (flying && !hovering) clock = distance <= 24 ? Math.min(.42, clock + dt) : clock + dt;
    const hero = distance > 0 ? flyToApple(view, top, distance, range, clock) : flyToVFX(view, elapsed, supports);
    if (!distance && clock > 0) hero.open = wingSpread(clock);
    if (pointer && now - pointer.time > 1400) pointer = null;
    if (pointer && !flying && elapsed === duration) {
      const weight = clamp((1400 - (now-pointer.time)) / 700, 0, 1);
      const dx = pointer.x - strip.left - hero.x;
      const dy = pointer.y - top - hero.y + hero.size * .8;
      hero.yaw += (clamp(Math.atan2(dx,hero.size*2)*180/Math.PI,-49,49) - hero.yaw) * weight;
      hero.pitch += (clamp(Math.atan2(dy,hero.size*2)*180/Math.PI,-15,17) - hero.pitch) * weight;
    }
    if (elapsed >= foldedAt && distance < range / 2) {
      // Tip the housing forward as the covers open so the panels read in silhouette.
      hero.pitch += 14 * hero.open * (1 - hero.air);
    }
    const poses = [hero];
    if (wiresVisible) {
      for (let i=1; i<flock.length; i++) poses.push(perched(view,i,activity,supports));
    }
    const active = (elapsed < duration && divider < h*.92) || (flying && !hovering) || (!distance && clock > 0) || pointer;
    if (active) schedule();
    else if (wiresVisible) idleTimer = setTimeout(schedule, 28);
    // Hold the previous WebGL frame between gestures instead of repainting
    // six stationary models while the visitor is reading.
    if (!active && !flying && lastTop === top && lastPoses?.length === poses.length &&
        poses.every((pose,i) => Object.keys(pose).every(k => pose[k] === lastPoses[i][k]))) return;
    lastTop = top;
    lastPoses = poses;
    const left = Math.round(clamp(hero.x - stageWidth/2, 0, width-stageWidth));
    const y = Math.round(clamp(-top, 0, Math.max(0,adY-stageHeight*.75)));
    stage.paint(poses, left, y, shown);
    // When the reader pauses between cards, leave text and controls legible
    // and let the GPU rest. Both actual perches remain fully opaque.
    const overText = shown && hovering && [.25, .75].some(dy =>
      [-.4, 0, .4].some(dx => document.elementFromPoint(
        strip.left + hero.x + dx * hero.size, top + hero.y - dy * hero.size
      )?.closest('a, button, input, select, label, p, h2, h3, h4, [role="button"]'))
    );
    stage.canvas.classList.toggle('over-copy', overText);
    shadow.hidden = !shown || !hero.shadow;
    if (!shadow.hidden) {
      // Keep the shadow on the actual surface as the foot lifts or approaches it.
      const ledge = distance > range / 2 ? adY : vfxY;
      shadow.style.fontSize = hero.size + 'px';
      shadow.style.opacity = hero.shadow;
      shadow.style.transform = `translate(${hero.x}px,${ledge}px) translate(-50%,-50%) scale(${1 + .32 * (1 - hero.shadow)})`;
    }
    const pose = elapsed < duration ? 'wire' : flying ? 'flight' : distance ? 'apple' : 'vfx';
    if (host.dataset.pose !== pose) host.dataset.pose = pose;
  }

  function follow(event) {
    if (!control.shown || !stage || control.button.contains(event.target) || elapsed < duration || !['vfx','apple'].includes(host.dataset.pose)) return;
    pointer = {x:event.clientX, y:event.clientY, time:performance.now()};
    schedule();
  }

  const size = new ResizeObserver(resize);
  for (const el of [host, work, mast, apple, apple.firstElementChild]) size.observe(el);
  const filter = new MutationObserver(() => {
    if (host.hidden) drop();
    else resize();
  });
  filter.observe(host, { attributes:true, attributeFilter:['hidden'] });
  still.onload = resize;
  motion.addEventListener('change', drop, {signal});
  document.addEventListener('visibilitychange', schedule, {signal});
  window.addEventListener('resize', resize, {signal});
  window.addEventListener('scroll', schedule, {signal, passive:true});
  work.addEventListener('pointermove', follow, {signal, passive:true});
  work.addEventListener('pointerdown', follow, {signal, passive:true});
  schedule();
  return () => {
    events.abort();
    size.disconnect();
    filter.disconnect();
    cancelAnimationFrame(frame);
    still.onload = null;
    drop();
    shadow.remove();
  };
}

if (!customElements.get('camera-flock')) customElements.define('camera-flock', CameraFlock);
