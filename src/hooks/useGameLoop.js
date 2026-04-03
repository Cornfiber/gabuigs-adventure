import { useRef, useEffect } from 'react';

export function useGameLoop(update, isActive) {
  const rafRef      = useRef(null);
  const lastTimeRef = useRef(null);
  const updateRef   = useRef(update);

  useEffect(() => { updateRef.current = update; });

  useEffect(() => {
    if (!isActive) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current  = null;
      lastTimeRef.current = null;
      return;
    }

    const loop = (ts) => {
      if (!lastTimeRef.current) lastTimeRef.current = ts;
      const dt = Math.min((ts - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = ts;
      updateRef.current(dt);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current  = null;
      lastTimeRef.current = null;
    };
  }, [isActive]);
}
