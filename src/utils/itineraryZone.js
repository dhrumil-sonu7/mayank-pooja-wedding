/**
 * Detects whether the viewport is currently within the Events Itinerary chapter
 * (Chapter I / day-3 reception, before Chapter II / blessings).
 */
export function isViewportInItinerary() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const day3 = document.getElementById('day-3');
  const blessings = document.getElementById('blessings');
  if (!day3) return false;

  const vh = window.innerHeight || 800;
  const enteredItinerary = day3.getBoundingClientRect().top <= vh * 0.62;
  const inDay3OrAbove = day3.getBoundingClientRect().bottom >= vh * 0.22;
  const beforeBlessings = !blessings || blessings.getBoundingClientRect().top > vh * 0.48;

  return enteredItinerary && inDay3OrAbove && beforeBlessings;
}

/**
 * Subscribes to itinerary zone changes driven by scroll/resize at 60fps rAF throttling.
 */
export function subscribeItineraryZone(enabled, onChange) {
  if (!enabled || typeof window === 'undefined') {
    onChange(false);
    return () => {};
  }

  let rafId = 0;
  let lastState = null;

  const checkZone = () => {
    rafId = 0;
    const nextState = isViewportInItinerary();
    if (nextState !== lastState) {
      lastState = nextState;
      onChange(nextState);
    }
  };

  const scheduleCheck = () => {
    if (!rafId) rafId = requestAnimationFrame(checkZone);
  };

  checkZone();
  window.addEventListener('scroll', scheduleCheck, { passive: true });
  window.addEventListener('resize', scheduleCheck, { passive: true });

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', scheduleCheck);
    window.removeEventListener('resize', scheduleCheck);
  };
}
