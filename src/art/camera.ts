import { WORLD } from './scenes'
export interface Focus { x: number; y: number; w: number; h: number }
/** What must be seen, in world units. Nothing else on the screen may lie on top of it. */
export const ALL: Focus = { x: 210, y: 70, w: 1180, h: 745 }
export const DRUM_VIEW: Focus = { x: 240, y: 76, w: 1062, h: 724 }
export const STORY_VIEW: Focus = { x: 252, y: 222, w: 1100, h: 520 }
/** Strips along the edges that belong to buttons, words and cards. The picture never goes under them. */
export interface Edge { l: number; r: number; t: number; b: number }
export const NONE: Edge = { l: 0, r: 0, t: 0, b: 0 }
/** Fits what matters into the part of the screen that is free, and never shows past the painted edge. */
export function camera(f: Focus, W: number, H: number, e: Edge = NONE) {
  const w = Math.max(80, W - e.l - e.r), h = Math.max(80, H - e.t - e.b)
  const s = Math.max(Math.min(w / f.w, h / f.h), W / WORLD.w, H / WORLD.h)
  const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
  const x = cl(f.x + f.w / 2 - (e.l + w / 2) / s, WORLD.x, WORLD.x + WORLD.w - W / s)
  const y = cl(f.y + f.h / 2 - (e.t + h / 2) / s, WORLD.y, WORLD.y + WORLD.h - H / s)
  return { box: `${x.toFixed(1)} ${y.toFixed(1)} ${(W / s).toFixed(1)} ${(H / s).toFixed(1)}`, scale: s }
}
