// The island bakery. Every part sits on a round paper lantern, and an arrow says: this makes that.
// Lit: it works. Dark, with an empty nest, bowl or plate: it stopped. A dotted place: somebody took it away.
import type { Costume } from '../app/save'
import type { Focus } from './camera'
import { carabao, hen, item, kid, kislap, oven, parolSmall } from './friends'
import { at, CARD, halo, INK as k, many, P } from './paint'
import { link, way, type Line, type Pt } from './scenes'

const line = (d: string, w = 6, c = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export type PartId = 'hen' | 'eggs' | 'water' | 'dough' | 'baker' | 'cookies' | 'oven' | 'lamp' | 'wood'
export const PARTS: PartId[] = ['hen', 'eggs', 'water', 'dough', 'baker', 'cookies', 'oven', 'lamp', 'wood']
/** Who carries what, as the arrows show it. The same as the `web` of the level: a test compares them. */
export const ARROWS: readonly (readonly [PartId, PartId])[] = [['hen', 'eggs'], ['eggs', 'dough'], ['water', 'dough'], ['baker', 'dough'], ['dough', 'cookies'], ['oven', 'cookies'], ['wood', 'oven']]

// ---------- the drawings, each about 160 wide around 0, 0 ----------
const HAT = P('M-52 -84C-96 -92 -88 -152 -46 -146C-38 -178 38 -178 46 -146C88 -152 96 -92 52 -84Z', '#ffffff', 9) + P('M-54 -92H54V-68H-54Z', 'capiz', 8)
const baker = () => at(0, -4, carabao() + `<path d="M-84 104C-40 124 40 124 84 104L96 190H-96Z" fill="#fffdf2" stroke="${k}" stroke-width="9" stroke-linejoin="round"/>${HAT}${P('M-130 148H130V182H-130Z', 'straw', 9)}${line('M-164 165H-132M132 165H164', 20)}${line('M-164 165H-132M132 165H164', 9, '#ff9f1f')}`, 0.42)
const pitcher = () => line('M44 -30C84 -34 84 34 38 32', 15) + line('M44 -30C84 -34 84 34 38 32', 6, '#d8fffb') + `<path d="M-60 -56L-44 -40L-38 58H38L46 -56Z" fill="#eafcff" stroke="${k}" stroke-width="5" stroke-linejoin="round"/><path d="M-42 -16L-36 54H36L43 -16Q22 -26 0 -16T-42 -16Z" fill="url(#aq)"/><path d="M-60 -56L-44 -40L-38 58H38L46 -56Z" fill="none" stroke="${k}" stroke-width="5" stroke-linejoin="round"/>` + at(-1, 20, `<path d="M0 -20C13 -3 17 5 17 12A17 17 0 1 1 -17 12C-17 5 -13 -3 0 -20Z" fill="#fff" opacity=".85"/>`, 0.9)
const nest = (full: boolean) => `<ellipse cy="14" rx="70" ry="18" fill="#6b4420" stroke="${k}" stroke-width="5"/>${full ? `<g class="full">${at(-32, -2, item.eggs!(), 1.05)}${at(32, -2, item.eggs!(), 1.05)}${at(0, -10, item.eggs!(), 1.2)}</g>` : ''}${P('M-74 12C-68 74 68 74 74 12C44 36 -44 36 -74 12Z', 'straw')}${line('M-52 38l20 8M-16 46l22 4M24 48l24 -12M-34 54l14 4M10 58l20 -4', 4)}`
const bowl = (full: boolean) => `<ellipse cy="-4" rx="72" ry="17" fill="#123b45" stroke="${k}" stroke-width="5"/>${full ? `<g class="full">${P('M-60 0C-70 -44 -34 -60 -8 -50C18 -70 70 -46 60 0C30 14 -30 14 -60 0Z', 'egg')}${line('M-28 -26q12 10 26 2M14 -34q12 12 24 4', 5, '#c98a5a')}</g>` : ''}${P('M-76 -4C-70 48 -38 62 0 62S70 48 76 -4C40 16 -40 16 -76 -4Z', 'jade')}`
const plate = (full: boolean) => `<ellipse cy="34" rx="84" ry="26" fill="url(#g-capiz)" stroke="${k}" stroke-width="5"/><ellipse cy="32" rx="54" ry="14" fill="#fff" stroke="${k}" stroke-width="3" opacity=".8"/>${full ? `<g class="full">${at(-34, 14, item.cookies!(), 1.25)}${at(34, 14, item.cookies!(), 1.25)}${at(0, -22, item.cookies!(), 1.35)}</g>` : ''}`
/** Long pieces of wood with bark, lying on each other. Only the cut end is round, so they are never taken for cookies. */
const log = (x: number, y: number) => at(x, y, P('M-48 -21H40V21H-48A13 21 0 0 1 -48 -21Z', '#8a5230') + line('M-44 -7H-14M-2 -7H22M-34 7H-22M-10 7H18', 4, '#5d3417') + `<ellipse cx="40" rx="14" ry="21" fill="#f0cf96" stroke="${k}" stroke-width="5"/><ellipse cx="40" rx="6" ry="10" fill="none" stroke="#b9793f" stroke-width="3"/>`)
const wood = () => log(-14, 42) + log(18, 0) + log(-14, -42)
/** One part. The three that are made can also be empty. */
export const partArt = (id: string, full = true): string => ({ hen: () => at(4, 14, hen(), 0.94), eggs: () => at(0, -12, nest(full)), water: pitcher, dough: () => bowl(full), baker, cookies: () => at(0, -8, plate(full)), oven: () => at(0, 12, full ? oven(false) : oven(false).replace(/<g class="fire">.*?<\/g>/, ''), 0.73), lamp: () => at(0, 0, parolSmall('red'), 1.5), wood }[id as PartId] ?? (() => ''))()

export const DISC = 94
const round = (r: number) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`
const dots = `<circle r="${DISC - 6}" fill="#0b2f33" fill-opacity=".78" stroke="#fff6c2" stroke-width="7" stroke-dasharray="16 13" stroke-linecap="round"/>`
const paper = (lit: boolean) => `<path d="${round(DISC)}" fill="${lit ? 'url(#g-mango)' : '#3a5d66'}" stroke="${k}" stroke-width="6"/><path d="${round(DISC - 11)}" fill="${lit ? '#d5f1ea' : '#1b4650'}" stroke="${k}" stroke-width="3"/>`
/** The dark cross of "no rain": this is not there. */
export const no = `<path d="M34 34L76 76M76 34L34 76" stroke="#fffdf2" stroke-width="30" stroke-linecap="round"/><path d="M34 34L76 76M76 34L34 76" stroke="${CARD.ink}" stroke-width="15" stroke-linecap="round"/>`
/** A covered lantern: who is it? */
const lid = `<path d="${round(DISC)}" fill="url(#g-ube)" stroke="${k}" stroke-width="6"/><path d="${round(DISC - 11)}" fill="none" stroke="${k}" stroke-width="3" opacity=".5"/><text y="33" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="96" fill="#fff6c2" stroke="${k}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">?</text>`
const small = (s: string) => `<svg viewBox="-104 -104 208 208" aria-hidden="true">${s}</svg>`
/** On a card or beside the words: a part that works, one that has stopped, and one that is not there. */
export const partPic = (id: string) => small(paper(true) + partArt(id))
export const stoppedPic = (id: string) => small(paper(false) + partArt(id, false))
const ASK = `<text y="36" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="104" fill="#fff6c2">?</text>`
/** "What will stop too?": a lantern whose light is out, and nobody knows yet which one. */
export const stopsPic = small(paper(false) + ASK)
const missing = (id: string) => dots + `<g opacity=".55">${partArt(id)}</g>` + no
export const gonePic = (id: string) => small(missing(id))
/** One of her ideas: this one is gone, and so the plate is empty. */
export const ideaOf = (id: string) => `<svg viewBox="-104 -104 508 208" aria-hidden="true">${missing(id)}<path d="M112 -13H146V-36L188 0L146 36V13H112Z" fill="#ffd23f" stroke="${CARD.ink}" stroke-width="8" stroke-linejoin="round"/>${at(300, 0, paper(false) + partArt('cookies', false))}</svg>`
/** "The hen is away, so no eggs": two pictures and the arrow of the scene between them. */
export const thenPic = `<svg class="chain" viewBox="0 0 86 100" aria-hidden="true"><path d="M12 41H44V24L74 50L44 76V59H12Z" fill="#ffd23f" stroke="#0f2f38" stroke-width="6" stroke-linejoin="round"/></svg>`

// ---------- where everybody stands ----------
export interface BakeryPlace { name: 'square' | 'row'; view: Focus; wide: Focus; at: Record<PartId | 'kid', Pt> }
const PITCH = 292, col = (i: number) => 600 + i * PITCH, row = (i: number) => 260 + i * PITCH
const spot = (c: number, r: number): Pt => [col(c), row(r)]
const frame = (w: number, h: number): Focus => ({ x: col(0) - DISC - 10, y: row(0) - DISC - 10, w: (w - 1) * PITCH + 2 * DISC + 20, h: (h - 1) * PITCH + 2 * DISC + 20 })
/** `wide`: with the wood beside the oven, when she looks for her own ways. */
export const BAKERY_PLACES: readonly BakeryPlace[] = [
  { name: 'square', view: frame(3, 3), wide: frame(4, 3), at: { hen: spot(0, 0), eggs: spot(1, 0), lamp: spot(2, 0), water: spot(0, 1), dough: spot(1, 1), baker: spot(2, 1), kid: spot(0, 2), cookies: spot(1, 2), oven: spot(2, 2), wood: spot(3, 2) } },
  { name: 'row', view: frame(5, 2), wide: frame(5, 2), at: { hen: spot(0, 0), eggs: spot(1, 0), dough: spot(2, 0), cookies: spot(3, 0), kid: spot(4, 0), lamp: spot(0, 1), water: spot(1, 1), baker: spot(2, 1), oven: spot(3, 1), wood: spot(4, 1) } },
]
export const SIZE = 0.78
/** Straight from one lantern to the next, with air at both ends. */
export function arrowLine(p: BakeryPlace, from: PartId, to: PartId): Line {
  const [x, y] = p.at[from], [u, v] = p.at[to], n = Math.hypot(u - x, v - y), g = DISC + 15
  return [[x + ((u - x) / n) * g, y + ((v - y) / n) * g], [u - ((u - x) / n) * g, v - ((v - y) / n) * g]]
}
export const arrowWay = (p: BakeryPlace, from: PartId, to: PartId) => way(arrowLine(p, from, to), SIZE)
export const partSpots = (p: BakeryPlace): Record<string, string> => ({ ...Object.fromEntries(PARTS.map((id) => [id, `translate(${p.at[id][0]} ${p.at[id][1]})`])), kid: `translate(${p.at.kid[0]} ${p.at.kid[1] + 44}) scale(.84)` })

/** The bakery itself: a stall of bamboo and paper on the beach. It lies far behind, so nothing of it is important. */
export function bakeryLand({ view: v }: { view: Focus }) {
  const l = v.x - 46, r = v.x + v.w + 46, t = v.y - 34, b = v.y + v.h + 26, n = Math.max(6, Math.round((r - l + 80) / 110)), w = (r - l + 80) / n
  return `<path d="M-3200 ${b - 40}Q-900 ${b - 74} ${l - 200} ${b - 46}T4900 ${b - 52}V2610H-3200Z" fill="#e8bd72" stroke="${k}" stroke-width="5"/><path d="M-3200 ${b + 60}Q800 ${b + 20} 4900 ${b + 60}V2610H-3200Z" fill="#d3a052" opacity=".55"/>
 <rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" rx="30" fill="#5b3622" stroke="${k}" stroke-width="22"/><rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" rx="30" fill="none" stroke="#d8a953" stroke-width="12"/>
 ${many(n, (i) => { const x = l - 40 + i * w; return `<path d="M${x} ${t - 74}H${x + w}V${t + 2}A${w / 2} 34 0 0 1 ${x} ${t + 2}Z" fill="${i % 2 ? '#fff1d6' : '#e2314f'}" stroke="${k}" stroke-width="5"/>` })}<path d="M${l - 48} ${t - 74}H${r + 48}" stroke="${k}" stroke-width="16" stroke-linecap="round"/><path d="M${l - 48} ${t - 74}H${r + 48}" stroke="#d8a953" stroke-width="7" stroke-linecap="round"/>`
}
const first = BAKERY_PLACES[0]!, where = partSpots(first)
export const bakeryScene = (costume: Costume, photo?: string) => `${ARROWS.map(([a, b]) => link(`${a}-${b}`, arrowWay(first, a, b), CARD.next, SIZE)).join('')}
 <g data-g="kid" transform="${where.kid}">${halo(0, -60, 130, 'mango', 0.5)}<g class="kid" data-p="kid">${kid(costume, photo)}</g></g>
 ${PARTS.map((id) => `<g data-g="${id}" transform="${where[id]}"><g class="part" data-p="${id}"><g class="empty-place">${dots}</g><g class="works">${halo(0, 0, 150, 'mango', 1, 'lamp-part')}${paper(true)}<g class="dark">${paper(false)}</g></g><g class="who">${partArt(id)}</g><g class="lid">${lid}</g></g></g>`).join('')}
 <g data-g="point"><circle class="point" data-p="point" r="${DISC + 6}" fill="none" stroke="#fff6c2" stroke-width="13"/></g>
 <g class="kislap" data-p="kislap"><g class="bob">${kislap()}</g></g>`
/** Touch areas: as big as the space between the lanterns allows. */
export const bakeryHits = (p: BakeryPlace, wooded: boolean): [string, string, number, number, number, number][] => [...PARTS.filter((id) => wooded || id !== 'wood'), 'kid' as const].map((id) => { const [x, y] = p.at[id]; return [id, `The ${id}`, x - PITCH / 2 + 3, y - PITCH / 2 + 3, PITCH - 6, PITCH - 6] })
