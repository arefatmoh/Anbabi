const TICK_MS = 1500;

/**
 * Calls `onTick` with the seconds really spent reading: the page is on screen
 * and the reader has touched, scrolled or typed within `idleMs`. Returns a stop
 * function, which reports the last seconds with `leaving`.
 */
export function trackReading(
  onTick: (seconds: number, leaving: boolean) => void,
  idleMs = 120_000,
) {
  let lastTick = performance.now();
  let lastMove = lastTick;
  const moved = () => {
    lastMove = performance.now();
  };
  // A long gap means the device slept, so it does not count.
  function elapsed(now: number) {
    const seconds =
      now - lastMove < idleMs
        ? Math.min(now - lastTick, TICK_MS * 2) / 1000
        : 0;
    lastTick = now;
    return seconds;
  }
  function tick(leaving: boolean) {
    const now = performance.now();
    const seconds = elapsed(now);
    onTick(document.visibilityState === "visible" ? seconds : 0, leaving);
  }
  function onVisibility() {
    if (document.visibilityState === "hidden") {
      // Count up to this moment, then stop until the reader is back.
      onTick(elapsed(performance.now()), true);
    } else {
      lastTick = performance.now();
      moved();
    }
  }

  const events = [
    "scroll",
    "pointerdown",
    "pointermove",
    "keydown",
    "touchmove",
  ];
  events.forEach((name) =>
    window.addEventListener(name, moved, { passive: true, capture: true }),
  );
  document.addEventListener("visibilitychange", onVisibility);
  const timer = window.setInterval(() => tick(false), TICK_MS);
  return () => {
    window.clearInterval(timer);
    events.forEach((name) =>
      window.removeEventListener(name, moved, { capture: true }),
    );
    document.removeEventListener("visibilitychange", onVisibility);
    tick(true);
  };
}
