const preference = 'als-flying-camera';
let shown = true;

export function mountFlightSwitch(host, signal, onChange) {
  // Keep the in-memory setting across language changes if storage is blocked.
  try { shown = localStorage.getItem(preference) !== 'hidden'; } catch {}
  // Keep the button out of the aria-hidden illustration and next to it in tab order.
  const button = document.getElementById('flight-rail').content.firstElementChild.cloneNode(true);
  const tip = button.querySelector('.state-tip');
  const en = document.documentElement.lang === 'en';
  button.setAttribute('aria-label', en ? 'Flying camera' : '飞行摄像机');
  host.before(button);
  let feedback, drag;

  function describe() {
    delete button.dataset.feedback;
    tip.textContent = en ? (shown ? 'Hide flying camera' : 'Show flying camera')
      : (shown ? '隐藏飞行摄像机' : '显示飞行摄像机');
  }

  function select(next) {
    if (shown === next) return;
    shown = next;
    try { localStorage.setItem(preference, shown ? 'shown' : 'hidden'); } catch {}
    button.setAttribute('aria-checked', String(shown));
    tip.textContent = en ? (shown ? 'Camera visible' : 'Camera hidden')
      : (shown ? '飞行摄像机已显示' : '飞行摄像机已隐藏');
    button.dataset.feedback = '';
    clearTimeout(feedback);
    feedback = setTimeout(describe, 1000);
    onChange();
  }

  button.setAttribute('aria-checked', String(shown));
  describe();
  button.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id:e.pointerId, y:e.clientY };
    button.setPointerCapture(e.pointerId);
  }, {signal});
  button.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const dy = e.clientY - drag.y;
    drag = null;
    select(Math.abs(dy) < 6 ? !shown : dy < 0);
  }, {signal});
  button.addEventListener('lostpointercapture', () => { drag = null; }, {signal});
  button.addEventListener('click', e => { if (!e.detail) select(!shown); }, {signal});
  button.addEventListener('keydown', e => {
    if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
    e.preventDefault();
    select(e.key === 'ArrowUp' || e.key === 'Home');
  }, {signal});
  signal.addEventListener('abort', () => {
    clearTimeout(feedback);
    button.remove();
  }, {once:true});
  return {button, get shown() { return shown; }};
}
