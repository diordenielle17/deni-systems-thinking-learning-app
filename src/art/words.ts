// PICTURE WORDS. One idea = one shape, always the same, readable without colour. Each lives in a 100 x 100 box.
import type { Way } from '../levels/types'
import { carabao, flower } from './friends'
import { at, CARD as c, many, star } from './paint'
const drop = (x: number, y: number, k: number) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -14C9 -2 12 4 12 9A12 12 0 1 1 -12 9C-12 4 -9 -2 0 -14Z" fill="${c.water}" stroke="${c.ink}" stroke-width="${3 / k}"/>`
const cup = (l = 20) => `<path d="M26 48V88Q26 94 32 94H68Q74 94 74 88V48" fill="${c.paper}"/><path d="M29 ${92 - l}H71V88Q71 91 68 91H32Q29 91 29 88Z" fill="${c.water}"/><path d="M26 48V88Q26 94 32 94H68Q74 94 74 88V48" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"/>`
const arrow = (d: string, h: string) => `<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="${h}" fill="${c.ink}" stroke="${c.ink}" stroke-width="4" stroke-linejoin="round"/>`
const ball = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="10" fill="${c.pop}" stroke="${c.ink}" stroke-width="4"/>`
export const shape = {
  in: (n = 1) => cup() + (n ? many(n, (i) => drop(n > 1 ? 50 + (i - (n - 1) / 2) * 30 : 50, 18, 1.05)) + `<path d="M50 34v20" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"/><path d="M39 52h22l-11 14z" fill="${c.ink}"/>` : `<path d="M34 10L66 38M66 10L34 38" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/>`),
  out: (n = 1) => `<g transform="translate(-14 -30)">${cup(26)}</g>` + (n ? many(n, (i) => drop(n > 1 ? 74 + (i - (n - 1) / 2) * 24 : 82, n > 1 ? 80 : 74, n > 1 ? 0.76 : 1)) + arrow('M58 40Q78 36 80 46', 'M72 44h17l-8 10z') : `<path d="M64 60L92 88M92 60L64 88" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/>`),
  up: () => `<path d="M4 92C40 90 52 60 66 34Q78 14 96 14V92Z" fill="${c.hill}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/>${ball(52, 46)}` + arrow('M18 58V26', 'M7 28h22L18 11z'),
  down: () => `<path d="M10 92V14H26C38 40 54 82 96 84V92Z" fill="${c.hill}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/>${ball(52, 50)}` + arrow('M82 14V48', 'M71 46h22L82 63z'),
  same: () => `<path d="M20 58V92M80 58V92" stroke="${c.ink}" stroke-width="8" stroke-linecap="round"/><rect x="6" y="44" width="88" height="16" rx="5" fill="${c.hill}" stroke="${c.ink}" stroke-width="6"/>${ball(50, 31)}`,
  spill: () => `<ellipse cx="50" cy="90" rx="47" ry="8" fill="${c.water}" stroke="${c.ink}" stroke-width="4"/><path d="M27 38V82Q27 88 33 88H67Q73 88 73 82V38Z" fill="${c.water}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M14 36Q14 14 50 14Q86 14 86 36V54Q86 62 80 62Q74 62 74 54V44Q74 38 68 38H62Q58 38 58 44Q58 52 52 52Q46 52 46 44Q46 38 40 38H32Q26 38 26 44V60Q26 68 20 68Q14 68 14 60Z" fill="${c.water}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/>`,
  guess: () => `<path d="M22 60C2 58 4 32 22 32C26 8 60 6 66 24C90 18 98 48 80 58C70 70 34 70 22 60Z" fill="${c.paper}" stroke="${c.ink}" stroke-width="6"/><circle cx="26" cy="80" r="7" fill="${c.paper}" stroke="${c.ink}" stroke-width="5"/><circle cx="12" cy="93" r="4" fill="${c.ink}"/><path d="M40 33Q42 22 52 23Q63 26 58 36Q50 40 50 47" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="58" r="4.5" fill="${c.ink}"/>`,
  talk: () => `<path d="M10 20Q10 10 20 10H80Q90 10 90 20V56Q90 66 80 66H46L26 88V66H20Q10 66 10 56Z" fill="${c.paper}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M32 38L45 50L68 26" fill="none" stroke="#1f9a6d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  cloud: () => `<path d="M22 76C-2 74 -2 40 22 38C24 10 58 4 66 26C94 18 108 74 78 76Z" fill="${c.paper}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/>` + drop(34, 88, 0.55) + drop(66, 88, 0.55),
  cup: () => `<path d="M62 56H76Q90 56 90 68Q90 82 72 82" fill="none" stroke="${c.ink}" stroke-width="7"/><path d="M12 46L18 90Q19 95 24 95H60Q65 95 66 90L72 46Z" fill="${c.paper}"/><path d="M15 66L18 90Q19 95 24 95H60Q65 95 66 90L69 66Z" fill="${c.water}"/><path d="M12 46L18 90Q19 95 24 95H60Q65 95 66 90L72 46Z" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M52 18L92 6" stroke="${c.ink}" stroke-width="8" stroke-linecap="round"/><ellipse cx="40" cy="21" rx="17" ry="9" transform="rotate(-16 40 21)" fill="${c.pop}" stroke="${c.ink}" stroke-width="5"/>` + drop(36, 40, 0.5),
  faucet: () => `<path d="M10 50H56Q74 50 74 66V78H56V70Q56 66 50 66H10Z" fill="${c.pop}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M32 50V34" stroke="${c.ink}" stroke-width="8"/><path d="${star(32, 22, 20, 9)}" fill="#ef3358" stroke="${c.ink}" stroke-width="4" stroke-linejoin="round"/>` + drop(65, 92, 0.6),
}
/** The same in and out shapes without a drop, for cookies, ducks and other things. */
export const goesIn = () => cup() + `<path d="M50 8v40" stroke="${c.ink}" stroke-width="8" stroke-linecap="round"/><path d="M36 46h28l-14 18z" fill="${c.ink}"/>`
export const goesOut = () => `<g transform="translate(-14 -30)">${cup(26)}</g>` + arrow('M56 44Q80 42 82 66', 'M71 64h22l-11 15z')
export type Shape = keyof typeof shape
export const svg = (inner: string, box = '0 0 100 100') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`
export const pic = (s: Shape, n?: number) => svg(s === 'in' || s === 'out' ? shape[s](n) : shape[s]())
const mid = `<path d="M8 50h20" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/><path d="M24 36l22 14l-22 14z" fill="${c.ink}"/>`

/** "What makes it go this way?" */
export const whyPic = (w: Way) => pic('guess') + svg(mid, '0 0 50 100') + pic(w)

/** One of her ways, from its key "rain-left-right". It also shows who gets the water, so no two ways look alike. */
export const wayPic = (key: string) => {
  const [rain = 0, left = 0, right = 0] = key.split('-').map(Number)
  const to = (who: string) => svg(shape.out(1) + who, '0 0 150 100')
  return pic('in', rain) + (left ? to(at(118, 46, carabao(), 0.19)) : '') + (right ? to(at(117, 48, flower(), 0.27)) : '') + (left + right ? '' : pic('out', 0)) + svg(mid, '0 0 50 100') + pic('same')
}
