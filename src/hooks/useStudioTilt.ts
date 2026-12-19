import { useCallback, useEffect, useState } from 'react';
import type { MouseEvent } from 'react';

interface TiltState {
  rotateX: number;
  rotateY: number;
}

export function useStudioTilt(maxDegrees = 4) {
  const [tilt, setTilt] = useState<TiltState>({ rotateX: 0, rotateY: 0 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: fine)');

    const update = () => {
      setEnabled(!motionQuery.matches && pointerQuery.matches);
    };

    update();
    motionQuery.addEventListener('change', update);
    pointerQuery.addEventListener('change', update);
    return () => {
      motionQuery.removeEventListener('change', update);
      pointerQuery.removeEventListener('change', update);
    };
  }, []);

  const onMouseMove = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const xRatio = (event.clientX - rect.left) / rect.width - 0.5;
      const yRatio = (event.clientY - rect.top) / rect.height - 0.5;

      setTilt({
        rotateX: Number((-yRatio * maxDegrees * 2).toFixed(2)),
        rotateY: Number((xRatio * maxDegrees * 2).toFixed(2)),
      });
    },
    [enabled, maxDegrees],
  );

  const onMouseLeave = useCallback(() => {
    setTilt({ rotateX: 0, rotateY: 0 });
  }, []);

  const transformStyle = enabled
    ? {
        transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }
    : undefined;

  return {
    onMouseMove,
    onMouseLeave,
    transformStyle,
  };
}
