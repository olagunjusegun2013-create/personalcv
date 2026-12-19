import { useEffect, useState } from 'react';

export function useSubtleParallax(factor = 0.14, maxOffset = 48) {
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedQuery.matches) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      if (reducedQuery.matches) {
        setOffsetY(0);
        return;
      }
      const next = Math.min(maxOffset, Math.max(0, window.scrollY * factor));
      setOffsetY(Number(next.toFixed(1)));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [factor, maxOffset]);

  return offsetY;
}
