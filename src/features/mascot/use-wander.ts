'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion';
import { nextWalk } from './wander';

export interface WanderPos {
  /** % of the room width */
  x: number;
  facing: 'left' | 'right';
  walking: boolean;
  durationMs: number;
  /** CSS steps() count so she moves in pixel hops */
  steps: number;
}

const FIRST_REST_MS = 3000;
const CENTER: WanderPos = { x: 50, facing: 'right', walking: false, durationMs: 0, steps: 1 };

/**
 * Miffy strolls around her room while `active` (timer idle, no reaction playing).
 * When she stops being active mid-walk she freezes where she is. Off for reduced motion.
 */
export function useWander(active: boolean, el: RefObject<HTMLElement | null>): WanderPos {
  const reduced = useReducedMotion();
  const [pos, setPos] = useState<WanderPos>(CENTER);
  const xRef = useRef(CENTER.x);

  useEffect(() => {
    if (!active || reduced) return;
    const node = el.current;
    let timer = 0;
    let walkingNow = false;
    const walk = () => {
      const w = nextWalk(xRef.current, Math.random);
      const steps = Math.max(2, Math.round(Math.abs(w.targetX - xRef.current) / 2));
      xRef.current = w.targetX;
      walkingNow = true;
      setPos({ x: w.targetX, facing: w.facing, walking: true, durationMs: w.durationMs, steps });
      timer = window.setTimeout(() => {
        walkingNow = false;
        setPos((p) => ({ ...p, walking: false }));
        timer = window.setTimeout(walk, w.restMs);
      }, w.durationMs);
    };
    timer = window.setTimeout(walk, FIRST_REST_MS);
    return () => {
      window.clearTimeout(timer);
      if (!walkingNow) return;
      // freeze mid-walk: read where the transition currently is
      const parent = node?.parentElement;
      let x = xRef.current;
      if (node && parent && parent.clientWidth > 0) {
        x = (parseFloat(getComputedStyle(node).left) / parent.clientWidth) * 100;
        if (!Number.isFinite(x)) x = xRef.current;
      }
      xRef.current = x;
      setPos((p) => ({ ...p, x, walking: false, durationMs: 0 }));
    };
  }, [active, reduced, el]);

  return reduced ? CENTER : pos;
}
