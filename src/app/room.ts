// Shares out the screen. Every size on it comes from here, from one measured box, so nothing can disagree about the space.
// Lying down: Back, Menu, the levels and Kislap on the left, the words below, cards or buttons on the right.
// Upright: the same row above with the words below it, the picture in the middle, cards or buttons below.
import type { Edge } from '../art/camera'

export interface Want { cards?: boolean; tools?: boolean; words?: boolean; levels?: boolean }
export interface Room { w: number; h: number; fit: number; tall: boolean; low: boolean; edge: Edge; css: Record<string, string> }
const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** The level bar: five signs in the rows that make them biggest inside this box. With room for it, one straight line. */
function signs(w: number, h: number) {
  const size = (c: number) => { const rows = Math.ceil(5 / c); return Math.min((w - (c - 1) * 5) / c, (h - (rows - 1) * 5) / rows, 40) }
  const cols = size(1) >= 34 ? 1 : [5, 3, 2].reduce((a, b) => (size(b) > size(a) + 1 ? b : a)), sign = Math.max(14, size(cols)), rows = Math.ceil(5 / cols)
  return { sign, row: cols * sign + (cols - 1) * 5, need: rows * sign + (rows - 1) * 5 + 44 }
}

/** `fit` is 1. The screen guard makes it smaller when something still does not fit.
 *  `levels`: Back, Menu and the level bar stand together. Without it there is only Back. */
export function room(w: number, h: number, want: Want = {}, fit = 1): Room {
  const tall = h > w * 0.9 || (w < 480 && h > w * 0.7), low = !tall && h < 300, talks = want.words !== false
  const px = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`--${k}`, `${Math.round(v * 100) / 100}px`]))
  const done = (edge: Edge, o: Record<string, number>): Room => ({ w, h, fit, tall, low, edge, css: { '--fit': `${fit}`, ...px({ cw: w / 100, ch: h / 100, l: edge.l, r: edge.r, t: edge.t, b: edge.b, ...o }) } })
  if (tall) {
    // A finger needs 96 px. Only a very short screen gets less.
    const btn = cl(h * 0.165, 60, 96) * fit, nav = Math.min(72, btn * (btn < 87 ? 0.68 : 0.83)), bar = btn + 14, say = talks ? cl(h * 0.1, 58, 120) * Math.min(1, fit + 0.1) : 0
    const zone = want.cards ? cl(h * 0.24, 110, 250) * fit : btn + 20
    // On the free play screen her three ways stand in their own row below the words.
    const slot = want.tools ? cl(h * 0.07, 32, 60) * fit : 0
    // From left to right: Back, Menu, the level bar, Kislap.
    const way = 2 * nav + 13, five = signs(Math.min(w - way - btn - 26, 250), btn - 40)
    return done({ l: 0, r: 0, t: bar + say + 6 + (slot ? slot + 8 : 0), b: zone + 4 }, { btn, kis: btn, tile: btn, nav, nt: 6, ng: 3, bar, say, side: w, slot, wl: way, wt: 6, way: cl(five.need, nav, btn), title: cl(h * 0.09, 40, 90), ...five })
  }
  // Lying down, the left column holds Back, Menu, the level bar and Kislap, one below the other.
  // Is the screen too low for that, the level bar stands beside the two buttons.
  const btn = cl((h - 30) / 2, 56, 96) * fit, beside = !!want.levels && h < 358
  const kis = beside ? cl(h - 154, Math.min(btn, 86 * fit), btn) : btn, nt = cl(h * 0.02 - 3, 2, 9), ng = cl((h - 350) * 0.06, 2, 10)
  const nav = Math.min(72 * fit, want.levels ? (h - kis - 10) / 2 : Math.max(48, h - btn - 60)), both = 2 * nav + ng
  const broad = (h < 330 ? 89 : 98) * fit, l = beside ? nav + broad + 14 : btn + 18, wt = beside ? nt : nt + both + ng + 1
  const say = talks ? cl(h * 0.2, 54, 118) * Math.min(1, fit + 0.1) : 0
  // Three cards stand below each other. When the screen is too low for that, they stand side by side.
  const card = cl(w * 0.135, 86, 126) * fit, side = want.cards ? (low ? 3 * card + 34 : cl(w * 0.27, 190, 330)) : want.tools && low ? 2 * btn + 32 : btn + 22
  // The five new friends stand in one row. If they would get too small for a finger, they stand in two rows.
  const five = (w - l - (low ? btn + 22 : side) - 40) / 5, tile = five >= 86 || h < 300 ? Math.min(btn, five) : btn
  const free = beside ? both : h - wt - btn - 9 - ng - 2, bar5 = signs((beside ? broad : l - 10) - 18, free - 38), way = Math.max(Math.min(free, bar5.need), Math.min(free, btn))
  // Her three ways stand beside the words. On a low screen they stand in the free corner beside the go button.
  const slot = !want.tools ? 0 : low ? (btn - 6) / 2.12 : cl((w - l - side - 330) / 3.2, 30, Math.min(say - 14, 54))
  return done({ l, r: side, t: 4, b: say }, { btn, kis, nav, nt, ng, say, side, card, tile, bar: 0, slot, wl: beside ? nav + 8 : 5, wt, ww: beside ? broad : l - 10, way, sl: kis + 18, title: cl(h * 0.15, 34, 96), ...bar5 })
}
