import { WORLD } from './scenes'
export interface Focus { x: number; y: number; w: number; h: number }
export const ALL: Focus = { x: 210, y: 70, w: 1180, h: 745 }
export const PLAY: Focus = { x: 236, y: 70, w: 1092, h: 745 }
/** Fits what matters into the part of the screen that is free, and never shows past the painted edge. */
export function camera(f: Focus, W: number, H: number, side: number, bottom: number) {
  const w = Math.max(80, W - side), h = Math.max(80, H - bottom)
  const s = Math.max(Math.min(w / f.w, h / f.h), W / WORLD.w, H / WORLD.h)
  const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
  const x = cl(f.x + f.w / 2 - w / 2 / s, WORLD.x, WORLD.x + WORLD.w - W / s)
  const y = cl(f.y + f.h / 2 - h / 2 / s, WORLD.y, WORLD.y + WORLD.h - H / s)
  return { box: `${x.toFixed(1)} ${y.toFixed(1)} ${(W / s).toFixed(1)} ${(H / s).toFixed(1)}`, scale: s }
}
