// Shares out the screen for the music show, both ways up. Every place on it comes from here, in pixels.
import { STARS, type Star } from '../engine/show'
import { BOX } from '../art/stars'

export interface Box { x: number; y: number; w: number; h: number }
const cl = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
/** The smallest touch area on this screen: 96, and less only where the phone is very low. */
export const least = (w: number, h: number) => (h > w ? Math.min(h < 330 ? 86 : 96, h * 0.165 - 1) : Math.min(h < 330 ? 86 : 96, (h - 30) / 2 - 1))
/** Tall enough for a dancer with a hat and raised arms. */
const FIG = { w: 184, h: 282 }
export interface ShowRoom {
  w: number; h: number; up: boolean; small: number; nav: number; kis: number
  /** The five lanterns hang here. When Kislap speaks, the words take their place. */
  band: Box
  /** Where each friend dances, and where they stand in the sand. The small friends stand there while the big one dances. */
  stage: Record<Star, Box>; sand: Record<Star, Box>
  /** One or two floors: the line on which they stand, from left to right. */
  floors: { x: number; y: number; w: number }[]
  deck: number; booth: Box; pile: Box
  /** Pixels for one unit of the drawing, on the stage and in the sand. */
  k: number; low: number
  /** Where the sand begins. */
  beach: number
}
const by = (f: (i: number) => Box) => Object.fromEntries(STARS.map((s, i) => [s, f(i)])) as Record<Star, Box>
export function showRoom(w: number, h: number, fit = 1): ShowRoom {
  const up = h > w * 0.9 || (w < 480 && h > w * 0.7), s = least(w, h) * fit, small = Math.ceil(s), nav = Math.min((s >= 86 * fit ? 72 : 52) * fit, 72), kis = small
  const top = up ? kis + 10 : 0, left = up ? 0 : Math.max(nav, kis) + 10
  const bh = up ? cl(h * 0.06, 32, 86) : cl(h * 0.125, 28, 86), band: Box = { x: left + 4, y: top + 2, w: w - left - 8, h: bh - 4 }
  const area: Box = { x: left, y: top + bh, w: w - left, h: h - top - bh }, deck = cl(h * 0.045, 9, 34)
  const size = (cw: number, row: number) => Math.min(cw / FIG.w, (row - deck) / FIG.h)
  // One floor with five places, and the dressing room at its side.
  const wide = () => {
    const side = Math.max(small + 7, Math.min(area.w * 0.17, 200)), cw = (area.w - side) / 5, sand = Math.min(Math.max(small + 2, area.h * 0.42), area.h - small - 2), row = area.h - sand, k = size(cw, row)
    return { k, ok: cw >= small + 2 && row >= small + 2 && sand >= small + 2, make: (): ShowRoom => ({
      w, h, up, small, nav, kis, band, deck, k, low: Math.min(cw / FIG.w, (sand - 8) / FIG.h), beach: area.y + row + deck * 0.4,
      stage: by((i) => ({ x: area.x + i * cw + 1, y: area.y, w: cw - 2, h: row - 1 })), sand: by((i) => ({ x: area.x + i * cw + 1, y: area.y + row + 1, w: cw - 2, h: sand - 2 })),
      floors: [{ x: area.x + 4, y: area.y + row - deck, w: cw * 5 - 8 }],
      booth: { x: area.x + cw * 5 + 3, y: area.y + 1, w: side - 7, h: row - 2 }, pile: { x: area.x + cw * 5 + 3, y: area.y + row + 1, w: side - 7, h: sand - 2 },
    }) }
  }
  // Two floors, three places in front and two behind. Her bamboo leans beside the upper floor.
  const high = () => {
    const cw = area.w / 3, tier = Math.max(small + 2, area.h * 0.272), sand = (area.h - tier * 2) / 2, k = size(cw, tier), y = (r: number) => area.y + (r < 2 ? r * tier : 2 * tier + (r - 2) * sand)
    const spot = (i: number, r: number): Box => ({ x: area.x + (i % 3) * cw + 1, y: y(r) + 1, w: cw - 2, h: (r < 2 ? tier : sand) - 2 })
    return { k, ok: cw >= small + 2 && sand >= small + 2, make: (): ShowRoom => ({
      w, h, up, small, nav, kis, band, deck, k, low: Math.min(cw / FIG.w, (sand - 8) / FIG.h), beach: area.y + 2 * tier + deck * 0.4,
      stage: by((i) => (i < 3 ? spot(i, 1) : spot(i - 3, 0))), sand: by((i) => (i < 3 ? spot(i, 2) : spot(i - 3, 3))),
      floors: [{ x: area.x + 4, y: area.y + tier - deck, w: cw * 2 - 8 }, { x: area.x + 4, y: area.y + 2 * tier - deck, w: area.w - 8 }],
      pile: spot(2, 0), booth: spot(2, 3),
    }) }
  }
  const a = wide(), b = high()
  return (!b.ok || (a.ok && a.k >= b.k) ? a : b).make()
}

