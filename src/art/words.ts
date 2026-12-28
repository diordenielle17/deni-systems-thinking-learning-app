// PICTURE WORDS. Each one shows the real thing from the scene, never a symbol she has to learn first.
// Green arrow = goes in. Orange arrow = goes out. Always.
import type { Costume } from '../app/save'
import type { Way } from '../levels/types'
import { bust, carabao, duck, flower, frog, crab, hen, item, oven, shed } from './friends'
import { at, CARD as c, many, P, star } from './paint'

const IN = c.in, OUT = c.out
export const svg = (inner: string, box = '0 0 100 100') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`
const line = (d: string, w = 6, col = c.ink) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const drop = (x: number, y: number, k: number) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -14C9 -2 12 4 12 9A12 12 0 1 1 -12 9C-12 4 -9 -2 0 -14Z" fill="${c.water}" stroke="${c.ink}" stroke-width="${3 / k}"/>`
/** A fat arrow with a dark edge. It points right; turn it with `deg`. */
const arrow = (x: number, y: number, deg: number, col: string, k = 1) => `<path transform="translate(${x} ${y}) rotate(${deg}) scale(${k})" d="M-26 -9H2V-23L28 0L2 23V9H-26Z" fill="${col}" stroke="${c.ink}" stroke-width="${5 / k}" stroke-linejoin="round"/>`
const cross = (x: number, y: number, r = 15) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 13, c.paper) + line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 7)
const cloud = (x: number, y: number, k: number, wet: boolean) => at(x, y, `<path d="M-32 16C-54 14 -52 -16 -30 -17C-28 -42 6 -46 13 -25C38 -32 50 16 24 16Z" fill="${wet ? '#fff' : '#9fb0b5'}" stroke="${c.ink}" stroke-width="${5 / k}" stroke-linejoin="round"/>` + (wet ? drop(-22, 36, 0.72) + drop(2, 42, 0.72) + drop(24, 36, 0.72) : ''), k)
/** Over the drum, one cloud gives one stream, just like one open faucet. The goat's hill keeps its raindrops. */
const poured = (x: number, y: number, k: number, wet: boolean, run: number, t = 1) => at(x, y, wet ? `<g data-in="1">${line(`M0 8V${run}`, 15 * t)}${line(`M0 8V${run}`, 8 * t, c.water)}<path d="M0 ${16 * k + 5}V${run}" stroke="#eaffff" stroke-width="${3.4 * t}" stroke-dasharray="7 6"/></g>` : '') + cloud(x, y, k, false).replace(/#9fb0b5/, wet ? '#fff' : '#9fb0b5')
/** What the clouds fill: a tub with water. The stream goes in behind its edge. Without the tub, a cloud on one stream looks like a tree. */
const tub = (x: number, w: number, streams: string) => `<ellipse cx="${x + w / 2}" cy="75" rx="${w / 2 - 2}" ry="8" fill="${c.water}" stroke="${c.ink}" stroke-width="4"/>${streams}<path d="M${x} 75Q${x + w / 2} 91 ${x + w} 75L${x + w - 8} 96H${x + 8}Z" fill="${c.pop}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/>`
/** A faucet that points left (s = -1) or right (s = 1). Open: the star is turned and water runs. */
const faucet = (x: number, y: number, s: 1 | -1, open: boolean, k = 1, run = 34) => at(x, y, `<g transform="scale(${s} 1)">` + (open ? line(`M27 14V${run}`, 15) + line(`M27 14V${run}`, 8, c.water) : '') + `<path d="M-6 -9H20Q35 -9 35 6V16H19V7H-6Z" fill="${c.pop}" stroke="${c.ink}" stroke-width="${4.500 / k}" stroke-linejoin="round"/>${line('M10 -10V-20', 6)}<path d="${star(10, -30, 16, 7, 5, open ? -54 : -90)}" fill="${open ? '#ef3358' : '#b9868f'}" stroke="${c.ink}" stroke-width="${3.500 / k}" stroke-linejoin="round"/></g>`, k)

/** The water drum with its window. `v` is how high the water is, from 0 to 1. The duck floats on it. */
const drum = (v: number, start?: number, withDuck = true) => {
  const top = 17, h = 76, y = (q: number) => top + h * (1 - q)
  return `<path d="M12 6Q50 0 88 6Q104 55 90 104Q50 112 10 104Q-4 55 12 6Z" fill="#f4dcae" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="17" y="15" width="66" height="80" rx="7" fill="#123b45"/>`
    + (v > 0.02 ? `<path d="M17 ${y(v)}H83V88Q83 95 76 95H24Q17 95 17 88Z" fill="${c.water}"/>${line(`M18 ${y(v)}H82`, 4, '#e9ffff')}` : '')
    + `<rect x="17" y="15" width="66" height="80" rx="7" fill="none" stroke="${c.ink}" stroke-width="5"/>`
    + (start === undefined ? '' : `<path d="M20 ${y(start)}H80" stroke="#ffd95e" stroke-width="5" stroke-dasharray="7 8"/>`)
    + (withDuck ? at(50, y(v) + (v > 0.02 ? 1 : -6), duck(), 0.52) : '')
}
/** What the amount does: a big arrow up, a big arrow down, or two equal bars for the same. */
const sign = (w: Way, x: number, y: number) => w === 'same' ? `<path d="M${x - 19} ${y - 11}h38M${x - 19} ${y + 11}h38" stroke="${c.ink}" stroke-width="17" stroke-linecap="round"/><path d="M${x - 19} ${y - 11}h38M${x - 19} ${y + 11}h38" stroke="#ffd95e" stroke-width="8" stroke-linecap="round"/>` : arrow(x, y, w === 'up' ? -90 : 90, '#ffd95e', 1.2)
const LEVEL: Record<Way, number> = { up: 0.9, same: 0.5, down: 0.14 }

const COUNT: Record<Way, number> = { up: 9, same: 5, down: 2 }
/** Each place has its own box: a jar, a jeepney, a basket, a nest, a toy box. */
const BOXES: Record<string, string> = {
  cookies: P('M10 26H110V96Q110 110 96 110H24Q10 110 10 96Z', '#d5f1f6', 5) + P('M6 8H114V26H6Z', '#e2314f', 5),
  jeepney: P('M4 22H100L116 58V98H4Z', '#f0605f', 5) + P('M2 8H104V22H2Z', 'mango', 5) + `<circle cx="28" cy="100" r="13" fill="#7a4fc0" stroke="${c.ink}" stroke-width="5"/><circle cx="92" cy="100" r="13" fill="#7a4fc0" stroke="${c.ink}" stroke-width="5"/>`,
  shells: line('M14 26C20 -6 100 -6 106 26', 9) + line('M14 26C20 -6 100 -6 106 26', 4, '#ffc23d') + P('M6 24H114L104 110H16Z', '#58c39d', 5),
  eggs: line('M14 26C20 -6 100 -6 106 26', 9) + line('M14 26C20 -6 100 -6 106 26', 4, '#e0ab55') + P('M4 24H116Q112 84 98 110H22Q8 84 4 24Z', '#e8bf72', 5),
  toys: P('M8 24H112V110H8Z', '#a57bdf', 5) + P('M2 8H118V26H2Z', 'mango', 5),
}
const inside = (story: string, n: number) => `<rect x="15" y="32" width="90" height="${story === 'jeepney' ? 54 : 70}" rx="8" fill="#123b45" stroke="${c.ink}" stroke-width="4"/>` + many(n, (i) => at(27 + (i % 4) * 22, (story === 'jeepney' ? 75 : 90) - Math.floor(i / 4) * (story === 'jeepney' ? 17 : 22), item[story]!(), story === 'jeepney' ? 0.36 : 0.4))

/** "Up", "the same" or "down", shown with the thing itself: the drum, or the jar with cookies. */
export const amount = (w: Way, story = 'drum') => (story === 'drum' ? svg(at(8, 6, drum(LEVEL[w], 0.5)), '0 0 116 122') : svg(at(4, 4, BOXES[story]! + inside(story, COUNT[w])), '0 0 128 122')) + svg(sign(w, 36, 61), '0 0 72 122')

/** What goes in and what goes out, as one little scene: clouds over the drum, a faucet on each side. */
export const flows = (rain: number, left: number, right: number) => svg((rain > 1 ? poured(61, 0, 0.52, true, 58, 1.05) + poured(109, 0, 0.52, true, 58, 1.05) : poured(85, 0, 0.6, rain > 0, 58, 1.05))
  + at(48, 40, drum(0.5, undefined, false), 0.74) + faucet(48, 81, -1, left > 0, 1.05, 40) + faucet(122, 81, 1, right > 0, 1.05, 40), '0 -27 170 159')

/** One of her ways at the drum, for a very small place: only the clouds, and only the faucets that are open. Left and right stay easy to tell apart. */
export const flowSign = (rain: number, left: number, right: number) => {
  const both = left > 0 && right > 0, box = '0 0 124 132', rains = (x: number, run: number) => poured(x, 30, 0.64, true, run, 1.3)
  if (!left && !right) return svg(cloud(62, 34, 0.8, false) + cross(62, 32, 13) + faucet(58, 104, 1, false, 1.1), box)
  // One cloud gives one stream into the water below it. It falls on the free side, so it never touches the star of the faucet.
  const pool = (x: number) => `<ellipse cx="${x}" cy="112" rx="24" ry="10" fill="${c.water}" stroke="${c.ink}" stroke-width="4.5"/>`
  return svg((rain > 1 ? rains(31, 26) + rains(93, 26) : pool(left ? 94 : 30) + rains(left ? 94 : 30, 82)) + (left ? faucet(both ? 49 : 48, 100, -1, true, both ? 0.98 : 1.16, 26) : '') + (right ? faucet(both ? 75 : 76, 100, 1, true, both ? 0.98 : 1.16, 26) : ''), box)
}
/** So many ways are found: one green check for each. */
export const foundPic = (n: number) => { const spots = { 3: [[50, 24], [24, 68], [76, 68]], 4: [[25, 25], [75, 25], [25, 75], [75, 75]] }[n] ?? [[21, 21], [79, 21], [50, 50], [21, 79], [79, 79]], r = n > 4 ? 17 : 22; return svg(spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1f9a6d" stroke="${c.ink}" stroke-width="4"/>${at(x!, y!, line('M-10 1L-3 9L11 -8', 7, '#fff'), r / 22)}`).join('')) }

export const shape = {
  /** Rain that goes in: one stream for each cloud, into the water. */
  in: (n = 1) => (n > 1 ? tub(10, 126, poured(40, 32, 0.68, true, 48) + poured(106, 32, 0.68, true, 48)) : tub(12, 76, poured(50, 34, 0.8, n > 0, 48, 1.2)) + (n ? '' : cross(50, 60, 9))),
  /** Rain on the hill: drops, because nothing is counted there. */
  rain: (n = 1) => (n > 1 ? cloud(42, 38, 0.86, true) + cloud(104, 48, 0.86, true) : cloud(52, 41, 1, n > 0) + (n ? '' : cross(50, 78, 12))),
  /** Water that goes out: as many open faucets as there are. */
  out: (n = 1) => (n > 1 ? faucet(16, 52, 1, true, 1, 40) + faucet(82, 52, 1, true, 1, 40) : faucet(26, 58, 1, n > 0, 1.2, 28) + (n ? '' : cross(60, 86, 11))),
  empty: () => at(4, 2, drum(0, undefined), 0.88),
  spill: () => line('M23 19Q50 9 77 19', 9) + line('M24 18Q50 9 76 18', 4, c.water) + at(14, 16, drum(1), 0.72) + `<g data-splash="1">${[24, 54, 84].map((y) => drop(9, y, 0.5) + drop(91, y, 0.5)).join('')}</g>`,
  guess: () => `<path d="M22 60C2 58 4 32 22 32C26 8 60 6 66 24C90 18 98 48 80 58C70 70 34 70 22 60Z" fill="${c.paper}" stroke="${c.ink}" stroke-width="6"/><circle cx="26" cy="80" r="7" fill="${c.paper}" stroke="${c.ink}" stroke-width="5"/><circle cx="12" cy="93" r="4" fill="${c.ink}"/><path d="M40 33Q42 22 52 23Q63 26 58 36Q50 40 50 47" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="58" r="4.5" fill="${c.ink}"/>`,
  talk: () => `<path d="M10 20Q10 10 20 10H80Q90 10 90 20V56Q90 66 80 66H46L26 88V66H20Q10 66 10 56Z" fill="${c.paper}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M32 38L45 50L68 26" fill="none" stroke="#1f9a6d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  cloud: () => cloud(52, 41, 1, true),
  cup: () => `<path d="M62 56H76Q90 56 90 68Q90 82 72 82" fill="none" stroke="${c.ink}" stroke-width="7"/><path d="M12 46L18 90Q19 95 24 95H60Q65 95 66 90L72 46Z" fill="${c.paper}"/><path d="M15 66L18 90Q19 95 24 95H60Q65 95 66 90L69 66Z" fill="${c.water}"/><path d="M12 46L18 90Q19 95 24 95H60Q65 95 66 90L72 46Z" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M52 18L92 6" stroke="${c.ink}" stroke-width="8" stroke-linecap="round"/><ellipse cx="40" cy="21" rx="17" ry="9" transform="rotate(-16 40 21)" fill="${c.pop}" stroke="${c.ink}" stroke-width="5"/>` + drop(36, 40, 0.5),
  faucet: () => faucet(26, 58, 1, true, 1.2, 28),
}
const bowl = `<path d="M22 46V84Q22 94 32 94H68Q78 94 78 84V46" fill="${c.paper}" stroke="${c.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
/** "Goes in" and "goes out" for anything at all, without a number. */
export const goesIn = (n = 1) => bowl + (n > 1 ? arrow(29, 36, 90, IN, 0.95) + arrow(71, 36, 90, IN, 0.95) : n ? arrow(50, 36, 90, IN, 1.15) : '')
export const goesOut = (n = 1) => bowl + (n > 1 ? arrow(30, 38, -135, OUT, 0.9) + arrow(70, 38, -45, OUT, 0.9) : n ? arrow(60, 38, -45, OUT, 0.98) : '')
/** How much goes in and how much goes out: one arrow for each cloud and each open faucet, as in the scene. */
export const moves = (f: { in: number; out: number }) => svg(goesIn(f.in) + at(90, 0, goesOut(f.out)), '4 0 188 100').replace('<svg', '<svg class="inout"')
export type Shape = keyof typeof shape
export const pic = (s: Shape, n?: number) => (s === 'in' || s === 'out' || s === 'rain' ? svg(shape[s](n), (n ?? 1) > 1 ? '0 0 146 100' : '0 0 100 100') : svg(shape[s]()))
const mid = svg(arrow(36, 50, 0, '#ffd95e', 1.05), '0 0 72 100')

/** "What makes it go this way?" */
export const whyPic = (w: Way) => pic('guess') + mid + amount(w)
/** One of her ways, from its key "rain-left-right": the clouds, the open faucets, and the water that stays the same. */
export const wayPic = (key: string) => { const [rain = 0, left = 0, right = 0] = key.split('-').map(Number); return flows(rain, left, right) + mid + amount('same') }
/** What she knows now, as three small picture sentences. */
export const knowPic: Record<Way, string> = { up: moves({ in: 2, out: 1 }) + mid + amount('up'), same: moves({ in: 1, out: 1 }) + mid + amount('same'), down: moves({ in: 1, out: 2 }) + mid + amount('down') }
/** The bath that never stops. */
export const bathPic = () => svg(faucet(20, 60, 1, true, 1.2, 26) + at(112, 52, `<g class="always">${carabao()}</g>`, 0.24), '0 0 156 100')

/** Who brings the things: the oven bakes, the hen lays, the crab finds. */
const FROM: Record<string, () => string> = { cookies: () => at(50, 54, oven(false), 0.42), jeepney: () => at(50, 52, shed(), 0.4), shells: () => at(50, 56, crab(), 0.5), eggs: () => at(50, 52, hen(), 0.54), toys: () => at(50, 56, frog(), 0.62) }
/** "The oven gives three" or "you take one": who, an arrow, and the things to count. */
export const countPic = (story: string, n: number, way: 'in' | 'out', costume: Costume = 'raincoat', photo?: string, box = '0 0 376 100') => {
  const things = many(n, (i) => at(206 + i * 62, 50, item[story]!(), 1.12))
  return way === 'in' ? svg(FROM[story]!() + arrow(134, 50, 0, IN, 0.95) + things, box) : svg(at(50, 110, bust(costume, photo), 0.6) + arrow(134, 50, 180, OUT, 0.95) + things, box)
}
/** Both rows start at the same place, so she can compare them. */
export const pairCard = (story: string, f: { in: number; out: number }, costume: Costume = 'raincoat', photo?: string, narrow = false) => {
  if (!narrow) return countPic(story, f.in, 'in', costume, photo) + countPic(story, f.out, 'out', costume, photo)
  // A narrow card: the same picture words, but the things stand below each other, so everything stays big enough to see.
  const things = (n: number) => many(n, (i) => at(146, 50 + (i - (n - 1) / 2) * 33, item[story]!(), 0.56))
  return svg(at(-4, 0, FROM[story]!()) + arrow(108, 50, 0, IN, 0.62) + things(f.in), '-5 -5 178 110') + svg(at(46, 110, bust(costume, photo), 0.6) + arrow(108, 50, 180, OUT, 0.62) + things(f.out), '-5 -5 178 110')
}
const jar = (story: string, n: number) => at(210, 4, BOXES[story]! + inside(story, n), 0.82)
/** "The oven bakes, cookies go in" and "you eat some, cookies go out", as two small picture stories. */
export const storyPic = (story: string, way: 'in' | 'out', costume: Costume = 'raincoat', photo?: string) => way === 'in' ? svg(FROM[story]!() + arrow(152, 50, 0, IN, 1.1) + jar(story, 6), '0 0 316 100')
  : svg(at(-206, 0, jar(story, 4)) + arrow(160, 50, 0, OUT, 1.1) + at(250, 110, bust(costume, photo), 0.6), '0 0 306 100')
export const boxPic = (story: string) => svg(at(-206, 0, jar(story, 5)), '0 0 108 100')
/** "It works just like the water": the cloud is the oven, the faucet is you. */
export const likePic = (story: string, costume: Costume = 'raincoat', photo?: string): [string, string] => [pic('in') + svg(sign('same', 34, 50), '0 0 68 100') + svg(FROM[story]!()), pic('out') + svg(sign('same', 34, 50), '0 0 68 100') + svg(at(50, 110, bust(costume, photo), 0.6))]
/** Who needs the water. */
export const whoPic = (who: string) => who === 'cara' ? bathPic() : who === 'flor' ? svg(faucet(20, 60, 1, true, 1.2, 26) + at(108, 50, `<g class="always">${flower()}</g>`, 0.38), '0 0 156 100') : waterPic(who === 'drum' ? 0.6 : 0.08)
/** The drum with this much water. */
export const waterPic = (v: number) => svg(at(4, 3, drum(v), 0.88))

/** A paper sign that hangs in the scene, next to who brings the things or who takes them. */
export const cueSign = (story: string, n: number, way: 'in' | 'out') => P('M-150 -56H150V56H-150Z', 'mango') + P('M-137 -43H137V43H-137Z', '#fffdf2', 4) + arrow(104, 0, 0, way === 'in' ? IN : OUT, 1) + many(n, (i) => at(-106 + i * 66, 0, item[story]!(), 1.05))
