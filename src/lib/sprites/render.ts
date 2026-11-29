import type { ParsedFrame } from './parse';

/**
 * Integer scale factor for crisp pixels: CSS scale times device pixel ratio,
 * rounded so each sprite pixel maps to a whole number of device pixels.
 */
export function backingScale(cssScale: number, dpr: number): number {
  return Math.max(1, Math.round(cssScale * Math.max(1, dpr)));
}

export function drawFrame(ctx: CanvasRenderingContext2D, frame: ParsedFrame, scale: number): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, frame.width * scale, frame.height * scale);
  for (const r of frame.runs) {
    ctx.fillStyle = r.color;
    ctx.fillRect(r.x * scale, r.y * scale, r.len * scale, scale);
  }
}
