/** The painted world is wider than any screen, so the camera can move without showing an edge. */
export const WORLD = { x: -3200, y: -1100, w: 8100, h: 3700 }
export interface Focus { x: number; y: number; w: number; h: number }
/** Strips along the edges that belong to buttons, words and cards. The picture never goes under them. */
export interface Edge { l: number; r: number; t: number; b: number }
export const NONE: Edge = { l: 0, r: 0, t: 0, b: 0 }
const free = (W: number, H: number, e: Edge) => [Math.max(60, W - e.l - e.r), Math.max(60, H - e.t - e.b)] as const
/** Fits what matters into the part of the screen that is free, and never shows past the painted edge. */
export function camera(f: Focus, W: number, H: number, e: Edge = NONE) {
  const [w, h] = free(W, H, e)
  const s = Math.max(Math.min(w / f.w, h / f.h), W / WORLD.w, H / WORLD.h)
  const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
  const x = cl(f.x + f.w / 2 - (e.l + w / 2) / s, WORLD.x, WORLD.x + WORLD.w - W / s)
  const y = cl(f.y + f.h / 2 - (e.t + h / 2) / s, WORLD.y, WORLD.y + WORLD.h - H / s)
  return { box: `${x.toFixed(1)} ${y.toFixed(1)} ${(W / s).toFixed(1)} ${(H / s).toFixed(1)}`, scale: s }
}
/** Of the ways to arrange a scene, the one that shows it biggest in the free part of the screen. */
export function best<T extends { view: Focus }>(ways: readonly T[], W: number, H: number, e: Edge = NONE): T {
  const [w, h] = free(W, H, e), size = (t: T) => Math.min(w / t.view.w, h / t.view.h)
  return ways.reduce((a, b) => (size(b) > size(a) * 1.02 ? b : a))
}
