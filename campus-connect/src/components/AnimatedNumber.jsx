import { useEffect, useRef, useState } from 'react';
import useInView from '../hooks/useInView';
import useReducedMotion from '../hooks/useReducedMotion';

export default function AnimatedNumber({ value, duration = 650, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.2, once: true });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduced) return undefined;

    const endVal = Number(value) || 0;
    const startTime = performance.now();
    let rafId = 0;

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(endVal * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, inView, reduced]);

  const shown = reduced || !inView ? value : display;

  return (
    <span ref={ref}>
      {shown}
      {suffix}
    </span>
  );
}
