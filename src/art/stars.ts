// The dancers of the music show and everything they can wear. All five share one body, so every piece of clothing fits everybody.
// A dancer stands with the feet on 0, 0. The shoulders are at y -98, the middle of the face at -160, the top of the head near -206.
import type { Costume } from '../app/save'
import type { Outfit, Star, Wear } from '../engine/show'
import { BUTTONS, flower, kid } from './friends'
import { at, INK as k, many, P, star, type Tone } from './paint'
const line = (d: string, w = 6, c: string = k) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const mirror = (s: string) => `<g transform="scale(-1 1)">${s}</g>`
const dot = (x: number, y: number, r: number, c: string = k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const cheeks = (x: number, y: number, r = 8) => dot(-x, y, r, '#ff7fa0bb') + dot(x, y, r, '#ff7fa0bb')

/** Where the parts turn. The dance moves them around these points. */
export const JOINT = { armL: [-37, -97], armR: [37, -97], legL: [-19, -50], legR: [19, -50], head: [0, -116], body: [0, -60], held: [58, -58] } as const
export type Joint = keyof typeof JOINT
/** What fits into a picture of a dancer: arms up, horns and hats included. */
export const BOX = { x: -96, y: -268, w: 192, h: 276 }

/** One main colour and one for the edges, for all the clothes of a dancer. */
const PAINT: readonly (readonly [Tone, Tone, string])[] = [['red', 'mango', '#ffd95e'], ['ube', 'shell', '#ffc4dc'], ['jade', 'mango', '#fff3a0'], ['mango', 'red', '#ff7f96']]
export const paintOf = (c: number) => PAINT[c % PAINT.length]!

// ---------- the clothes ----------
const HATS: Partial<Record<Wear, (c: number) => string>> = {
  crown: (c) => P('M-34 4L-42 -40L-20 -20L0 -52L20 -20L42 -40L34 4Q0 14 -34 4Z', 'mango') + dot(-42, -42, 6, '#fffdf2') + dot(42, -42, 6, '#fffdf2') + dot(0, -54, 7, '#fffdf2') + P('M-9 -8A9 9 0 1 1 9 -8A9 9 0 1 1 -9 -8Z', paintOf(c)[0], 3.5) + dot(-22, -4, 4.5, paintOf(c)[2]) + dot(22, -4, 4.5, paintOf(c)[2]),
  party: (c) => P('M-31 6L0 -58L31 6Q0 16 -31 6Z', paintOf(c)[0]) + line('M-19 -18L14 -30M-27 0L25 -9', 6, '#fffdf2') + P('M-13 -60A13 13 0 1 1 13 -60A13 13 0 1 1 -13 -60Z', paintOf(c)[1], 4),
  flower: (c) => at(27, -9, `<g ${c % 4 ? `style="filter:hue-rotate(${[0, 265, 105, 38][c % 4]}deg) brightness(${[1, 1, 1.35, 1.7][c % 4]})"` : ''}>${flower().replace(/<g class="(shade )?sad"[\s\S]*?<\/g>/g, '')}</g>`, 0.34),
}
const CAPE = (c: number) => P('M-30 -112C-44 -90 -84 -30 -78 -6C-62 -16 -50 0 -36 -8C-24 2 -10 -6 0 0C10 -6 24 2 36 -8C50 0 62 -16 78 -6C84 -30 44 -90 30 -112Z', paintOf(c)[0]) + `<g fill="${paintOf(c)[2]}">${[[-54, -34, 11], [52, -40, 10], [-40, -66, 7], [60, -18, 7], [42, -72, 6]].map(([x, y, r]) => `<path d="${star(x!, y!, r!, r! * 0.42)}"/>`).join('')}</g>`
const CLASP = (c: number) => P('M-32 -112Q0 -96 32 -112L28 -100Q0 -84 -28 -100Z', paintOf(c)[0], 4) + P(star(0, -96, 13, 6), 'mango', 3)
const FRILL = (y: number, w: number, h: number, t: Tone) => { const n = 6, s = (2 * w) / n; return P(`M${-w * 0.52} ${y}Q0 ${y + 8} ${w * 0.52} ${y}L${w} ${y + h}${many(n, () => `q${-s / 2} ${h * 0.42} ${-s} 0`)}Z`, t, 4) }
const TUTU = (c: number) => FRILL(-72, 74, 26, paintOf(c)[1]) + FRILL(-78, 62, 20, paintOf(c)[0]) + P('M-42 -84Q0 -74 42 -84L41 -74Q0 -64 -41 -74Z', paintOf(c)[1], 4) + `<g fill="#fffdf2">${many(5, (i) => `<circle cx="${-36 + i * 18}" cy="${-52 + Math.abs(i - 2) * -2}" r="3.4"/>`)}</g>`
const VEST = (c: number) => P('M-31 -115C-42 -100 -46 -66 -45 -42Q-26 -36 -7 -36L-12 -92L-18 -117Z', paintOf(c)[0]) + mirror(P('M-31 -115C-42 -100 -46 -66 -45 -42Q-26 -36 -7 -36L-12 -92L-18 -117Z', paintOf(c)[0])) + `<g class="glit" fill="${paintOf(c)[2]}">${[[-31, -96], [-24, -78], [-36, -72], [-20, -58], [-34, -52], [31, -96], [24, -78], [36, -72], [20, -58], [34, -52]].map(([x, y]) => `<path d="${star(x!, y!, 6.5, 2.4, 4)}"/>`).join('')}</g>`
const BOOT = (c: number) => P('M-33 -34L-34 -8C-44 -8 -46 2 -40 4H-5L-6 -34Z', paintOf(c)[0]) + P('M-35 -38H-4V-27H-35Z', paintOf(c)[1], 4) + dot(-20, -16, 4, paintOf(c)[2])
/** Held in the right hand, at 0, 0. */
const MIC = (c: number) => P('M-6 0L-4 34H6L8 0Z', 'ube', 4) + P('M-15 -10A15 15 0 1 1 15 -10A15 15 0 1 1 -15 -10Z', paintOf(c)[1], 4) + line('M-12 -14Q0 -8 12 -14M-14 -5Q0 2 14 -5', 2.5) + P(star(1, 16, 8, 3.6), 'mango', 2.5)
const STICK = P('M-4 -4L-3 30H4L5 -4Z', 'straw', 3.5)
/** The long ribbon of a gymnast. The dance bends it: `wave` is its shape at one moment. */
export const ribbonPath = (wave: number, big = 1) => { let d = ''; for (let i = 0; i <= 26; i++) { const u = i / 26, x = 4 + (u * 16 + Math.sin(u * 14 - wave * 6.283) * (7 + 15 * u)) * big, y = -8 + (-24 * Math.sin(u * 3.1) + 92 * u * u) * big; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` } return d }
const RIBBON = (c: number) => `<g data-r="ribbon"><path data-r="edge" d="${ribbonPath(0)}" fill="none" stroke="${k}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/><path data-r="band" d="${ribbonPath(0)}" fill="none" stroke="${['#ff4f78', '#a57bff', '#2fc58d', '#ffa726'][c % 4]}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>${STICK}`

// ---------- the friends ----------
interface Skin { tone: Tone; belly?: string; foot: Tone | `#${string}`; head: string; behind?: string; hat: readonly [number, number, number]; tail?: string }
const FACE = line('M-27 -4q9 -13 18 0M9 -4q9 -13 18 0', 6)
const horn = 'M-17 -33C-42 -44 -68 -36 -80 -66C-93 -31 -64 -5 -25 -13Z', ear = 'M-29 -8C-46 -17 -64 -9 -70 5C-56 12 -40 9 -28 2Z'
const SKIN: Record<Exclude<Star, 'kid'>, Skin> = {
  duck: { tone: 'duck', belly: '#fffbe0', foot: '#ff7d3a', hat: [0, -205, 1],
    head: P('M-45 -160A45 45 0 1 1 45 -160A45 45 0 1 1 -45 -160Z', 'duck') + P('M-6 -202C-14 -222 -2 -226 2 -212C8 -226 20 -218 8 -201Z', 'duck', 4) + dot(-18, -168, 6.5) + dot(18, -168, 6.5) + dot(-16, -171, 2.2, '#fff') + dot(20, -171, 2.2, '#fff') + cheeks(32, -152, 7) + P('M-22 -152Q0 -166 22 -152Q26 -140 0 -134Q-26 -140 -22 -152Z', '#ff7d3a', 4) + line('M-20 -148Q0 -142 20 -148', 3),
    tail: P('M30 -62C52 -72 64 -92 72 -84C76 -66 62 -44 36 -42Z', 'duck', 4) },
  cara: { tone: 'hideDark', belly: '#cdb6f2', foot: '#3d2a63', hat: [0, -203, 1],
    head: at(0, -160, P(horn, 'horn') + mirror(P(horn, 'horn')) + P(ear, 'hideDark') + mirror(P(ear, 'hideDark')) + P('M-39 -24C-36 -50 36 -50 39 -24C46 0 36 20 31 34C26 58 -26 58 -31 34C-36 20 -46 0 -39 -24Z', 'hide')) + P('M-9 -202C-18 -216 -4 -219 0 -210C5 -219 18 -215 9 -202C13 -192 -13 -192 -9 -202Z', 'hideDark', 4) + `<ellipse cy="-122" rx="29" ry="19" fill="#efe4ff"/><ellipse cx="-11" cy="-126" rx="3.6" ry="5"/><ellipse cx="11" cy="-126" rx="3.6" ry="5"/>` + cheeks(28, -142) + at(0, -158, FACE) + line('M-13 -115q13 11 26 0', 5) },
  frog: { tone: 'frog', belly: '#f4ffd8', foot: '#2f8a3a', hat: [0, -219, 0.84],
    head: P('M-50 -152C-56 -188 -30 -200 0 -198C30 -200 56 -188 50 -152C40 -118 -40 -118 -50 -152Z', 'frog') + P('M-42 -190A18 18 0 1 1 -9 -196ZM42 -190A18 18 0 1 0 9 -196Z', 'frog') + dot(-26, -202, 8) + dot(26, -202, 8) + dot(-23, -205, 2.6, '#fff') + dot(29, -205, 2.6, '#fff') + cheeks(34, -156) + line('M-26 -156q26 26 52 0', 6) },
  goat: { tone: 'capiz', belly: '#fffdf6', foot: '#5b3a66', hat: [0, -204, 0.62],
    head: at(0, -156, P('M-30 -8C-58 -24 -76 -10 -72 6C-58 14 -42 8 -30 4Z', 'shell') + mirror(P('M-30 -8C-58 -24 -76 -10 -72 6C-58 14 -42 8 -30 4Z', 'shell')) + P('M-10 40L0 66L12 40Z', 'capiz', 4) + P('M-38 -20C-40 -54 40 -54 38 -20C40 10 26 46 0 48C-26 46 -40 10 -38 -20Z', 'capiz') + P('M-31 -26C-56 -44 -58 -78 -38 -92C-42 -70 -30 -56 -13 -45Z', 'horn') + mirror(P('M-31 -26C-56 -44 -58 -78 -38 -92C-42 -70 -30 -56 -13 -45Z', 'horn')) + `<ellipse cy="26" rx="22" ry="16" fill="#ffd9cf"/><ellipse cx="-8" cy="22" rx="3.5" ry="5"/><ellipse cx="8" cy="22" rx="3.5" ry="5"/>` + cheeks(28, 8) + line('M-26 -10q9 -13 18 0M8 -10q9 -13 18 0M-10 33q10 9 20 0', 6)) },
}
const TORSO = 'M-46 -40C-44 -92 -30 -120 0 -120C30 -120 44 -92 46 -40C20 -30 -20 -30 -46 -40Z'
const ARM = 'M-38 -98C-62 -88 -70 -70 -66 -56C-60 -48 -50 -52 -48 -60C-46 -70 -40 -76 -30 -80Z', LEG = 'M-34 -56L-30 0H-8L-6 -48Z'
/** Her own drawing, taken apart so that every part can dance. */
function mine(costume: Costume, photo?: string) {
  const whole = kid(costume, photo), arms = whole.match(/<g class="arm[LR]">.*?<\/g>/g)!, legs = whole.match(/<path d="M-34 6[^>]*>/)![0], other = whole.match(/<g class="legR">(.*?)<\/g>/)![1]!
  let rest = whole.replace(BUTTONS, '').replace(legs, '').replace(/<g class="legR">.*?<\/g>/, ''); for (const a of arms) rest = rest.replace(a, '')
  const down = (s: string) => `<g transform="translate(0 -62)">${s}</g>`, inner = (s: string) => s.replace(/^<g class="arm[LR]">|<\/g>$/g, '')
  // The body ends where the hood or the round head begins.
  const heads = ['M-52 -98', 'M-44 -98A44', 'M-20 -140q-6', 'M-46 -138A20'], cut = Math.min(...heads.map((h) => { const i = rest.indexOf(`d="${h}`); return i < 0 ? rest.length : rest.lastIndexOf('<path', i) }))
  return { legL: down(legs), legR: down(other), armL: down(inner(arms[0]!)), armR: down(inner(arms[1]!)), torso: down(rest.slice(0, cut) + (whole.includes(BUTTONS) ? BUTTONS : '')), head: down(rest.slice(cut)) }
}
const HAT_AT: Record<Costume, readonly [number, number, number]> = { raincoat: [0, -200, 1], farmer: [0, -227, 0.86], firefly: [0, -200, 1], frog: [0, -219, 0.84] }

export interface Who { star: Star; costume: Costume; photo?: string | undefined }
/** A dancer in these clothes. Each part is a group that the dance can turn. */
export function dancer({ star: who, costume, photo }: Who, o: Outfit): string {
  const c = o.c, s = who === 'kid' ? null : SKIN[who], me = s ? null : mine(costume, photo)
  const part = (n: Joint, inner: string) => `<g data-j="${n}">${inner}</g>`
  const boots = o.hand === 'boots', foot = s?.foot ?? '#000'
  const leg = s ? P(LEG, s.tone) + P('M-31 -10H-7L-4 2H-40Q-42 -8 -31 -10Z', foot, 4) : ''
  const legL = (me ? me.legL : leg) + (boots ? BOOT(c) : ''), legR = (me ? me.legR : mirror(leg)) + (boots ? mirror(BOOT(c)) : '')
  const held = o.hand === 'mic' ? part('held', at(58, -58, MIC(c), 1.35)) : o.hand === 'ribbon' ? part('held', at(58, -58, RIBBON(c))) : ''
  const armL = me ? me.armL : P(ARM, s!.tone), armR = (me ? me.armR : mirror(P(ARM, s!.tone)))
  const torso = me ? me.torso : (s!.tail ?? '') + P(TORSO, s!.tone) + (s!.belly ? `<ellipse cy="-70" rx="27" ry="31" fill="${s!.belly}" opacity=".85"/>` : '')
  const [hx, hy, hs] = s ? s.hat : HAT_AT[costume], hat = o.head ? at(hx, hy, HATS[o.head]!(c), hs) : ''
  const front = o.body === 'tutu' ? TUTU(c) : o.body === 'vest' ? VEST(c) : ''
  // Who sings holds the microphone in front of everything.
  const right = part('armR', held + armR)
  return `<g data-j="all">${o.body === 'cape' ? part('body', CAPE(c)) : ''}${part('legL', legL)}${part('legR', legR)}${part('armL', armL)}${torso}${front}${o.body === 'cape' ? CLASP(c) : ''}${o.hand === 'mic' ? '' : right}${part('head', (me ? me.head : s!.head) + hat)}${o.hand === 'mic' ? right : ''}</g>`
}
/** The same dancer standing still, for a small picture. */
export const portrait = (w: Who, o: Outfit) => `<svg viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}" aria-hidden="true">${dancer(w, o)}</svg>`
/** Only the head, for the button that shows who is next. */
export const headOf = (w: Who) => { const s = w.star === 'kid' ? mine(w.costume, w.photo).head : SKIN[w.star].head; return `<svg viewBox="-96 -254 192 168" aria-hidden="true">${s}</svg>` }
/** A pale body, like in a shop: so she sees where a skirt or a cape goes. */
const PALE = '#f3e3cf', shop = (front: string, back = '') => { const limb = P(LEG, PALE, 4) + P(ARM, PALE, 4); return `${back}<circle cy="-152" r="37" fill="${PALE}" stroke="${k}" stroke-width="4"/>${limb}${mirror(limb)}${P(TORSO, PALE, 4)}${front}` }
/** The ribbon of a gymnast, in curls, as it flies. */
const curls = (() => { let d = ''; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * 6.283 * 3.2 - 1.6, r = 13 + 9 * u; d += `${i ? 'L' : 'M'}${(-22 + 104 * u + r * Math.cos(a)).toFixed(1)} ${(-34 + 62 * u + r * Math.sin(a) + 13).toFixed(1)}` } return d })()
/** One thing on the rack, big enough to know at once. */
export function wearPic(w: Wear, c: number): string {
  const v = (x: number, y: number, size: number, h: number, inner: string) => `<svg viewBox="${x} ${y} ${size} ${h}" aria-hidden="true">${inner}</svg>`
  switch (w) {
    case 'crown': return v(-54, -66, 108, 84, HATS.crown!(c))
    case 'party': return v(-44, -80, 88, 100, HATS.party!(c))
    case 'flower': return v(-14, -50, 82, 82, HATS.flower!(c))
    case 'cape': return v(-84, -194, 168, 200, shop(CLASP(c), CAPE(c)))
    case 'tutu': return v(-80, -194, 160, 200, shop(TUTU(c)))
    case 'vest': return v(-70, -194, 140, 200, shop(VEST(c)))
    case 'boots': return v(-52, -46, 104, 56, BOOT(c) + mirror(BOOT(c)))
    case 'ribbon': return v(-62, -56, 176, 128, `<path d="M-50 62L-26 -34" stroke="${k}" stroke-width="15" stroke-linecap="round"/><path d="M-50 62L-26 -34" stroke="#d9a24a" stroke-width="8" stroke-linecap="round"/><path d="${curls}" fill="none" stroke="${k}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="${curls}" fill="none" stroke="${['#ff4f78', '#a57bff', '#2fc58d', '#ffa726'][c % 4]}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`)
    case 'mic': return v(-37, -32, 74, 74, `<g transform="rotate(24 0 4)">${MIC(c)}</g>`)
  }
}
