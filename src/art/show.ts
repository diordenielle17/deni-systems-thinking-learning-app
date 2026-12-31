// The beach where the music show is: the sky with five lanterns, the bamboo stage, the dressing room and the bamboo pile.
// Everything is drawn in the pixels of the screen, at the places that showRoom.ts gives.
import type { Box, ShowRoom } from '../app/showRoom'
import { crab, duck, hen, parolSmall } from './friends'
import { at, halo, INK as k, many, P, star, type Tone } from './paint'
const n = (v: number) => v.toFixed(1)
const line = (d: string, w: number, c: string = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`
/** One bamboo from here to there, with its knots. */
function bamboo(x1: number, y1: number, x2: number, y2: number, t: number, c = '#e8bd62') {
  const len = Math.hypot(x2 - x1, y2 - y1), knots = Math.max(1, Math.round(len / (t * 5))), dx = (x2 - x1) / len, dy = (y2 - y1) / len
  return line(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, t + 5) + line(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, t, c) + many(knots - 1, (i) => { const u = (i + 1) / knots, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u; return line(`M${n(x - dy * t * 0.45)} ${n(y + dx * t * 0.45)}L${n(x + dy * t * 0.45)} ${n(y - dx * t * 0.45)}`, Math.max(1.5, t * 0.16), '#a87524') })
}
const LANTERNS: Tone[] = ['red', 'mango', 'jade', 'ube', 'petal']
/** Where the five lanterns hang. The rope bends a little in the middle. */
export const lanternAt = (r: ShowRoom, i: number): [number, number] => { const { x, y, w, h } = r.band; return [x + (w * (i + 0.5)) / 5, y + h * (0.46 + 0.1 * Math.sin((Math.PI * (i + 0.5)) / 5))] }

/** Sky, sea and sand. It never moves. */
export function beach(r: ShowRoom): string {
  const { w, h, beach: b } = r, top = r.floors[0]!.y, sea = Math.max(b - (b - r.band.y) * 0.3, top - 60 * r.k)
  const s = Math.min(w, h) / 360
  return `<defs><linearGradient id="showSky" x2="0" y2="1"><stop stop-color="#0c2f45"/><stop offset=".5" stop-color="#1d6a78"/><stop offset=".86" stop-color="#e79a5c"/><stop offset="1" stop-color="#ffd08a"/></linearGradient><linearGradient id="showSand" x2="0" y2="1"><stop stop-color="#f6d49a"/><stop offset="1" stop-color="#c98f56"/></linearGradient></defs>
  <rect width="${w}" height="${n(sea + 1)}" fill="url(#showSky)"/>
  <g fill="#fff3cf">${many(26, (i) => `<path d="${star(((i * 0.618) % 1) * w, ((i * 0.37) % 1) * sea * 0.62, i % 4 ? 3 * s : 5 * s, i % 4 ? 1.1 * s : 1.8 * s, 4)}"/>`)}</g>
  <path d="M0 ${n(sea)}Q${n(w * 0.1)} ${n(sea - 26 * s)} ${n(w * 0.24)} ${n(sea)}ZM${n(w * 0.7)} ${n(sea)}Q${n(w * 0.86)} ${n(sea - 34 * s)} ${w} ${n(sea - 12 * s)}V${n(sea)}Z" fill="#1c4f5c"/>
  <rect y="${n(sea)}" width="${w}" height="${n(b - sea + 12)}" fill="#1f7f8c"/>${many(9, (i) => line(`M${n(((i * 0.37) % 1) * w)} ${n(sea + 8 * s + ((i * 0.29) % 1) * Math.max(6, b - sea - 14))}h${n((22 + (i % 3) * 16) * s)}`, 2.5 * s, '#8fe6e8aa'))}
  <path d="M0 ${n(b + 4)}Q${n(w * 0.25)} ${n(b - 7 * s)} ${n(w * 0.5)} ${n(b + 3)}T${w} ${n(b)}V${h}H0Z" fill="url(#showSand)" stroke="${k}" stroke-width="4"/>${many(16, (i) => `<ellipse cx="${n(((i * 0.618 + 0.1) % 1) * w)}" cy="${n(b + 16 * s + ((i * 0.41) % 1) * Math.max(10, h - b - 26 * s))}" rx="${n(5 * s)}" ry="${n(2 * s)}" fill="#a86f3a" opacity=".4"/>`)}`
}
/** The rope with its five lanterns: the picture of how loud it is. */
export function lanterns(r: ShowRoom): string {
  const pts = Array.from({ length: 5 }, (_, i) => lanternAt(r, i)), s = Math.min(r.band.h / 108, r.band.w / 5 / 120), y0 = r.band.y + r.band.h * 0.1
  return line(`M${n(r.band.x)} ${n(y0)}Q${n(r.band.x + r.band.w / 2)} ${n(y0 + r.band.h * 0.26)} ${n(r.band.x + r.band.w)} ${n(y0)}`, Math.max(2, 5 * s), '#d9a24a')
    + pts.map(([x, y], i) => `<g data-l="${i}" class="lampof"><g class="lampglow">${halo(x, y, 95 * s, i === 0 || i === 4 ? 'red' : i === 2 ? 'jade' : i === 3 ? 'ube' : 'mango', 1)}</g>${at(x, y, `<g class="lampswing"><g class="lampdark">${P(star(0, 0, 40, 17), 'sleep', 5)}</g><g class="lamplit">${P(star(0, 0, 40, 17), LANTERNS[i]!, 5)}${P(star(0, 0, 15, 7, 5, 90), 'mango', 3)}</g></g>`, s)}</g>`).join('')
}
/** The bamboo stage. `L` and `R` are the halves that fall. The extra bamboo stands below, one pair for each that she brings. */
export function stage(r: ShowRoom): string {
  const t = r.deck * 0.46, a = r.floors[0]!, z = r.floors.at(-1)!, roof = r.band.y + r.band.h + 2, leg = Math.min(r.h - z.y - r.deck, 78 * r.k + 10), th = Math.max(5, 9 * r.k)
  const half = (f: { x: number; y: number; w: number }, right: boolean) => { const x1 = right ? f.x + f.w / 2 : f.x, x2 = right ? f.x + f.w : f.x + f.w / 2, y = f.y; return `<g class="half ${right ? 'R' : 'L'}" style="transform-origin:${n(right ? x2 : x1)}px ${n(y)}px">${bamboo(x1 + 4, y + t * 1.55, x2 - 4, y + t * 1.55, t, '#d9a24a')}${bamboo(x1 + 4, y + t * 0.5, x2 - 4, y + t * 0.5, t)}${many(3, (i) => { const x = x1 + ((x2 - x1) * (i + 0.5)) / 3; return line(`M${n(x)} ${n(y - 1)}V${n(y + t * 2.1)}`, 7, k) + line(`M${n(x)} ${n(y)}V${n(y + t * 2)}`, 3.5, '#ef3358') })}</g>` }
  const post = (x: number, y1: number, y2: number) => bamboo(x, y1, x, y2, th)
  const brace = (i: number) => { const w = z.w / 5, x = z.x + w * [2, 3, 1, 4][i]!, y = z.y + r.deck; return `${bamboo(x - 16 * r.k - 5, y + leg, x + 3, y, th * 0.95, '#a9d76b')}${bamboo(x + 16 * r.k + 5, y + leg, x - 3, y, th * 0.95, '#a9d76b')}` }
  const legs = many(3, (i) => post(z.x + 8 + ((z.w - 16) * i) / 2, z.y + r.deck, z.y + r.deck + leg * 0.8))
  const between = r.floors.length > 1 ? post(a.x + 8, a.y + r.deck, z.y) + post(a.x + a.w - 8, a.y + r.deck, z.y) : ''
  const lamp = (x: number, y: number, c: 'red' | 'jade' | 'mango' | 'ube') => at(x, y, parolSmall(c), Math.max(0.24, 0.42 * r.k))
  // A dark cloth behind them with a red curtain, so the friends are easy to see. It glows when it is loud.
  const x0 = a.x + 3, x1 = a.x + a.w - 3, top = roof + 3, wide = x1 - x0, drop = Math.min((a.y - top) * 0.13, 30), n5 = Math.max(5, Math.round(wide / Math.max(44, drop * 3))), bit = wide / n5, side = Math.min(wide * 0.055, 34)
  const cloth = `<path d="M${n(x0)} ${n(top)}H${n(x1)}V${n(a.y + 2)}H${n(x0)}Z" fill="#241a4d"/><g class="shine">${many(5, (i) => `<path d="M${n(x0 + (wide * (i + 0.5)) / 5)} ${n(a.y)}L${n(x0 + (wide * (i - 0.1)) / 5)} ${n(top)}H${n(x0 + (wide * (i + 0.5)) / 5)}Z" fill="${NOTE_COLOURS[i]}"/>`)}</g><g fill="#fff3cf">${many(12, (i) => `<path d="${star(x0 + ((i * 0.618 + 0.05) % 1) * wide, top + drop * 1.6 + ((i * 0.753 + 0.2) % 1) * (a.y - top - drop * 2.6), 4 + (i % 3) * 1.4, 1.7, 4)}" opacity=".75"/>`)}</g>`
  const folds = (d: string) => `<path d="${d}" fill="#ef3358" stroke="${k}" stroke-width="4" stroke-linejoin="round"/>`
  const drape = (x: number, s: 1 | -1) => folds(`M${n(x)} ${n(top)}H${n(x + s * side * 1.5)}Q${n(x + s * side * 1.2)} ${n((top + a.y) / 2)} ${n(x + s * side * 0.5)} ${n(a.y)}H${n(x)}Z`)
  const curtains = drape(x0, 1) + drape(x1, -1) + folds(`M${n(x0)} ${n(top)}H${n(x1)}V${n(top + drop * 0.6)}${many(n5, (i) => `Q${n(x1 - bit * (i + 0.5))} ${n(top + drop * 1.7)} ${n(x1 - bit * (i + 1))} ${n(top + drop * 0.6)}`)}Z`)
  return `<g class="cloth">${cloth}${curtains}</g><g data-s="poles">${[[0], [1], [2, 3]].map((g, i) => `<g class="brace" data-b="${i}">${g.map(brace).join('')}</g>`).join('')}</g>${legs}${between}
   <g class="roof">${post(a.x + 3, roof, a.y)}${post(a.x + a.w - 3, roof, a.y)}${bamboo(a.x - 1, roof + 3, a.x + a.w + 1, roof + 3, th)}${lamp(a.x + 3, roof + 6, 'red')}${lamp(a.x + a.w - 3, roof + 6, 'ube')}</g>
   ${r.floors.map((f) => half(f, false) + half(f, true)).join('')}`
}
/** A warm light from above on everybody who dances. */
export const beam = (b: Box, floor: number) => `<path d="M${n(b.x + b.w * 0.38)} ${n(b.y)}H${n(b.x + b.w * 0.62)}L${n(b.x + b.w * 0.94)} ${n(floor)}H${n(b.x + b.w * 0.06)}Z" fill="#fff0a8"/>`

const inBox = (b: Box, w: number, h: number, inner: string) => { const s = Math.min(b.w / w, b.h / h); return at(+n(b.x + b.w / 2), +n(b.y + b.h - (h * s) / 2 - 2), inner, +s.toFixed(3)) }
/** The dressing room: a striped tent with a mirror, a hat and a skirt. */
export const booth = (b: Box) => inBox(b, 124, 150, halo(0, 10, 86, 'mango', 0.7) + P('M-50 70V-22H50V70Z', 'ube') + `<path d="M-30 -20V68M30 -20V68" stroke="${k}" stroke-width="3" opacity=".35"/>` + P('M-24 70V8C-24 -26 24 -26 24 8V70Z', '#16373f') + P('M-19 62V9C-19 -18 19 -18 19 9V62Z', '#bff4f2', 4) + line('M-9 20L6 0M-6 36L10 14', 4, '#ffffff')
  + P('M-60 -20Q-56 -46 0 -72Q56 -46 60 -20Q50 -8 40 -20Q30 -8 20 -20Q10 -8 0 -20Q-10 -8 -20 -20Q-30 -8 -40 -20Q-50 -8 -60 -20Z', 'red') + `<path d="M-33 -50L-40 -20M33 -50L40 -20M0 -72V-20" stroke="#fffdf2" stroke-width="6" opacity=".85"/>` + at(0, -36, `<path d="M-13 8L-16 -9L-6 -2L0 -14L6 -2L16 -9L13 8Z" fill="#ffd95e" stroke="${k}" stroke-width="3.5" stroke-linejoin="round"/>`, 1.1))
/** Bamboo to make the stage strong. `left` is how much is still here. */
export const pile = (b: Box, left: number) => inBox(b, 124, 108, left ? many(left, (i) => bamboo(-46 + i * 7, 38 - i * 27, 46 - i * 5, 32 - i * 27, 17, '#a9d76b')) + (left > 1 ? line(`M-20 ${50 - 0}V${22 - (left - 1) * 27}`, 7, '#ef3358') : '') : at(0, 14, crab(), 0.55))
/** The small friends who come to dance: a crab, a hen and a duckling, each with a light in the hand. */
const LIGHT = ['#5fe6ee', '#ff8fb0', '#ffe066', '#9df5b8', '#c9a6ff']
export const fan = (i: number) => `<svg viewBox="-76 -100 152 170" aria-hidden="true"><g class="wand">${line('M52 8L64 -46', 17)}${line('M52 8L64 -46', 9, LIGHT[i % 5]!)}</g>${i % 3 === 0 ? at(-8, 6, crab(), 0.72) : i % 3 === 1 ? at(-6, 6, hen(), 0.82) : at(-8, 16, duck(), 1.05)}</svg>`
/** A music note, so she can see the sound. */
export const notePic = (c: string, two = false) => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${two ? 'M16 46A7 6 0 1 1 15 40V14L46 8V38A7 6 0 1 1 45 34V18L16 24' : 'M26 46A8 7 0 1 1 25 40V10Q30 20 42 22'}" fill="${c}" stroke="${k}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`
export const NOTE_COLOURS = ['#ffd23f', '#ff8fb0', '#7df0c0', '#8fe6ff', '#d6b8ff']
/** The whale who hears the show from far away. */
export const whale = () => `<svg viewBox="-150 -120 300 200" aria-hidden="true">${line('M-52 -56Q-60 -92 -84 -88M-52 -56Q-44 -92 -20 -88', 8, '#bff4f2')}<path d="M-128 10C-130 -46 -60 -60 0 -44C40 -34 70 -20 92 -48C86 -74 100 -88 118 -90C116 -74 122 -66 138 -62C132 -48 116 -42 108 -34C100 14 40 48 -40 46C-96 46 -126 34 -128 10Z" fill="#4c8fe0" stroke="${k}" stroke-width="6" stroke-linejoin="round"/><path d="M-126 12C-90 30 0 34 62 14C30 40 -10 47 -40 46C-96 46 -124 34 -126 12Z" fill="#dff3ff" stroke="${k}" stroke-width="4" stroke-linejoin="round"/>${line('M-92 -8q10 -13 20 0', 6)}<circle cx="-62" cy="6" r="9" fill="#ff7fa0" opacity=".8"/>${line('M-116 12Q-98 24 -76 16', 5)}<path d="M-10 26C-2 52 26 60 34 48C22 42 18 34 18 24Z" fill="#3a74c4" stroke="${k}" stroke-width="5" stroke-linejoin="round"/></svg>`
/** Fireworks of paper stars. */
export const burst = (c: string) => `<svg viewBox="-60 -60 120 120" aria-hidden="true">${many(10, (i) => { const a = (i * Math.PI) / 5; return `<path d="${star(Math.cos(a) * 44, Math.sin(a) * 44, 9, 4)}" fill="${c}"/>${line(`M${n(Math.cos(a) * 14)} ${n(Math.sin(a) * 14)}L${n(Math.cos(a) * 30)} ${n(Math.sin(a) * 30)}`, 4, c)}` })}</svg>`
/** Two halves of a red curtain with a golden edge. */
export const curtain = (right: boolean) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g ${right ? 'transform="translate(100 0) scale(-1 1)"' : ''}><path d="M0 0H100V94Q92 100 83 94T66 94T50 94T33 94T16 94T0 94Z" fill="#c62548"/><path d="M8 0V95M25 0V97M42 0V95M58 0V97M75 0V95M91 0V96" stroke="#8d1533" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M16 0V97M33 0V95M50 0V97M66 0V95M83 0V95" stroke="#ef5a78" stroke-width="5" vector-effect="non-scaling-stroke" opacity=".6"/><path d="M0 88Q8 93 16 88T33 88T50 88T66 88T83 88T100 88" fill="none" stroke="#ffd23f" stroke-width="6" vector-effect="non-scaling-stroke"/></g></svg>`
/** The idea of the show in one picture: music brings friends, and friends bring music. Before she has told it, both places only ask. */
const ask = `<path d="M-13 -13C-13 -33 17 -33 17 -13C17 2 1 0 1 17M1 31V32" fill="none" stroke="#ffd23f" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`
export const loopPic = (told: boolean) => { const paper = `<circle r="50" fill="#0f2f38" stroke="${k}" stroke-width="5"/>`; return `<svg viewBox="0 0 300 150" aria-hidden="true">${at(54, 76, paper + (told ? at(-29, -31, notePic('#ffd23f', true).replace(/<\/?svg[^>]*>/g, ''), 1) : ask))}${at(246, 76, paper + (told ? `${at(-20, 8, crab(), 0.32)}${at(16, -14, duck(), 0.42)}${at(17, 24, hen(), 0.3)}` : ask))}
 <g ${told ? '' : 'opacity=".45"'}>${[['M98 42Q150 4 198 36', 'M211 47L185 45L203 25Z'], ['M202 112Q150 150 102 118', 'M89 106L113 107L98 128Z']].map(([d, h]) => line(d!, 19) + line(d!, 11, '#ffd23f') + `<path d="${h}" fill="#ffd23f" stroke="${k}" stroke-width="5" stroke-linejoin="round"/>`).join('')}</g></svg>` }
