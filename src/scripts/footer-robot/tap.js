// Touch scrolling should pass through the patrol without greeting the scout.
export function onPatrolTap(host, activate) {
  const listeners = new AbortController(), options = { passive: true, signal: listeners.signal };
  let press;
  const moved = e => Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10;
  host.addEventListener('pointerdown', e => {
    press = e.isPrimary && e.button === 0 && !e.target.closest('a, button')
      ? { id: e.pointerId, x: e.clientX, y: e.clientY } : undefined;
  }, options);
  host.addEventListener('pointermove', e => {
    if (press?.id === e.pointerId && moved(e)) press = undefined;
  }, options);
  host.addEventListener('pointercancel', () => { press = undefined; }, options);
  host.addEventListener('pointerup', e => {
    const tap = press?.id === e.pointerId && !moved(e);
    press = undefined;
    if (tap) activate(e);
  }, options);
  return () => listeners.abort();
}
