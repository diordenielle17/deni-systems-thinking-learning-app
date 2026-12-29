// The island map: every place that is awake has its own drawing, and only the one for now glows.
import type { AnyLevel } from '../levels/types'
import { gonePic, ideaOf, partArt, partPic } from './bakery'
import { crab, duck, hen, parolSmall } from './friends'
import { gate, goat, grass } from './hill'
import { at, halo, INK as k, many, P } from './paint'
import type { MapPlace } from './places'
import { NOTE_COLOURS, notePic } from './show'
import { momentPic, stopPic } from './ring'
import { flowSign, pic, waterPic, wayPic } from './words'

const zzz = `<g class="sleeper">${P('M-70 30 C-84 -50 -40 -90 0 -90 C40 -90 84 -50 70 30Z', 'sleep')}<path d="M-34 -22q12 10 24 0M10 -22q12 10 24 0" stroke="#a9d3d3" stroke-width="6" fill="none" stroke-linecap="round"/></g>`
/** Each drawing stands inside a circle of about 115 around 0, -10. */
const SPOT: Record<AnyLevel['kind'], () => string> = {
  drum: () => P('M-62 -96Q0 -112 62 -96Q92 -20 66 48Q0 62 -66 48Q-92 -20 -62 -96Z', 'capiz') + `<path d="M-46 -20q12 -10 23 0t23 0t23 0t23 0V34H-46Z" fill="url(#aq)" stroke="${k}" stroke-width="4"/>${at(2, -16, duck(), 0.75)}` + P('M-104 52H104L88 84H-88Z', 'straw'),
  loop: () => `<path d="M-118 66C-88 10 -34 -6 6 0S96 22 118 66Q0 96 -118 66Z" fill="url(#land)" stroke="${k}" stroke-width="5"/>${at(-66, 44, grass(true, 48), 0.42)}${at(26, 44, goat(), 0.52)}`,
  team: () => P('M-104 62H104L88 88H-88Z', 'straw') + at(-34, -4, partArt('oven'), 1.02) + at(62, 26, partArt('cookies'), 0.62),
}
const signs = `${at(-88, -92, parolSmall('red'), 0.7)}${at(88, -92, parolSmall('jade'), 0.7)}${at(82, 44, `<circle r="32" fill="#1f9a6d" stroke="${k}" stroke-width="7"/><path d="M-15 1L-4 13L16 -11" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`)}`

/** The music show: a small stage with a red curtain, and music that she can see. */
const note = (x: number, y: number, i: number, s: number) => at(x, y, `<g class="bob ${i % 2 ? 'b' : ''}">${notePic(NOTE_COLOURS[i]!, i === 1).replace(/<\/?svg[^>]*>/g, '')}</g>`, s)
const showSpot = `${halo(0, -20, 170, 'mango', 0.9)}${halo(0, -20, 120, 'capiz', 0.8)}${P('M-92 -78H92V52H-92Z', '#16373f')}<path d="M-60 -70L-88 50H-20ZM60 -70L88 50H20Z" fill="#ffe9a0" opacity=".45"/>${at(-34, 18, hen(), 0.42)}${at(34, 22, crab(), 0.4)}${at(0, 4, duck(), 0.78)}
  ${P('M-100 -84Q-58 -60 -72 54H-100ZM100 -84Q58 -60 72 54H100Z', 'red')}${P('M-108 -100H108V-76Q90 -58 72 -76Q54 -58 36 -76Q18 -58 0 -76Q-18 -58 -36 -76Q-54 -58 -72 -76Q-90 -58 -108 -76Z', 'red')}${P('M-112 50H112V72H-112Z', 'straw')}${many(5, (i) => `<path d="M${-88 + i * 44} 51V71" stroke="${k}" stroke-width="4"/>`)}`

export interface MapSpot { kind: AnyLevel['kind']; done: boolean; glow: boolean }
/** `spots` has one entry for each place, or nothing while it sleeps. */
export const mapScene = (spots: (MapSpot | undefined)[], place: MapPlace, look = false) => place.at.slice(0, 4).map(([px, py], i) => { const [qx, qy] = place.at[i + 1]!; return `<path d="M${px} ${py + 40}Q${(px + qx) / 2} ${Math.max(py, qy) + 90} ${qx} ${qy + 40}" fill="none" stroke="#fff3cf" stroke-width="7" stroke-dasharray="3 20" stroke-linecap="round" opacity=".55"/>` }).join('')
  + place.at.map(([x, y], i) => { const s = spots[i]; return at(x, y, s ? `<g class="awake" data-p="place-${i}">${s.glow ? halo(0, -30, 230, 'aqua', 1) + halo(0, -30, 190, 'mango', 1) + halo(0, -30, 190, 'mango', 1) : ''}${SPOT[s.kind]()}${s.done ? signs : ''}</g>` : `<g data-p="place-${i}">${zzz}</g>`, s ? 1.25 : 1) }).join('')
  + at(place.show[0], place.show[1], `<g class="awake" data-p="place-show">${look ? halo(0, -20, 250, 'mango', 1) + halo(0, -20, 200, 'mango', 1) : ''}${showSpot}${note(-128, -104, 1, 0.62)}${note(86, -134, 3, 0.58)}</g>`, place.show[2])

/** The small picture of a place, for a page or a button. */
export const placePic = (kind: AnyLevel['kind']) => (kind === 'loop' ? momentPic('hill', 0) : kind === 'team' ? partPic('cookies') : waterPic(0.6))
/** One of her ways, as a picture. */
export const ideaPic = (kind: AnyLevel['kind'], key: string) => (kind === 'loop' ? stopPic(key) : kind === 'team' ? ideaOf(key) : wayPic(key))
/** What she did to stop the circle: the gate is closed with the goat inside or outside, no rain, or a lot of rain. */
const HILL_WAY: Record<string, () => string> = {
  1: () => `<svg viewBox="0 0 200 190" aria-hidden="true">${at(100, 184, gate('shut'), 1.04)}</svg>`,
  2: () => pic('rain', 0), 0: () => pic('rain', 2),
  3: () => `<svg viewBox="0 0 200 190" aria-hidden="true">${at(112, 118, goat(), 0.6)}${at(100, 186, gate('shut'), 0.8)}</svg>`,
}
/** One of her ways in level 5, small enough for its place beside the words: only what she did. */
export const wayArt = (kind: AnyLevel['kind'], key: string) => { if (kind === 'loop') return HILL_WAY[key]!(); if (kind === 'team') return gonePic(key); const [rain = 0, left = 0, right = 0] = key.split('-').map(Number); return flowSign(rain, left, right) }
