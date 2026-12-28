// Other places where things need each other, as lanterns: the first carries the second, the second carries the third,
// and two more are there that need none of them. The same pictures stand on the cards.
import type { Costume } from '../app/save'
import type { Focus } from './camera'
import { carabao, crab, duck, flower, frog, hen, kid, kislap, parolSmall } from './friends'
import { sun } from './hill'
import { at, CARD, halo, INK as k, many, P, star } from './paint'
import { no } from './bakery'
import { ball, bucket, drop, EYES, fitted, floor, foam, FRAME, glass, LANTERN, shine, wave } from './ring'
import { link, way, type Line, type Pt } from './scenes'

const line = (d: string, w = 6, c = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const GRASS = 'url(#land)', SAND = '#e8bd72', NIGHT = '#143456', WOOD = '#b9793f', ROAD = '#8a7f8f'
const sky = (c: string) => `<rect x="-140" y="-100" width="280" height="200" fill="${c}"/>`
const sea = (y = 40) => P(`M-150 ${y}q38 -14 75 0t75 0t75 0t75 0V110H-150Z`, '#2fa9b6', 4)
const wheelie = (x: number, y: number, r = 17) => at(x, y, P(`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`, '#3c2160', 4) + `<circle r="${r * 0.42}" fill="url(#g-mango)" stroke="${k}" stroke-width="3"/>`)
/** A jeepney from the side: painted, long, with an open window for everybody inside. */
const jeepney = (inside = '', whole = true) => P('M-104 -50H56L64 -8H98Q110 -6 110 8V40H-104Z', 'red') + P('M-96 -40H50L55 -10H-96Z', '#123b45', 4) + inside + P('M-114 -62H62V-46H-114Z', 'mango', 4) + P('M-104 10H110V22H-104Z', 'jade', 3) + P(star(-60, 32, 12, 5), 'mango', 2) + P(star(0, 32, 12, 5), 'mango', 2) + `<circle cx="102" cy="2" r="8" fill="#fff6c2" stroke="${k}" stroke-width="4"/>` + wheelie(-62, 46) + (whole ? wheelie(62, 46) : `<circle cx="62" cy="40" r="7" fill="#8f86a6" stroke="${k}" stroke-width="4"/>`)
const notes = (pts: number[][]) => pts.map(([x, y, s = 1]) => at(x!, y!, `${line('M0 0V-34L26 -42V-8', 7)}<ellipse cx="-7" cy="2" rx="10" ry="8" fill="#ef3358" stroke="${k}" stroke-width="4"/><ellipse cx="19" cy="-6" rx="10" ry="8" fill="#ef3358" stroke="${k}" stroke-width="4"/>`, s)).join('')
const cloud = (x: number, y: number, s = 1) => at(x, y, `<path d="M-60 26C-96 24 -92 -26 -56 -26C-50 -70 14 -74 26 -38C70 -50 92 24 46 26Z" fill="url(#g-cloud)" stroke="${k}" stroke-width="5" stroke-linejoin="round"/>`, s)
const tree = () => P('M-22 80C-14 40 -14 20 -20 -10H20C14 20 14 40 22 80Z', '#8a5230') + P('M-92 -10C-116 -44 -84 -84 -50 -76C-36 -108 36 -108 50 -76C84 -84 116 -44 92 -10C70 16 -70 16 -92 -10Z', 'leaf')
const twig = P('M-150 44C-60 34 40 38 150 20V38C40 54 -60 52 -150 62Z', '#8a5230', 4) + at(-116, 38, P('M0 0C-20 -30 4 -50 22 -44C28 -20 16 -2 0 0Z', 'leaf', 4)) + at(112, 20, P('M0 0C-8 -32 16 -46 32 -36C34 -14 18 0 0 0Z', 'leaf', 4))
const nest = P('M-74 0C-66 52 66 52 74 0C40 18 -40 18 -74 0Z', 'straw') + line('M-50 20l22 8M-10 30l22 2M24 28l24 -10M-32 34l14 3', 4)
const chick = (open: boolean) => P('M-24 14A24 24 0 1 1 24 14Q0 30 -24 14Z', 'duck', 4) + `<circle cx="-9" cy="0" r="3.600" fill="${k}"/><circle cx="9" cy="0" r="3.600" fill="${k}"/>` + (open ? `<path d="M-9 7H9L0 22Z" fill="#ff6a3c" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M-6 7H6L0 14Z" fill="#ff6a3c" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>`)
const mat = P('M-118 50H118L136 84H-136Z', 'ube') + P('M-136 84H136V98H-136Z', '#573f9a', 4)
const hull = P('M-100 0H102Q74 40 38 40H-44Q-76 40 -100 0Z', 'red')
const sails = P('M-6 0V-118L-78 -10Z', 'mango') + P('M6 0V-130L74 -12Z', 'capiz')
const mango = (x: number, y: number, s = 1, r = 0) => at(x, y, `<g transform="rotate(${r})">${P('M-24 4C-28 -20 -2 -28 16 -18C32 -8 26 20 4 22C-12 24 -22 18 -24 4Z', 'mango', 4)}${P('M10 -20q4 -14 20 -12q-4 14 -20 12Z', 'leaf', 3)}</g>`, s)
const SPEAKER = P('M-52 -52H52V72H-52Z', '#573f9a') + `<circle cy="34" r="28" fill="#1d1030" stroke="#d9c8ff" stroke-width="6"/><circle cy="34" r="9" fill="#d9c8ff"/><circle cy="-22" r="15" fill="#1d1030" stroke="#d9c8ff" stroke-width="5"/>`
const BASKET = P('M-86 14H86L74 80H-74Z', 'straw') + line('M-80 36H80M-76 58H76M-40 14L-36 80M4 14V80M46 14L40 80', 4)
const claps = (x: number, y: number) => line(`M${x - 16} ${y - 4}l-8 -10M${x} ${y - 10}v-14M${x + 16} ${y - 4}l8 -10`, 6, '#ff9e2c')

type Draw = (costume: Costume, photo?: string) => string
const CREWS: Record<string, Record<string, Draw>> = {
  ride: {
    driver: () => sky('#cdeee6') + floor(ROAD) + at(-6, 6, frog(), 1.05) + P('M-52 -62C-50 -96 38 -98 42 -64L74 -58V-46H-52Z', 'red', 4) + at(12, 48, `<circle r="40" fill="none" stroke="${k}" stroke-width="17"/><circle r="40" fill="none" stroke="#ff9f1f" stroke-width="8"/>${line('M-38 0H38M0 0V38', 11)}${line('M-38 0H38M0 0V38', 4, '#ff9f1f')}<circle r="9" fill="#ff9f1f" stroke="${k}" stroke-width="4"/>`),
    jeepney: () => sky('#cdeee6') + floor(ROAD, 58) + at(2, 12, jeepney(at(28, -20, frog(), 0.24) + at(-66, -20, hen(), 0.3) + at(-22, -18, duck(), 0.42))) + line('M-134 -20h18M-138 4h20M-134 28h16', 7, '#ffffff'),
    beach: (c, p) => sky('#ffe3b0') + sea(6) + floor(SAND, 34) + at(-84, 56, kid(c, p), 0.6) + at(2, 62, duck(), 0.85) + at(94, 54, hen(), 0.54),
    crab: () => sky('#ffe3b0') + floor(SAND, 26) + at(-18, 10, crab(), 0.92) + `<ellipse cx="66" cy="70" rx="44" ry="14" fill="#8a5a2a" stroke="${k}" stroke-width="5"/>` + P('M92 40C98 12 118 10 126 40Z', SAND, 4) + [[30, 40, 6], [52, 22, 5], [44, 50, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d3a052" stroke="${k}" stroke-width="3"/>`).join(''),
    sun: () => sky('#ffe3b0') + at(0, -8, sun(), 0.92) + floor(GRASS, 74),
  },
  show: {
    singer: () => sky('#e9dcff') + floor(WOOD) + at(-14, 34, duck() + `<path d="M43 -44q22 -2 26 4l-24 6ZM44 -28l22 8q-10 8 -24 0Z" fill="#ff6a3c" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>`, 1.5) + line('M96 -34q12 -10 24 -8M98 -16q14 0 24 8', 6, '#ff9e2c'),
    music: () => sky('#e9dcff') + floor(WOOD) + SPEAKER + notes([[-106, -6, 1.05], [74, -26, 1.1], [92, 54, 0.8], [-112, 62, 0.75]]),
    dance: (c, p) => sky('#ffe0ea') + floor(WOOD) + `<g transform="rotate(-9 -76 40)">${at(-88, 50, frog() + line('M-54 -2L-88 -36M54 -2L88 -36', 13) + line('M-54 -2L-88 -36M54 -2L88 -36', 6, '#7bcf6a'), 0.5)}</g>` + `<g transform="rotate(8 8 40)">${at(2, 48, kid(c, p), 0.62)}</g>` + `<g transform="rotate(-10 84 40)">${at(94, 50, hen(), 0.54)}</g>` + notes([[-84, -44, 0.7], [84, -40, 0.7]]) + line('M-112 88h26M-6 92h30M72 90h26', 5, '#fff6c2'),
    moon: () => sky(NIGHT) + P('M10 -72A66 66 0 1 0 60 46A78 78 0 0 1 10 -72Z', 'mango') + [[-104, -56, 13], [84, -50, 15], [106, 20, 11], [-110, 48, 11], [40, 78, 10]].map(([x, y, r]) => `<path d="${star(x!, y!, r!, r! * 0.4, 4)}" fill="#fff6c2"/>`).join(''),
    snack: () => sky('#cdeee6') + floor(GRASS) + at(-14, 0, carabao(), 0.5) + mango(74, 48, 1.5, 12) + drop(26, 62, 0.5),
  },
  sail: {
    wind: () => sky('#bfe9f2') + ['M-122 -34H30C74 -34 74 -86 36 -84C16 -82 14 -62 28 -58', 'M-122 6H86C126 6 124 56 90 54C72 52 72 34 84 32', 'M-122 46H8C40 46 40 86 12 84'].map((d) => line(d, 17) + line(d, 8, '#ffffff')).join('') + at(-60, -66, P('M0 0C-20 -20 4 -36 22 -28C24 -10 14 2 0 0Z', 'leaf', 4)) + at(60, 82, P('M0 0C-20 -20 4 -36 22 -28C24 -10 14 2 0 0Z', 'leaf', 4)),
    boat: () => sky('#bfe9f2') + at(0, 28, sails + hull) + sea(52) + foam([[-116, 58, 8], [-92, 66, 6]]) + line('M-134 -40h26M-138 -14h20', 7, '#ffffff'),
    mangoes: () => sky('#ffe3b0') + sea(-8) + floor(SAND, 40) + mango(-44, 4, 1.35, -8) + mango(4, -8, 1.45) + mango(50, 4, 1.35, 14) + BASKET,
    bloom: () => sky('#cdeee6') + floor(GRASS, 66) + line('M0 84C-6 60 4 40 0 14', 15) + line('M0 84C-6 60 4 40 0 14', 7, '#2f9a55') + at(0, 66, P('M0 0C20 -34 60 -34 70 -12C48 8 20 10 0 0Z', 'leaf', 4)) + at(0, -16, `<g class="always">${flower()}</g>`, 0.72),
    nap: () => sky(NIGHT) + floor('#1f4f6b') + at(0, 72, fitted('pillow'), 1.2) + at(-4, 28, frog() + EYES('M-37 -64q10 10 20 0M17 -64q10 10 20 0'), 0.9) + line('M-112 -66h22l-22 24h22M-84 -22h15l-15 17h15', 7, '#fff6c2'),
  },
  nest: {
    tree: () => sky('#cdeee6') + floor(GRASS, 70) + at(0, 4, tree(), 1.08) + at(112, -58, sun(), 0.3),
    nest: () => sky('#cdeee6') + twig + at(-8, 8, nest, 1.05) + at(-22, -20, duck(), 0.98) + line('M34 -34L78 -58', 9) + line('M34 -34L78 -58', 4, '#d8a953'),
    chicks: () => sky('#cdeee6') + twig + at(-46, -4, chick(true), 1.2) + at(0, -14, chick(true), 1.25) + at(46, -4, chick(true), 1.2) + at(0, 12, nest, 1.2),
    drive: () => sky('#cdeee6') + floor(ROAD, 58) + at(2, 12, jeepney(at(28, -20, frog(), 0.24))) + line('M-134 -20h18M-138 4h20M-134 28h16', 7, '#ffffff'),
    cloud: () => sky('#bfe9f2') + floor(GRASS, 72) + cloud(4, -12, 1.12),
  },
  gym: {
    mat: () => sky('#ffe0ea') + floor(WOOD, 46) + at(0, -30, mat, 0.98) + shine([[-104, -44, 13], [108, -36, 15]]),
    flips: (c, p) => sky('#ffe0ea') + floor(WOOD, 56) + at(0, 6, mat, 0.9) + `<g transform="translate(4 -50) rotate(180) scale(.52)"><g>${kid(c, p)}</g></g>` + line('M-100 30C-116 -40 -74 -84 -40 -84M100 30C116 -40 82 -84 52 -84', 7, '#ff9e2c'),
    clap: () => sky('#ffe0ea') + floor(WOOD, 60) + at(-92, 46, frog(), 0.52) + at(-4, 56, duck(), 0.86) + at(90, 48, hen(), 0.56) + claps(-92, -20) + claps(0, -16) + claps(94, -20),
    star: () => sky(NIGHT) + halo(0, -8, 110, 'mango', 1) + line('M0 -100V-70', 5) + at(0, -8, parolSmall('red'), 1.75),
    sip: () => sky('#cdeee6') + floor(GRASS) + at(-46, 40, duck(), 1.35) + at(70, 38, glass(true) + line('M8 -30L-4 -66L-24 -70', 10) + line('M8 -30L-4 -66L-24 -70', 5, '#ff5a6a'), 1.05),
  },
}
/** The same places when it has stopped: nobody rides, nobody dances, the basket is empty. Never a sad face. */
const STILL: Record<string, Record<string, Draw>> = {
  ride: {
    jeepney: () => sky('#cdeee6') + floor(ROAD, 58) + at(2, 12, jeepney()),
    beach: () => sky('#ffe3b0') + sea(6) + floor(SAND, 34) + `<path d="${star(56, 66, 17, 8, 5, 12)}" fill="#ff9e2c" stroke="${k}" stroke-width="4" stroke-linejoin="round"/>`,
  },
  show: {
    music: () => sky('#e9dcff') + floor(WOOD) + SPEAKER,
    dance: (c, p) => sky('#ffe0ea') + floor(WOOD) + at(-88, 54, frog(), 0.5) + at(2, 54, kid(c, p), 0.62) + at(94, 54, hen(), 0.54),
  },
  sail: {
    boat: () => sky('#bfe9f2') + at(0, 28, line('M0 0V-128', 12) + P('M-6 -4V-118Q-34 -66 -30 -10Q-18 -18 -6 -4Z', 'mango') + P('M6 -4V-128Q34 -70 30 -12Q18 -20 6 -4Z', 'capiz') + hull) + sea(52),
    mangoes: () => sky('#ffe3b0') + sea(-8) + floor(SAND, 40) + `<ellipse cy="14" rx="86" ry="13" fill="#6b4420" stroke="${k}" stroke-width="5"/>` + BASKET,
  },
  nest: {
    nest: () => sky('#cdeee6') + floor(GRASS, 70) + at(-4, 46, duck(), 1.15),
    chicks: () => sky('#cdeee6') + twig,
  },
  gym: {
    flips: (c, p) => sky('#ffe0ea') + floor(WOOD, 56) + at(0, 58, kid(c, p), 0.7),
    clap: () => sky('#ffe0ea') + floor(WOOD, 60) + at(-92, 46, frog(), 0.52) + at(-4, 56, duck(), 0.86) + at(90, 48, hen(), 0.56),
  },
}
/** The first one is back, but the second still does not work: here she can see what it has not got. */
const LACK: Record<string, Draw> = {
  ride: () => sky('#cdeee6') + floor(ROAD, 58) + `<g transform="rotate(6 -60 58)">${at(2, 12, jeepney(at(28, -20, frog(), 0.24) + at(-66, -20, hen(), 0.3) + at(-22, -18, duck(), 0.42), false))}</g>`,
  show: () => STILL.show!.music!('raincoat'),
  sail: () => sky('#bfe9f2') + at(0, 28, line('M0 0V-128', 15) + line('M0 0V-128', 7, WOOD) + hull) + sea(52),
  nest: () => sky('#cdeee6') + twig + at(-8, -4, duck(), 1.05),
  gym: () => sky('#ffe0ea') + floor(WOOD, 56) + at(0, 6, mat, 0.9),
}
/** What the second one needs too, and things that help nobody here. */
export const HELP: Record<string, Draw> = {
  wheel: () => `<circle r="78" fill="#332a45" stroke="${k}" stroke-width="6"/><circle r="67" fill="none" stroke="#6d6382" stroke-width="8" stroke-dasharray="10 11"/><circle r="50" fill="#e4e0ee" stroke="${k}" stroke-width="5"/>${many(5, (i) => `<path d="M-7 -14L-12 -47H12L7 -14Z" transform="rotate(${i * 72})" fill="#8f86a6" stroke="${k}" stroke-width="4" stroke-linejoin="round"/>`)}<circle r="16" fill="url(#g-mango)" stroke="${k}" stroke-width="5"/>`,
  mic: () => at(0, 4, line('M0 20V84M-34 86H34', 17) + line('M0 20V84M-34 86H34', 7, '#d9c8ff') + P('M-30 -40A30 30 0 1 1 30 -40V-6A30 30 0 1 1 -30 -6Z', 'mango') + line('M-28 -36H28M-29 -18H29M-14 -68V20M14 -68V20', 4), 0.98),
  sail: () => at(0, 62, sails, 1.02),
  twigs: () => ['M-88 34L76 -46', 'M-80 -36L86 40', 'M-92 0L92 6', 'M-52 62L40 -66'].map((d) => line(d, 20) + line(d, 10, '#b9793f')).join(''),
  gymnast: (c, p) => at(0, 74, kid(c, p), 0.78),
  kite: () => P('M0 -84L52 -22L0 44L-52 -22Z', 'jade') + line('M0 -84V44M-52 -22H52', 4) + line('M0 44C-30 60 30 72 4 90', 5) + at(-14, 62, P('M0 0L-16 -10V10ZM0 0L16 -10V10Z', 'red', 3)),
  bucket: () => at(0, 18, bucket(), 1.6), ball: () => at(0, 0, ball(), 2.2), wave: () => at(4, 6, wave(), 1.35), toys: () => at(-8, 12, fitted('toys'), 1.5),
}
/** One lantern picture of a story, 280 wide and 200 high around 0, 0: something that happens there, or a thing on a plain ground. */
export const crewArt = (story: string, id: string, costume: Costume = 'raincoat', photo?: string) => CREWS[story]?.[id]?.(costume, photo) ?? `${sky('#e6f4ee')}${HELP[id]!(costume, photo)}`
const RING = `<circle r="62" fill="none" stroke="#fff6c2" stroke-width="7" stroke-dasharray="16 12"/>`
const GAP = `<circle r="62" fill="#0b2f33"/><text y="24" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="70" fill="#ffd95e">?</text>${RING}`
const card = (inner: string) => `<svg viewBox="-146 -106 292 212" aria-hidden="true"><g clip-path="url(#pic280)">${inner}</g><rect x="-140" y="-100" width="280" height="200" rx="24" fill="none" stroke="${k}" stroke-width="7"/></svg>`
/** The same picture on a card or beside the words. */
export const crewPic = (story: string, id: string, costume: Costume = 'raincoat', photo?: string) => card(crewArt(story, id, costume, photo))
/** The place when it has stopped. `lack`: the first one is back, and something else is missing. */
export const stillArt = (story: string, id: string, costume: Costume = 'raincoat', photo?: string, lack = false) => (lack ? LACK[story]! : STILL[story]![id]!)(costume, photo)
const OUT = '<rect x="-140" y="-100" width="280" height="200" fill="#0b2f33" opacity=".5"/>'
/** The light of this lantern is out: it has stopped. */
export const crewDark = (story: string, id: string, costume: Costume = 'raincoat', photo?: string, lack = false) => card(stillArt(story, id, costume, photo, lack) + OUT)
/** "What will stop too?": a lantern whose light is out, and nobody knows yet which one. */
export const crewStops = card(`<rect x="-140" y="-100" width="280" height="200" fill="#1b4650"/><text y="46" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="130" fill="#fff6c2">?</text>`)
/** "What is missing?": the same empty place as between the lanterns. */
export const crewGap = `<svg viewBox="-70 -70 140 140" aria-hidden="true">${GAP}</svg>`

/** This one is not there: its place is empty, with the same dark cross as in the bakery. */
export const crewGone = (story: string, id: string, costume: Costume = 'raincoat', photo?: string) => `<svg viewBox="-146 -106 292 212" aria-hidden="true"><rect x="-138" y="-98" width="276" height="196" rx="24" fill="#0b2f33"/><g clip-path="url(#pic280)" opacity=".5">${crewArt(story, id, costume, photo)}</g><rect x="-138" y="-98" width="276" height="196" rx="24" fill="none" stroke="#fff6c2" stroke-width="9" stroke-dasharray="20 15" stroke-linecap="round"/>${at(28, -10, no, 1.1)}</svg>`

/** An empty place between two lanterns: a question, or the thing that she puts there. */
export const crewSign = (story: string, what: string, costume: Costume = 'raincoat', photo?: string) => what === 'gap' ? GAP : `<circle r="62" fill="#e6f4ee"/>${HELP[what] ? at(0, 0, HELP[what](costume, photo), 0.5) : `<g clip-path="url(#gap)">${at(0, 0, crewArt(story, what, costume, photo), 0.62)}</g>`}${RING}`
/** She and somebody else, hand in hand. And then not any more. */
export const handsPic = (costume: Costume = 'raincoat', photo?: string, held = true) => `<svg viewBox="${held ? '-122 -182 324 268' : '-172 -182 424 268'}" aria-hidden="true">${at(held ? -14 : -64, 0, kid(costume, photo))}${at(held ? 114 : 164, 0, kid(costume === 'farmer' ? 'raincoat' : 'farmer'))}${held ? `<circle cx="50" cy="2" r="13" fill="#ffd0a3" stroke="${k}" stroke-width="5"/>` : ''}</svg>`

// ---------- where the lanterns hang ----------
export interface CrewPlace { name: 'wide' | 'tall'; view: Focus; at: readonly [Pt, Pt, Pt, Pt, Pt]; kid: readonly [number, number, number]; know: readonly [number, number, number]; gap: Pt; sign: number }
/** The three that carry each other hang beside each other, or below each other. `gap`: between the first and the second, where a sign of this size fits. */
export const CREW_PLACES: readonly CrewPlace[] = [
  { name: 'wide', view: { x: 146, y: 172, w: 1308, h: 546 }, at: [[306, 292], [800, 292], [1294, 292], [306, 598], [1294, 598]], kid: [800, 646, 1], know: [1290, 600, 1.4], gap: [553, 292], sign: 1.05 },
  { name: 'tall', view: { x: 446, y: 34, w: 708, h: 924 }, at: [[606, 154], [606, 496], [606, 838], [994, 154], [994, 496]], kid: [994, 882, 1.08], know: [1008, 760, 1.15], gap: [606, 325], sign: 0.65 },
]
export const CREW_SIZE = 0.8
export function crewLine(p: CrewPlace, i: number): Line {
  const [x, y] = p.at[i]!, [u, v] = p.at[i + 1]!, sx = Math.sign(u - x), sy = Math.sign(v - y), gx = (LANTERN.w / 2 + 14) * sx, gy = (LANTERN.h / 2 + 14) * sy
  return [[x + gx, y + gy], [u - gx, v - gy]]
}
export const crewArrow = (p: CrewPlace, i: number) => way(crewLine(p, i), CREW_SIZE)
const spot = ([x, y, s = 1]: readonly number[]) => `translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}`
export const crewSpots = (p: CrewPlace): Record<string, string> => ({ ...Object.fromEntries(p.at.map((a, i) => [`l${i}`, spot(a)])), kid: spot(p.kid), know: spot(p.know) })
const first = CREW_PLACES[0]!, where = crewSpots(first), box = 'x="-140" y="-100" width="280" height="200" rx="14"'
/** `ids`: the three of the chain, and then the two that need nobody of them. */
export const crewScene = (story: string, ids: readonly string[], costume: Costume, photo?: string) => `<defs><clipPath id="glass"><rect ${box}/></clipPath><clipPath id="gap"><circle r="60"/></clipPath></defs>
 ${[0, 1].map((i) => link(`l${i}-l${i + 1}`, crewArrow(first, i), CARD.next, CREW_SIZE)).join('')}
 <g data-g="kid" transform="${where.kid}">${halo(0, -60, 150, 'mango', 0.6)}<g class="kid" data-p="kid">${kid(costume, photo)}</g></g>
 ${ids.map((id, i) => `<g data-g="l${i}" transform="${where[`l${i}`]}"><g class="lant" data-p="l${i}" data-m="${id}">${halo(0, 0, 250, 'mango', 1, 'lamp-lant')}<path class="edge" d="${FRAME}" fill="url(#g-mango)" stroke="${k}" stroke-width="6"/><g class="who" clip-path="url(#glass)">${crewArt(story, id, costume, photo)}</g>${i === 1 || i === 2 ? `<g class="still" clip-path="url(#glass)">${stillArt(story, id, costume, photo)}</g>` : ''}${i === 1 ? `<g class="lack" clip-path="url(#glass)">${stillArt(story, id, costume, photo, true)}</g>` : ''}<rect class="dark" ${box} fill="#0b2f33"/><g class="lid"><rect ${box} fill="url(#g-mango)"/>${many(5, (j) => `<path d="M${-112 + j * 56} -100V100" stroke="${k}" stroke-width="3" opacity=".25"/>`)}${P(star(0, 0, 56, 25), 'red')}${P(star(0, 0, 22, 10, 5, 90), 'mango', 3)}</g><rect ${box} fill="none" stroke="${k}" stroke-width="5"/><rect class="empty-place" x="-136" y="-96" width="272" height="192" rx="14" fill="none" stroke="#fff6c2" stroke-width="8" stroke-dasharray="18 14" stroke-linecap="round"/></g></g>`).join('')}
 <g class="stopper" data-p="stopper"></g><g class="kislap" data-p="kislap"><g class="bob">${kislap()}</g></g>`
/** Touch areas on the lanterns, as big as the picture and never over each other. */
export const crewHits = (p: CrewPlace): [string, string, number, number, number, number][] => p.at.map(([x, y], i) => [`l${i}`, `Lantern ${i + 1}`, x - LANTERN.w / 2 - 6, y - LANTERN.h / 2 - 6, LANTERN.w + 12, LANTERN.h + 12])
