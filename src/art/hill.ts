// Goat hill: a meadow with a fence, a gate, and a far hill where the goat goes when the grass is gone.
import type { Costume } from '../app/save'
import type { Moment } from '../levels/types'
import type { Focus } from './camera'
import { at, halo, INK as k, many, P, star } from './paint'
import { face, kid, kislap } from './friends'
import { cloud } from './scenes'

const line = (d: string, w = 6, c = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const mirror = (s: string) => `<g transform="scale(-1 1)">${s}</g>`

/** The goat stands on 0, 0 and looks to the left. From x -156 to 118, and 234 high. */
export function goat() {
  const body = 'M-62 -112C-62 -152 -20 -154 20 -150C70 -152 98 -128 94 -96C92 -60 60 -50 16 -52C-30 -48 -62 -66 -62 -112Z', leg = (x: number, t: 'capiz' | 'straw') => P(`M${x - 12} -72L${x - 10} -10H${x + 12}L${x + 13} -72Z`, t, 4) + P(`M${x - 11} -14H${x + 13}V0H${x - 13}Z`, '#5b3a66', 4)
  const horn = 'M-24 -34C-40 -62 -30 -84 -10 -90C-18 -70 -10 -54 -4 -40Z', ear = 'M-32 -12C-62 -28 -80 -12 -76 4C-60 12 -44 6 -32 0Z', head = 'M-38 -20C-40 -54 40 -54 38 -20C40 10 26 46 0 48C-26 46 -40 10 -38 -20Z'
  return leg(-14, 'straw') + leg(70, 'straw') + P('M84 -128C100 -156 124 -146 116 -126C112 -108 98 -104 88 -110Z', 'capiz') + leg(-42, 'capiz') + leg(42, 'capiz') + P(body, 'capiz') + line('M-6 -84q12 12 24 0M30 -100q12 12 24 0M2 -122q12 12 24 0', 4, '#c79a5a')
    + P('M-58 -72A15 15 0 1 1 -28 -72L-26 -60H-60Z', 'mango', 4)
    + `<g data-p="goat-head" transform="translate(-76 -140)">${P(ear, 'shell')}${mirror(P(ear, 'shell'))}${P('M-10 40L0 70L12 40Z', 'capiz', 4)}${P(head, 'capiz')}${P(horn, 'horn')}${mirror(P(horn, 'horn'))}<ellipse cy="26" rx="22" ry="16" fill="#ffd9cf"/><ellipse cx="-8" cy="22" rx="3.500" ry="5" fill="${k}"/><ellipse cx="8" cy="22" rx="3.500" ry="5" fill="${k}"/><circle cx="-28" cy="8" r="8" fill="#ff7fa0" opacity=".7"/><circle cx="28" cy="8" r="8" fill="#ff7fa0" opacity=".7"/>
     <g class="happy">${line('M-26 -10q9 -13 18 0M8 -10q9 -13 18 0M-10 33q10 9 20 0', 6)}</g><g class="sad"><ellipse cx="-17" cy="-10" rx="7" ry="9" fill="${k}"/><ellipse cx="17" cy="-10" rx="7" ry="9" fill="${k}"/><circle cx="-14" cy="-13" r="3" fill="#fff"/><circle cx="20" cy="-13" r="3" fill="#fff"/>${line('M-28 -26l14 -6M28 -26l-14 -6M-9 37q9 -9 18 0', 5)}</g></g>`
}
/** High blades of grass, from side to side. Their feet are on y 0. */
const blades = (half: number, n: number, h: number, seed = 0) => many(n, (i) => { const x = -half + (i * 2 * half) / (n - 1), t = h * (0.8 + 0.2 * Math.sin(i * 2.4 + seed)), lean = 16 * Math.sin(i * 1.7 + seed); return P(`M${(x - 13).toFixed(0)} 0Q${(x - 9 + lean * 0.3).toFixed(0)} ${(-t * 0.6).toFixed(0)} ${(x + lean).toFixed(0)} ${(-t).toFixed(0)}Q${(x + 12 + lean * 0.3).toFixed(0)} ${(-t * 0.5).toFixed(0)} ${(x + 13).toFixed(0)} 0Z`, 'leaf', 4) })
const BUSH = 'M-58 0C-70 -34 -48 -46 -42 -60C-32 -56 -28 -60 -20 -74C-10 -64 8 -64 18 -76C26 -62 34 -58 44 -60C48 -46 70 -34 58 0Z'
/** The low grass that always stays, with a face. It is sad when the high grass is gone. */
const low = (half: number) => blades(half, Math.round(half / 11), 38, 2) + P(BUSH, 'leaf') + `<g class="sad"><path d="${BUSH}" fill="rgba(16,30,48,.4)"/></g>` + at(0, -34, face(0.72))
export const TALL = 176
/** A still picture of the grass, for cards and lanterns. */
export const grass = (tall: boolean, half = 74) => (tall ? blades(half, Math.round(half / 9), TALL) : '') + `${low(half)}`

/** The bamboo gate, seen from the front. It stands on 0, 0. Open: the door has turned aside. */
export const gate = (still?: 'open' | 'shut') => {
  const post = (x: number) => P(`M${x - 11} 0V-136H${x + 11}V0Z`, 'straw') + P(star(x, -150, 25, 11), 'mango', 4)
  const door = P('M-50 -112H50V-94H-50ZM-50 -34H50V-16H-50Z', 'red', 4) + P('M-46 -120H-28V-8H-46ZM-9 -120H9V-8H-9ZM28 -120H46V-8H28Z', 'straw', 4)
  return `${still ? '' : `${halo(0, -80, 150, 'jade', 1, 'gate-open')}${halo(0, -80, 150, 'red', 1, 'gate-shut')}`}<g class="door" ${still === 'open' ? 'transform="translate(-50 0) skewY(12) scale(.42 1) translate(50 0)"' : ''}>${door}</g>${post(-64)}${post(64)}`
}
/** A sun lantern with rays. */
export const sun = () => many(10, (i) => `<g transform="rotate(${i * 36})">${P('M-13 -54L0 -84L13 -54Z', 'red', 4)}</g>`) + P('M-56 0A56 56 0 1 1 56 0A56 56 0 1 1 -56 0Z', 'mango') + `<circle cx="-30" cy="12" r="9" fill="#ff7fa0" opacity=".7"/><circle cx="30" cy="12" r="9" fill="#ff7fa0" opacity=".7"/>` + line('M-30 -6q9 -13 18 0M12 -6q9 -13 18 0M-15 14q15 15 30 0', 6)

export interface HillPlace {
  name: 'wide' | 'mid' | 'tall'; view: Focus
  kid: readonly [number, number, number]; grass: readonly [number, number]; here: readonly [number, number, number]; away: readonly [number, number, number]
  gate: readonly [number, number]; sun: readonly [number, number]; cloud: readonly [number, number]
}
/** Everybody has their own room: nobody stands behind anybody else. */
export const HILL_PLACES: readonly HillPlace[] = [
  { name: 'mid', view: { x: 150, y: 96, w: 1150, h: 654 }, kid: [276, 652, 1.05], grass: [588, 716], here: [948, 718, 1], away: [1176, 394, 0.52], gate: [1172, 600], sun: [1006, 188], cloud: [588, 186] },
  { name: 'wide', view: { x: 80, y: 168, w: 1430, h: 580 }, kid: [204, 652, 1.05], grass: [524, 716], here: [920, 718, 1], away: [1392, 444, 0.6], gate: [1186, 600], sun: [1136, 262], cloud: [524, 252] },
  { name: 'tall', view: { x: 146, y: 40, w: 936, h: 850 }, kid: [276, 794, 1.05], grass: [588, 858], here: [944, 860, 1], away: [904, 376, 0.62], gate: [904, 594], sun: [936, 128], cloud: [560, 262] },
]
export type HillWho = 'sun' | 'gate' | 'cloud' | 'goat' | 'grass' | 'kid'
/** Touch areas for small hands. On a small screen they grow to a finger's size, and what she plays with lies on top. `far`: the goat stands on the far hill. */
export function hillHits(p: HillPlace, scale: number, far: boolean): [HillWho, string, number, number, number, number][] {
  const need = 104 / scale, box = (x: number, y: number, w: number, h: number): [number, number, number, number] => { const a = Math.max(w, need), b = Math.max(h, need); return [x - a / 2, y - b / 2, a, b] }
  const [kx, ky, s] = p.kid
  return [['grass', 'The grass', p.grass[0] - 150, p.grass[1] - 180, 300, 190], ['goat', 'The goat', ...(far ? box(p.away[0], p.away[1] - 118 * p.away[2], 270 * p.away[2], 240 * p.away[2]) : box(p.here[0] - 15, p.here[1] - 116, 270, 240))], ['kid', 'You', kx - 70 * s, ky - 190 * s, 140 * s, 262 * s],
    ['cloud', 'The cloud', ...box(p.cloud[0], p.cloud[1], 190, 110)], ['gate', 'The gate', ...box(p.gate[0], p.gate[1] - 72, 172, 170)], ['sun', 'The sun', ...box(p.sun[0], p.sun[1], 172, 172)]]
}

/** The land itself, behind everybody: the far hill, the path, the meadow and the fence with a gap for the gate. */
export function hillLand(p: HillPlace) {
  const [gx, gy] = p.gate, [ax, ay] = p.away, [hx, hy] = p.here, top = gy - 26
  const post = (x: number) => `<path d="M${x - 8} ${gy}V${gy - 104}Q${x} ${gy - 116} ${x + 8} ${gy - 104}V${gy}Z" fill="#e3b765" stroke="${k}" stroke-width="4"/>`, rail = (a: number, b: number) => `<path d="M${a} ${gy - 84}H${b}M${a} ${gy - 38}H${b}" stroke="${k}" stroke-width="18" stroke-linecap="round"/><path d="M${a} ${gy - 84}H${b}M${a} ${gy - 38}H${b}" stroke="#d8a953" stroke-width="10" stroke-linecap="round"/>`
  const from = Math.floor((gx - p.view.x + 700) / 96), to = Math.floor((p.view.x + p.view.w + 700 - gx) / 96)
  return `<path d="M${ax - 420} ${top + 30}C${ax - 250} ${top - 10} ${ax - 210} ${ay + 6} ${ax} ${ay + 2}C${ax + 210} ${ay + 6} ${ax + 260} ${top - 10} ${ax + 430} ${top + 30}Z" fill="url(#far)" stroke="${k}" stroke-width="5"/>
 <path d="M-3200 ${top + 6}Q-900 ${top - 34} ${gx - 500} ${top}T4900 ${top - 6}V2610H-3200Z" fill="url(#land)" stroke="${k}" stroke-width="5"/>
 <path d="M${ax - 20} ${ay + 8}Q${ax - 34} ${(ay + gy) / 2} ${gx - 40} ${gy}Q${gx - 30} ${gy + 40} ${hx - 60} ${hy + 6}H${hx + 90}Q${gx + 70} ${gy + 60} ${gx + 40} ${gy}Q${ax + 40} ${(ay + gy) / 2} ${ax + 20} ${ay + 8}Z" fill="#f0cd84" opacity=".5"/>
 ${rail(gx - from * 96, gx - 84)}${rail(gx + 84, gx + to * 96)}${many(from, (i) => post(gx - 96 - i * 96))}${many(to, (i) => post(gx + 96 + i * 96))}
 <g fill="#8fe08a" opacity=".55">${many(26, (i) => { const x = p.view.x - 300 + ((i * 197) % (p.view.w + 600)), y = gy + 34 + ((i * 53) % 250); return `<path d="M${x} ${y}q-3 -18 -12 -22q11 3 13 13q1 -15 9 -21q-3 12 -4 30Z"/>` })}</g>
 <g>${many(9, (i) => { const x = p.view.x - 200 + ((i * 331) % (p.view.w + 400)), y = p.here[1] + 24 + ((i * 29) % 60); return `<path d="${star(x, y, 9, 4)}" fill="${['#ffd95e', '#ff9db0', '#d9c8ff'][i % 3]}"/>` })}</g>`
}

const [first] = HILL_PLACES as [HillPlace, ...HillPlace[]]
const move = ([x, y, s = 1]: readonly number[]) => `translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}`
export const hillSpots = (p: HillPlace): Record<string, string> => ({ kid: move(p.kid), grass: move(p.grass), gate: move(p.gate), sun: move(p.sun), 'cloud-1': move(p.cloud), rain: move(p.cloud) })
/** How far the drops fall: from the cloud to the grass. */
export const fallOf = (p: HillPlace) => p.grass[1] - p.cloud[1] - 96
const ring = (id: string, r: number, y = 0) => `<circle class="point" data-p="point-${id}" cy="${y}" r="${r}" fill="none" stroke="#fff6c2" stroke-width="10" stroke-dasharray="20 14"/>`
const drops = (n: number, cls: string) => `<g class="${cls}">${many(n, (i) => `<path class="pat" style="animation-delay:-${((i * 0.37) % 1).toFixed(2)}s" d="M${-92 + ((i * 184) / (n - 1)) * 1 + (cls === 'more' ? 18 : 0)} 40c9 13 12 18 12 24a12 12 0 1 1 -24 0c0 -6 3 -11 12 -24Z" fill="#eaffff" stroke="#35b8c4" stroke-width="3"/>`)}</g>`
export const hillScene = (costume: Costume, photo?: string) => `<defs><clipPath id="soil"><rect x="-240" y="-260" width="480" height="256"/></clipPath></defs>
 <rect class="dusk" data-p="dusk" x="-3200" y="-1100" width="8100" height="3700" fill="#0a1c3c"/>
 <g data-g="sun" transform="${move(first.sun)}">${halo(0, 0, 210, 'mango', 1, 'lamp-sun')}${ring('sun', 100)}<g data-p="sun-way"><g data-p="sun">${sun()}</g></g></g>
 <g data-g="gate" transform="${move(first.gate)}"><g data-p="gate">${gate()}</g>${ring('gate', 104, -72)}</g>
 <g data-g="rain" class="shower" transform="${move(first.cloud)}">${drops(5, 'some')}${drops(5, 'more')}</g>
 <g data-g="grass" transform="${move(first.grass)}"><ellipse rx="206" ry="20" fill="#0d3f3c" opacity=".7"/>${halo(0, -70, 260, 'jade', 1, 'lamp-grass')}<g clip-path="url(#soil)"><g data-p="blades">${blades(168, 15, TALL)}${blades(150, 11, TALL * 0.74, 4)}</g></g><g class="turf" data-p="grass">${low(168)}</g></g>
 <g data-g="kid" transform="${move(first.kid)}">${halo(0, -60, 150, 'mango', 0.5)}<g class="kid" data-p="kid">${kid(costume, photo)}</g></g>
 <g data-p="goat-at" transform="${move(first.here)}"><g data-p="goat-turn"><g class="goat" data-p="goat">${halo(-10, -110, 210, 'capiz', 1, 'lamp-goat')}${goat()}</g></g></g>
 ${cloud(1, first.cloud)}<g data-g="cloud-ring" transform="${move(first.cloud)}">${ring('cloud', 88)}</g>
 <g class="kislap" data-p="kislap"><g class="bob">${kislap()}</g></g>`

/** One moment of the hill as a small picture, 280 wide and 200 high around 0, 0. `shut`: the gate is closed. */
export function hillPic(m: Moment, shut = false): string {
  const tall = m === 0 || m === 3, here = m < 2, far = `<path d="M10 44C40 0 62 -14 90 -14S134 -4 140 4V64H10Z" fill="url(#far)" stroke="${k}" stroke-width="4"/>`, ground = `<path d="M-140 58Q0 46 140 56V100H-140Z" fill="url(#land)" stroke="${k}" stroke-width="4"/>`
  // It looks away when it leaves, and back at the grass when the grass is high.
  const g = `<g class="who">${goat()}</g>`, small = at(m === 2 ? 84 : 94, -9, m === 2 ? mirror(g) : g, 0.35)
  const people = !here ? at(-72, 88, grass(tall, 70), 0.78) + small + (shut ? at(86, 82, gate('shut'), 0.5) : '')
    : shut ? at(-102, 88, grass(tall, 40), 0.64) + at(8, 88, g, 0.44) + at(103, 86, gate('shut'), 0.4) : at(-84, 88, grass(tall, 56), 0.74) + at(72, 88, g, 0.55)
  return far + ground + `<g class="${tall ? '' : 'glum'}">${people}</g>`
}
