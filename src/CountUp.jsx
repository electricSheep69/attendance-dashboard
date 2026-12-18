import { useEffect, useRef, useState } from 'react';

export default function CountUp({ to, from = 0, duration = 680, decimals = 1 }) {
  const [value, setValue] = useState(to);
  const prevTo = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const startVal = prevTo.current === null ? from : prevTo.current;
    prevTo.current = to;

    if (reduced || Math.abs(to - startVal) < 0.01) {
      setValue(to);
      return undefined;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(startVal + (to - startVal) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setValue(to);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, from, duration]);

  return value.toFixed(decimals);
}