/** While Kislap speaks, the words and the lanterns share their place. Where it is too narrow for both, only the words are there. */
export function share(b: Box): { words: Box; lanterns: Box | null } {
  const w = Math.min(b.w * 0.34, b.h * 7), ok = b.w >= 560 && w >= 120
  return ok ? { words: { ...b, w: b.w - w - 10 }, lanterns: { ...b, x: b.x + b.w - w, w } } : { words: b, lanterns: null }
}
/** The dressing room: a friend before the mirror, nine things to wear, and the ways out. */
export interface WearRoom { w: number; h: number; up: boolean; small: number; nav: number; kis: number; band: Box; mirror: Box; cells: Box[]; k: number }
/** Nine things to wear, then the next friend, the colour, and back to the stage. */
export const CELLS = 12
export function wearRoom(w: number, h: number, fit = 1): WearRoom {
  const up = h > w * 0.9 || (w < 480 && h > w * 0.7), s = least(w, h) * fit, small = Math.ceil(s), nav = Math.min((s >= 86 * fit ? 72 : 52) * fit, 72), kis = small, gap = 6
  const all: WearRoom[] = []
  // On a small, nearly square screen the things to wear get a little smaller until everything has a place.
  for (const less of [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3]) for (const cols of all.length ? [] : [3, 4, 5, 6]) {
    const min = small * less
    const n = cols === 5 ? 10 : CELLS, rows = Math.ceil(n / cols)
    if (up) {
      const cw = Math.min((w - 10 - (cols - 1) * gap) / cols, 190), most = (h * 0.56 - (rows - 1) * gap) / rows, ch = cl(Math.min(most, cw), min, 160); if (cw < min) continue
      const gw = cols * cw + (cols - 1) * gap, gh = rows * ch + (rows - 1) * gap, y0 = h - gh - 6, x0 = (w - gw) / 2, bh = cl(h * 0.06, 32, 76), side = Math.max(nav, kis) + 12
      const mirror: Box = { x: side, y: 6, w: w - 2 * side, h: y0 - bh - 12 }; if (mirror.h < 100 * less || mirror.w < 60) continue
      all.push({ w, h, up, small, nav, kis, band: { x: 6, y: y0 - bh - 2, w: w - 12, h: bh - 4 }, mirror, k: Math.min(mirror.w / BOX.w, mirror.h / FIG.h), cells: Array.from({ length: n }, (_, i) => ({ x: x0 + (i % cols) * (cw + gap), y: y0 + Math.floor(i / cols) * (ch + gap), w: cw, h: ch })) })
    } else {
      const left = Math.max(nav, kis) + 12, ch = Math.min((h - 10 - (rows - 1) * gap) / rows, 190); if (ch < min) continue
      const cw = cl(Math.min(((w - left) * 0.62 - (cols - 1) * gap) / cols, ch * 1.1), min, 190), gw = cols * cw + (cols - 1) * gap, gh = rows * ch + (rows - 1) * gap, x0 = w - gw - 6, bh = cl(h * 0.13, 29, 80)
      const mirror: Box = { x: left, y: bh + 2, w: x0 - left - 10, h: h - bh - 8 }; if (mirror.w < 70 || x0 < left) continue
      all.push({ w, h, up, small, nav, kis, band: { x: left, y: 3, w: mirror.w, h: bh - 4 }, mirror, k: Math.min(mirror.w / BOX.w, mirror.h / FIG.h), cells: Array.from({ length: n }, (_, i) => ({ x: x0 + (i % cols) * (cw + gap), y: (h - gh) / 2 + Math.floor(i / cols) * (ch + gap), w: cw, h: ch })) })
    }
  }
  // Everything on the screen is worth more than a slightly bigger mirror.
  const full = all.filter((r) => r.cells.length === CELLS && r.k >= 0.5), list = full.length ? full : all
  return list.reduce((a, b) => (b.k > a.k * 1.02 ? b : a))
}
