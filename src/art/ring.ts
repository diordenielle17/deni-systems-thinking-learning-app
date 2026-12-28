// The four moments of a circle as lanterns, and the same pictures on the cards. The lines between them show: this makes that.
import { pic } from './words'
import type { Costume } from '../app/save'
import type { Moment } from '../levels/types'
import type { Focus } from './camera'
import { at, CARD, halo, INK as k, many, P, star } from './paint'
import { boat, carabao, crab, duck, frog, item, kid, kislap } from './friends'
import { gate, hillPic, sun } from './hill'
import { link, way, type Line, type Pt } from './scenes'

const line = (d: string, w = 6, c = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const shine = (pts: number[][]) => pts.map(([x, y, r = 13]) => `<path d="${star(x!, y!, r, r * 0.36, 4)}" fill="#fff6c2" stroke="${k}" stroke-width="2.500"/>`).join('')
export const drop = (x: number, y: number, s = 1) => at(x, y, `<path d="M0 -14C9 -2 12 4 12 9A12 12 0 1 1 -12 9C-12 4 -9 -2 0 -14Z" fill="#5fe6ee" stroke="${k}" stroke-width="3.500"/>`, s)
export const floor = (c: string, y = 62) => `<path d="M-140 ${y}Q0 ${y - 12} 140 ${y}V100H-140Z" fill="${c}" stroke="${k}" stroke-width="4"/>`

export const glass = (full: boolean) => `<path d="M-26 -36L-20 36H20L26 -36Z" fill="#eafcff" stroke="${k}" stroke-width="5" stroke-linejoin="round"/>${full ? `<path d="M-23 -20L-18 33H18L23 -20Z" fill="url(#aq)"/>` : ''}<path d="M-26 -36L-20 36H20L26 -36Z" fill="none" stroke="${k}" stroke-width="5" stroke-linejoin="round"/>`
export const ball = () => P('M-32 0A32 32 0 1 1 32 0A32 32 0 1 1 -32 0Z', 'red') + P('M-32 0Q0 -18 32 0Q0 18 -32 0Z', 'capiz', 4) + P(star(0, 0, 12, 5), 'mango', 2)
const pillow = () => P('M-58 -20C-64 -36 -48 -38 -38 -30C-14 -36 14 -36 38 -30C48 -38 64 -36 58 -20C64 -4 64 6 58 20C64 36 48 38 38 30C14 36 -14 36 -38 30C-48 38 -64 36 -58 20C-64 6 -64 -4 -58 -20Z', 'ube') + P(star(0, 0, 17, 7), 'mango', 3)
const rope = (d: string) => line(d, 13) + line(d, 6, '#ffb43d')
export const bucket = () => `<path d="M-30 -24C-30 -62 30 -62 30 -24" fill="none" stroke="${k}" stroke-width="6"/>` + P('M-38 -26H38L28 40H-28Z', 'red') + P('M-42 -34H42V-20H-42Z', 'mango', 4) + P(star(0, 8, 14, 6), 'capiz', 3)
const puddle = () => P('M-64 6C-70 -18 -34 -16 -26 -24C-8 -34 14 -28 24 -20C50 -26 72 -8 62 8C58 26 26 24 6 24C-24 30 -58 24 -64 6Z', '#8a5230') + `<path d="M-40 0q14 -10 30 -4M8 8q18 -8 32 0" stroke="#c98a5a" stroke-width="5" fill="none" stroke-linecap="round"/>`
export const foam = (pts: number[][]) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#35b8c4" stroke-width="3"/>`).join('')
const tub = () => P('M-70 -10H70L56 40H-56Z', 'red') + P('M-76 -20H76V-4H-76Z', 'mango', 4) + many(3, (i) => P(star(-32 + i * 32, 18, 11, 5), 'mango', 2)) + foam([[-40, -26, 13], [-16, -32, 16], [12, -30, 13], [36, -26, 15]])
export const wave = () => P('M-64 40C-70 -10 -34 -48 10 -42C44 -38 52 -6 30 2C34 -14 16 -22 4 -12C-10 2 14 24 64 26V40Z', '#35b8c4') + line('M-46 30C-46 0 -26 -26 6 -26', 5, '#d8fffb') + foam([[34, -4, 8], [22, 10, 6], [44, 10, 5]])
const block = () => P('M-22 -22H22V22H-22Z', 'jade', 4) + P(star(0, 1, 12, 5), 'mango', 2)
const toys = () => at(-28, 10, item.toys!(), 1.1) + at(26, 16, block(), 0.95) + at(4, -30, boat('jade', 'mango'), 0.24)
const box = (open = true) => (open ? P('M-54 -30L-70 -54H48L54 -30Z', 'ube', 4) : '') + P('M-54 -30H54V40H-54Z', 'ube') + (open ? '' : P('M-62 -42H62V-22H-62Z', 'mango', 4)) + P(star(0, 8, 17, 7), 'mango', 3)
/** What may help the circle to go on. */
export const thing: Record<string, () => string> = { ball, cup: () => glass(true), pillow, rope: () => rope('M-44 -26C-60 50 60 50 44 -26') + P('M-52 -44H-36V-16H-52ZM36 -44H52V-16H36Z', 'red', 4), bucket, puddle, tub, wave, sun, toys, box: () => box() }
/** Small things are drawn bigger, so every card is easy to read: how much, and how far down. */
const FIT: Record<string, readonly [number, number]> = { ball: [2.1, 0], cup: [1.95, 0], pillow: [1.22, 0], rope: [1.42, 2], bucket: [1.45, 18], puddle: [1.16, 0], tub: [1.06, 4], wave: [1.24, 0], sun: [0.94, 0], toys: [1.2, 0], box: [1.14, 8] }
export const fitted = (id: string) => at(0, FIT[id]![1], thing[id]!(), FIT[id]![0])
export const thingPic = (id: string) => `<svg viewBox="-84 -84 168 168" aria-hidden="true">${fitted(id)}</svg>`

const cloudOf = (inner: string) => `<circle cx="16" cy="6" r="7" fill="#fff" stroke="${k}" stroke-width="3"/><circle cx="32" cy="-10" r="10" fill="#fff" stroke="${k}" stroke-width="3"/>${P('M34 -30C22 -66 54 -88 76 -78C96 -98 134 -80 126 -52C140 -30 118 -10 96 -18C76 -4 42 -8 34 -30Z', '#ffffff', 4)}${at(81, -48, inner, 0.66)}`
export const EYES = (d: string) => `<circle cx="-27" cy="-64" r="17" fill="url(#g-frog)"/><circle cx="27" cy="-64" r="17" fill="url(#g-frog)"/>${line(d, 6)}`
const SAND = '#e8bd72', GRASSY = 'url(#land)', WOOD = '#b9793f'
const mud = [[-58, 40, 20], [52, 70, 24], [-20, -34, 13], [66, 10, 14], [-84, 110, 22], [30, 120, 18], [-26, 130, 15], [96, 132, 17]]
const TALES: Record<string, (m: Moment, costume: Costume, photo?: string) => string> = {
  drink: (m, c, photo) => floor(GRASSY) + at(m === 0 ? -48 : -56, m === 0 ? 30 : 42, kid(c, photo), 0.72) + [`${line('M22 50Q40 -34 74 22', 5, '#fff6c2')}${at(84, 52, ball(), 0.94)}`, `${drop(-108, -44, 0.8)}${drop(-114, -8, 0.62)}${cloudOf(drop(0, 0, 1.7))}`, at(62, 12, glass(true) + line('M8 -30L22 -74L44 -80', 10) + line('M8 -30L22 -74L44 -80', 5, '#ff5a6a'), 1.2), at(62, 30, glass(false) + line('M8 -30L22 -74L44 -80', 10) + line('M8 -30L22 -74L44 -80', 5, '#ff5a6a'), 0.9) + shine([[-114, -30], [6, -62, 13], [112, 6, 16]])][m]!,
  nap: (m) => floor(m === 2 ? '#1f4f6b' : GRASSY) + [`${rope('M-104 -8C-84 116 84 116 104 -8')}${P('M-114 -28H-94V4H-114ZM94 -28H114V4H94Z', 'red', 4)}${at(0, -4, frog(), 0.94)}${line('M-54 58l-10 16M54 58l10 16', 5, '#fff6c2')}`, `${at(0, 40, frog() + EYES('M-38 -62h22M16 -62h22') + `<ellipse cy="-14" rx="13" ry="15" fill="#5a1f3a" stroke="${k}" stroke-width="5"/><path d="M-26 -22q26 6 52 0" stroke="url(#g-frog)" stroke-width="9" fill="none" opacity="0"/>`, 1)}${drop(-86, -22, 0.8)}${drop(88, -30, 0.7)}`, `${P('M74 -84A34 34 0 1 0 108 -36A40 40 0 0 1 74 -84Z', 'mango', 4)}${at(0, 66, pillow(), 1.7)}${at(-4, 22, frog() + EYES('M-37 -64q10 10 20 0M17 -64q10 10 20 0'), 0.86)}${line('M-112 -66h22l-22 24h22M-84 -22h15l-15 17h15', 7, '#fff6c2')}`, `${P(star(-96, -56, 34, 20, 9), 'mango', 4)}${at(4, 38, frog(), 1)}${shine([[92, -44, 17], [104, 16, 12], [-104, 24, 13]])}`][m]!,
  mud: (m) => floor(m === 2 ? '#3f9fa8' : GRASSY) + [`${at(0, 66, puddle(), 1.9)}${at(0, -14, carabao(), 0.44)}${at(0, 70, `<path d="M-84 6C-40 -8 40 -8 84 6C60 26 -60 26 -84 6Z" fill="#8a5230"/>`)}${line('M-104 34l-12 -20M-86 22l-4 -22M104 34l12 -20M86 22l4 -22', 8, '#8a5230')}`, at(0, 0, carabao() + mud.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8a5230" stroke="${k}" stroke-width="3"/>`).join(''), 0.5), `${at(0, -20, carabao(), 0.44)}${at(0, 60, tub(), 1.5)}${drop(-108, -40, 0.9)}${drop(108, -52, 0.9)}${foam([[-92, -8, 9], [96, -6, 11]])}`, `${at(0, 0, carabao(), 0.5)}${shine([[-108, -58, 17], [110, -40, 15], [-112, 30, 12], [112, 34, 13]])}`][m]!,
  beach: (m) => (m ? floor(SAND, 44) : '') + [`${P('M-150 8q38 -16 75 0t75 0t75 0t75 0V110H-150Z', '#2fa9b6', 4)}${at(0, 20, crab(), 1)}${P('M-150 34q38 -18 75 0t75 0t75 0t75 0V110H-150Z', '#4fd0da', 4)}${foam([[-108, 58, 8], [-66, 76, 6], [84, 62, 8], [40, 82, 6], [112, 82, 5]])}`, `<ellipse cy="80" rx="86" ry="13" fill="#5fe6ee" stroke="${k}" stroke-width="4"/>${at(0, 32, crab() + line('M-16 12q16 16 32 0', 13, '#ff5a6a') + line('M-20 18l10 -9l10 9l10 -9l10 9'), 0.9)}${drop(-106, -46, 0.9)}${drop(104, -52, 0.9)}${drop(-44, -76, 0.7)}${line('M-112 0l12 10l-12 10l12 10M112 0l-12 10l12 10l-12 10', 6, '#2f7fb0')}`, `${P('M-122 66H34L52 92H-140Z', 'jade', 4)}${at(82, -44, sun(), 0.6)}${at(-44, 32, crab(), 0.86)}`, `${P('M-88 66H88L104 92H-104Z', 'jade', 4)}${at(0, 30, crab() + '<circle cx="-36" cy="6" r="10" fill="#ffb3c4"/><circle cx="36" cy="6" r="10" fill="#ffb3c4"/>', 0.95)}${line('M-40 -58q-12 -10 0 -20t0 -18M0 -62q-12 -10 0 -20t0 -14M40 -58q-12 -10 0 -20t0 -18', 6, '#ff9e2c')}${shine([[-112, -34, 15], [112, -38, 15]])}`][m]!,
  toybox: (m) => floor(WOOD) + [`${at(-76, 50, duck(), 1.12)}${at(48, 48, ball(), 0.8)}${at(106, 52, block(), 0.84)}`, `${[[-112, 72, 0], [-60, 78, 1], [-6, 76, 0], [48, 78, 1], [104, 74, 0], [-108, 16, 1], [110, 18, 1]].map(([x, y, b]) => at(x!, y!, b ? block() : item.toys!(), 0.82)).join('')}${at(-4, 22, duck(), 1.05)}`, `${at(68, 50, box(), 0.92)}${at(48, -26, item.toys!(), 0.8)}${at(90, -28, block(), 0.66)}${at(-76, 52, duck(), 1.1)}`, `${at(72, 48, box(false), 0.92)}${at(-76, 50, duck(), 1.12)}${shine([[-116, -40, 15], [0, 82, 12], [6, -44, 14]])}`][m]!,
}
/** One moment of one circle, 280 wide and 200 high around 0, 0. The hill is one of the circles. */
export const momentArt = (story: string, m: Moment, costume: Costume = 'raincoat', photo?: string, shut = false) => `<rect x="-140" y="-100" width="280" height="200" fill="${story === 'nap' && m === 2 ? '#143456' : '#cdeee6'}"/>${story === 'hill' ? hillPic(m, shut) : TALES[story]!(m, costume, photo)}`
/** The same picture on a card or beside the words. */
export const momentPic = (story: string, m: Moment, costume: Costume = 'raincoat', photo?: string, shut = false) => `<svg viewBox="-146 -106 292 212" aria-hidden="true"><g clip-path="url(#pic280)">${momentArt(story, m, costume, photo, shut)}</g><rect x="-140" y="-100" width="280" height="200" rx="24" fill="none" stroke="${k}" stroke-width="7"/></svg>`
/** A way to stop the circle: where it stands still, and what does it: the closed gate, no rain, or a lot of rain. */
export const stopPic = (key: string) => momentPic('hill', Number(key) as Moment, 'raincoat', undefined, key === '1' || key === '3') + (key === '0' ? pic('rain', 2) : key === '2' ? pic('rain', 0) : '')
export const gatePic = (shut: boolean) => `<svg viewBox="-96 -184 192 192" aria-hidden="true">${gate(shut ? 'shut' : 'open')}</svg>`
export const sunPic = `<svg viewBox="-92 -92 184 184" aria-hidden="true">${sun()}</svg>`

// ---------- the circle ----------
export const LANTERN = { w: 300, h: 220 }
export interface RingPlace { name: 'mid' | 'tall'; view: Focus; dx: number; dy: number; row: readonly [step: number, y: number, size: number]; kid: readonly [number, number, number]; low: readonly [number, number, number]; know: readonly [number, number, number] }
/** The middle of the circle is 800, 480. `dx` and `dy`: how far each lantern hangs from it. `low`: her place below the row. `know`: beside the pictures of what she knows. */
export const RING_PLACES: readonly RingPlace[] = [
  { name: 'mid', view: { x: 262, y: 176, w: 1076, h: 610 }, dx: 370, dy: 186, row: [268, -84, 0.82], kid: [800, 518, 0.96], low: [800, 706, 0.9], know: [1180, 610, 1.5] },
  { name: 'tall', view: { x: 354, y: 40, w: 892, h: 880 }, dx: 280, dy: 300, row: [214, -120, 0.65], kid: [800, 536, 1.1], low: [800, 730, 1.15], know: [1090, 700, 1.4] },
]
/** The four corners of the circle, in the direction of the clock. The story starts at the top left. */
export const corner = (p: RingPlace, i: number): Pt => [800 + (i === 0 || i === 3 ? -p.dx : p.dx), 480 + (i < 2 ? -p.dy : p.dy)]
/** An arrow from the edge of one lantern to the edge of the next one. */
export function ringLine(p: RingPlace, i: number): Line {
  const [x, y] = corner(p, i), [u, v] = corner(p, (i + 1) % 4), sx = Math.sign(u - x), sy = Math.sign(v - y), gx = (LANTERN.w / 2 + 22) * sx, gy = (LANTERN.h / 2 + 18) * sy
  return [[x + gx, y + gy], [u - gx, v - gy]]
}
export const ringWay = (p: RingPlace, i: number) => way(ringLine(p, i))
const first = RING_PLACES[0]!
export const FRAME = `M${-LANTERN.w / 2} ${-LANTERN.h / 2 + 18}Q${-LANTERN.w / 2} ${-LANTERN.h / 2} ${-LANTERN.w / 2 + 18} ${-LANTERN.h / 2}H${LANTERN.w / 2 - 18}Q${LANTERN.w / 2} ${-LANTERN.h / 2} ${LANTERN.w / 2} ${-LANTERN.h / 2 + 18}V${LANTERN.h / 2 - 18}Q${LANTERN.w / 2} ${LANTERN.h / 2} ${LANTERN.w / 2 - 18} ${LANTERN.h / 2}H${-LANTERN.w / 2 + 18}Q${-LANTERN.w / 2} ${LANTERN.h / 2} ${-LANTERN.w / 2} ${LANTERN.h / 2 - 18}Z`
/** The lanterns, the arrows, her in the middle, and a sign on the arrow that does not work. `start` is the moment of the first lantern. */
export const ringScene = (story: string, start: Moment, costume: Costume, photo?: string) => `<defs><clipPath id="glass"><rect x="-140" y="-100" width="280" height="200" rx="14"/></clipPath></defs>
 ${many(4, (i) => link(`r${i}`, ringWay(first, i), CARD.next))}
 <g data-g="kid" transform="translate(${first.kid[0]} ${first.kid[1]}) scale(${first.kid[2]})">${halo(0, -60, 150, 'mango', 0.6)}<g class="kid" data-p="kid">${kid(costume, photo)}</g></g>
 ${many(4, (i) => { const m = ((start + i) % 4) as Moment; return `<g class="lant" data-p="l${i}" data-m="${m}"><g data-p="b${i}">${halo(0, 0, 250, 'mango', 1, 'lamp-lant')}<path class="edge" d="${FRAME}" fill="url(#g-mango)" stroke="${k}" stroke-width="6"/><g clip-path="url(#glass)">${momentArt(story, m, costume, photo)}</g><g class="lid"><rect x="-140" y="-100" width="280" height="200" rx="14" fill="url(#g-mango)"/>${many(5, (j) => `<path d="M${-112 + j * 56} -100V100" stroke="${k}" stroke-width="3" opacity=".25"/>`)}${P(star(0, 0, 56, 25), 'red')}${P(star(0, 0, 22, 10, 5, 90), 'mango', 3)}</g><rect x="-140" y="-100" width="280" height="200" rx="14" fill="none" stroke="${k}" stroke-width="5"/></g></g>` })}
 <g class="stopper" data-p="stopper"></g><g class="kislap" data-p="kislap"><g class="bob">${kislap()}</g></g>`
/** Touch areas on the lanterns. In a row they are smaller, so they grow to a finger's size, but never over each other. */
export const ringHits = (p: RingPlace, scale: number): [string, string, number, number, number, number][] => { const w = Math.min(p.row[0] - 4, LANTERN.w * p.row[2]), h = Math.max(LANTERN.h * p.row[2], 104 / scale); return [0, 1, 2, 3].map((i) => [`l${i}`, `Lantern ${i + 1}`, 800 + (i - 1.5) * p.row[0] - w / 2, 480 + p.row[1] - h / 2, w, h]) }
/** What stands on an arrow that does not work: the closed gate, or an empty place that waits for a thing. */
export const stopper = (what: 'gate' | 'gap' | string) => (what === 'gate' ? at(0, 48, gate('shut'), 0.58) : `<g transform="scale(.86)"><circle r="62" fill="#0b2f33" stroke="#fff6c2" stroke-width="7" stroke-dasharray="16 12"/>${what === 'gap' ? `<text y="24" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="70" fill="#ffd95e">?</text>` : at(0, 0, fitted(what), 0.6)}</g>`)
/** The picture word for "it goes back to the start": four dots and four arrows. */
export const ringWord = (cut = false) => `<svg class="around" viewBox="0 0 120 100" aria-hidden="true">${[[24, 22], [96, 22], [96, 78], [24, 78]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="13" fill="${i ? '#ffd23f' : '#35c98d'}" stroke="${CARD.ink}" stroke-width="5"/>`).join('')}${[[60, 22, 0], [96, 50, 90], [60, 78, 180], [24, 50, 270]].map(([x, y, a], i) => (cut && i === 3 ? line('M14 40L34 60M34 40L14 60', 7, CARD.ink) : `<path transform="translate(${x} ${y}) rotate(${a}) scale(${i % 2 ? 0.44 : 0.72})" d="M-26 -9H2V-23L28 0L2 23V9H-26Z" fill="#ff9e2c" stroke="${CARD.ink}" stroke-width="6" stroke-linejoin="round"/>`)).join('')}</svg>`
