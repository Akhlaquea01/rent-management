import { useEffect, useRef, useState } from 'react';

/**
 * Animates a numeric display from 0 to `value` over `duration` ms using
 * requestAnimationFrame. Re-triggers whenever `value` changes (e.g. the
 * user switches the selected year). Non-finite/negative-safe: falls back
 * to displaying the raw value immediately if it isn't a finite number.
 */
export function useCountUp(value: number, duration = 600): number {
  const [displayValue, setDisplayValue] = useState(0);
  const frameRef = useRef<number>();

  useEffect(() => {
    if (!Number.isFinite(value)) {
      setDisplayValue(value);
      return;
    }

    const startValue = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = startValue + (value - startValue) * progress;
      setDisplayValue(current);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    // requestAnimationFrame is throttled/suspended entirely by browsers
    // when the tab is backgrounded (e.g. opened in a new tab that isn't
    // focused yet) - this fallback guarantees the real value still lands
    // instead of the stat staying frozen at 0 until the tab regains focus.
    const fallback = setTimeout(() => setDisplayValue(value), duration + 100);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      clearTimeout(fallback);
    };
  }, [value, duration]);

  return displayValue;
}
