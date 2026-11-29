'use client';

import { useEffect, useRef } from 'react';
import { LEGEND, type Legend } from '@/lib/sprites/palette';
import { parseFrame, type ParsedFrame } from '@/lib/sprites/parse';
import { backingScale, drawFrame } from '@/lib/sprites/render';

// parsed frames, per palette (each companion draws with its own colors)
const cache = new WeakMap<Legend, WeakMap<readonly string[], ParsedFrame>>();
function parsed(rows: readonly string[], legend: Legend): ParsedFrame {
  let byRows = cache.get(legend);
  if (!byRows) {
    byRows = new WeakMap();
    cache.set(legend, byRows);
  }
  let p = byRows.get(rows);
  if (!p) {
    p = parseFrame(rows, legend);
    byRows.set(rows, p);
  }
  return p;
}

/**
 * Draws one sprite frame at an integer `scale` (CSS px per sprite pixel).
 * The backing store is scaled by devicePixelRatio (rounded to an integer) so
 * pixels stay perfectly crisp on retina screens.
 */
export function SpriteCanvas({
  frame,
  scale = 4,
  legend = LEGEND,
  label,
  className = '',
}: {
  frame: readonly string[];
  scale?: number;
  legend?: Legend;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = Math.max(1, Math.round(scale));
  const w = frame[0]?.length ?? 0;
  const h = frame.length;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const backing = backingScale(s, window.devicePixelRatio || 1);
    if (canvas.width !== w * backing) canvas.width = w * backing;
    if (canvas.height !== h * backing) canvas.height = h * backing;
    drawFrame(ctx, parsed(frame, legend), backing);
  }, [frame, legend, s, w, h]);

  return (
    <canvas
      ref={ref}
      width={w * s}
      height={h * s}
      style={{ width: w * s, height: h * s }}
      className={`block pixelated ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
