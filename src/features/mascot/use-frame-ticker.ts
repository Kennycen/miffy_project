'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion';

/**
 * Frame index for a looping animation, driven by requestAnimationFrame but
 * only updating state at `fps` (capped at 6). Frozen on frame 0 when the user
 * prefers reduced motion.
 */
export function useFrameTicker(frameCount: number, fps: number, key: string): number {
  const reduced = useReducedMotion();
  const [state, setState] = useState({ key, frame: 0 });

  useEffect(() => {
    if (reduced || frameCount <= 1) return;
    const interval = 1000 / Math.min(6, Math.max(1, fps));
    let raf = 0;
    let last = performance.now();
    let frame = 0;
    const loop = (t: number) => {
      if (t - last >= interval) {
        last = t;
        frame = (frame + 1) % frameCount;
        setState({ key, frame });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [frameCount, fps, reduced, key]);

  // restart from frame 0 whenever the animation changes
  return reduced || state.key !== key ? 0 : state.frame % Math.max(1, frameCount);
}
