// The homepage builds its project cards again when the language or filter changes.
// Keep each rig's input, loading and graphics lifetime with its own DOM element.
class AppleCameraRig extends HTMLElement {
  connectedCallback() {
    const connection = this.connection = Symbol();
    queueMicrotask(() => { if (this.connection === connection && this.isConnected) this.mount(); });
  }
  disconnectedCallback() { this.connection = null; this.cleanup?.(); this.cleanup = null; }
  mount() {
    const el = this, canvas = el.querySelector('canvas'), still = el.querySelector('.ar-still');
    const buttons = [...el.querySelectorAll('[data-aim]')], value = el.querySelector('output');
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController(), signal = listeners.signal;
    let choice = Number(el.dataset.aim || 1), stage, pending, visible = false, timer, failed = false;
    function display() {
      el.dataset.aim = String(choice);
      for (const [i,b] of buttons.entries()) b.setAttribute('aria-pressed', String(i === choice));
      value.textContent = 'ABC'[choice];
      const src = el.dataset.assets + ['left','front','right'][choice] + '.webp';
      if (still.getAttribute('src') !== src) still.src = src;
    }
    function choose(i, focus) {
      choice = i; display(); stage?.aim(i);
      if (focus) buttons[i].focus({preventScroll:true});
    }
    for (const [i,button] of buttons.entries()) {
      button.addEventListener('click', () => choose(i,false), {signal});
      button.addEventListener('keydown', e => {
        const next = {ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
        if (next !== undefined) { e.preventDefault(); choose(next,true); }
      }, {signal});
    }
    const active = () => visible && !el.hidden && !document.hidden && !signal.aborted;
    function drop() { stage?.dispose(); stage = null; delete el.dataset.live; }
    async function sync() {
      clearTimeout(timer);
      if (!active()) { stage?.pause(); timer = setTimeout(drop, 8000); return; }
      display();
      if (media.matches) { drop(); return; }
      if (stage) { stage.resume(choice); return; }
      if (pending || failed) return;
      pending = true;
      try {
        const {buildRig} = await import('./stage.js');
        if (!active() || media.matches) return;
        const next = await buildRig(canvas, el.dataset.assets);
        if (!active() || media.matches || failed) { next.dispose(); return; }
        stage = next; stage.resume(choice); el.dataset.live = '';
      } catch { failed = true; drop(); }
      finally { pending = false; }
    }
    canvas.addEventListener('webglcontextlost', () => { failed = true; drop(); }, {signal});
    document.addEventListener('visibilitychange', sync, {signal}); media.addEventListener('change', sync, {signal});
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    io.observe(el);
    const attr = new MutationObserver(sync); attr.observe(el,{attributes:true,attributeFilter:['hidden']});
    this.cleanup = () => { listeners.abort(); io.disconnect(); attr.disconnect(); clearTimeout(timer); drop(); };
  }
}
if (!customElements.get('apple-camera-rig')) customElements.define('apple-camera-rig',AppleCameraRig);
