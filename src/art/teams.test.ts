// The bakery and the other places as pictures: the arrows say who needs whom, and nothing lies on top of anything.
import { describe, expect, it } from 'vitest'
import { ch1 } from '../levels/ch1'
import { crews } from '../levels/crews'
import { ARROWS, arrowLine, BAKERY_PLACES, bakeryHits, DISC, partArt, PARTS, SIZE, stopsPic, type PartId } from './bakery'
import { CREW_PLACES, CREW_SIZE, crewArt, crewGap, crewHits, crewLine, crewScene, crewSign, crewStops } from './crew'
import { LANTERN } from './ring'
import { ARROW } from './scenes'

type Pt = readonly [number, number]
const steps = ([a, b]: readonly Pt[]) => Array.from({ length: 41 }, (_, j): Pt => [a![0] + ((b![0] - a![0]) * j) / 40, a![1] + ((b![1] - a![1]) * j) / 40])
const long = ([a, b]: readonly Pt[]) => Math.hypot(b![0] - a![0], b![1] - a![1])

it('no letter or sign is typed in a picture: Kislap reads only the words', () => { for (const h of [stopsPic, crewStops, crewGap, crewSign('ride', 'gap'), ...Object.values(crews).map((c) => crewScene(c.id, [...c.chain, ...c.free].map((m) => m.id), 'raincoat'))]) expect(h).not.toContain('<text') })
it('there is an arrow for everything a thing needs, and no other', () => { expect(ARROWS.map(([a, b]) => `${b}<${a}`).sort()).toEqual(Object.entries(ch1.web).flatMap(([id, needs]) => needs.map((n) => `${id}<${n}`)).sort()) })
describe.each(BAKERY_PLACES.map((p) => [p.name, p] as const))('the bakery: %s', (_, p) => {
  it('the arrows are straight, long enough to read, and touch no picture and no other arrow', () => {
    const half = (ARROW.head * SIZE) / 2
    for (const [a, b] of ARROWS) {
      const l = arrowLine(p, a, b); expect(l).toHaveLength(2); expect(long(l), `${a}-${b}`).toBeGreaterThan(ARROW.point * SIZE * 1.9)
      for (const id of [...PARTS, 'kid' as const]) for (const [x, y] of steps(l)) expect(Math.hypot(x - p.at[id][0], y - p.at[id][1]), `${a}-${b} beside ${id}`).toBeGreaterThan((id === a || id === b ? DISC + 4 : DISC + half) - 0.01)
      for (const [c, d] of ARROWS) if (a !== c || b !== d) for (const q of steps(l)) for (const w of steps(arrowLine(p, c, d))) expect(Math.hypot(q[0] - w[0], q[1] - w[1]), `${a}-${b} and ${c}-${d}`).toBeGreaterThan(half * 2)
    }
  })
  it('air between all pictures, and every one inside the view', () => {
    const at = Object.entries(p.at); for (const [i, [a, [x, y]]] of at.entries()) for (const [b, [u, v]] of at.slice(i + 1)) expect(Math.hypot(x - u, y - v) - 2 * DISC, `${a} and ${b}`).toBeGreaterThan(80)
    for (const [id, [x, y]] of at) for (const v of id === 'wood' ? [p.wide] : [p.view, p.wide]) { expect(x - DISC, id).toBeGreaterThanOrEqual(v.x); expect(x + DISC, id).toBeLessThanOrEqual(v.x + v.w); expect(y - DISC, id).toBeGreaterThanOrEqual(v.y); expect(y + DISC, id).toBeLessThanOrEqual(v.y + v.h) }
  })
  it('the touch areas never share a place, and the wood is there only when it may be touched', () => {
    for (const wooded of [false, true]) { const h = bakeryHits(p, wooded); expect(h.some(([id]) => id === 'wood')).toBe(wooded); for (const [i, a] of h.entries()) for (const b of h.slice(i + 1)) expect(a[2] < b[2] + b[4] && b[2] < a[2] + a[4] && a[3] < b[3] + b[5] && b[3] < a[3] + a[5], `${a[0]} and ${b[0]}`).toBe(false) }
  })
})
describe.each(CREW_PLACES.map((p) => [p.name, p] as const))('the other places: %s', (_, p) => {
  const box = ([x, y]: readonly number[]) => [x! - LANTERN.w / 2, y! - LANTERN.h / 2, LANTERN.w, LANTERN.h] as const
  it('an arrow from one lantern to the next, in the air between them', () => { for (const i of [0, 1]) { const l = crewLine(p, i); expect(long(l)).toBeGreaterThan(ARROW.point * CREW_SIZE * 2); for (const a of p.at) { const [x, y, w, h] = box(a); for (const [u, v] of steps(l)) expect(u > x - 4 && u < x + w + 4 && v > y - 4 && v < y + h + 4).toBe(false) } } })
  it('the sign fits between the two, over nobody', () => { const r = 68 * p.sign; for (const a of p.at) { const [x, y, w, h] = box(a), dx = Math.max(x - p.gap[0], 0, p.gap[0] - x - w), dy = Math.max(y - p.gap[1], 0, p.gap[1] - y - h); expect(Math.hypot(dx, dy)).toBeGreaterThan(r - 14) } })
  it('all lanterns and she herself stand inside the view, with air, and can be touched one by one', () => {
    const v = p.view, all = [...p.at.map(box), [p.kid[0] - 80 * p.kid[2], p.kid[1] - 176 * p.kid[2], 160 * p.kid[2], 176 * p.kid[2]] as const]
    for (const [i, [x, y, w, h]] of all.entries()) { expect(x).toBeGreaterThanOrEqual(v.x); expect(y).toBeGreaterThanOrEqual(v.y); expect(x + w).toBeLessThanOrEqual(v.x + v.w); expect(y + h).toBeLessThanOrEqual(v.y + v.h + 8); for (const [u, t, m, n] of all.slice(i + 1)) expect(x < u + m + 20 && u < x + w + 20 && y < t + n + 20 && t < y + h + 20, `${i}`).toBe(false) }
    const hits = crewHits(p); for (const [i, a] of hits.entries()) for (const b of hits.slice(i + 1)) expect(a[2] < b[2] + b[4] && b[2] < a[2] + a[4] && a[3] < b[3] + b[5] && b[3] < a[3] + a[5]).toBe(false)
  })
})
it('everything has its own picture, and each part looks different when it stops', () => {
  const all = Object.values(crews).flatMap((c) => [...c.chain, ...c.free].map((m) => crewArt(c.id, m.id)).concat(crewArt(c.id, c.help), crewArt(c.id, c.odd))); expect(new Set(all).size).toBe(all.length)
  expect(new Set(PARTS.map((id: PartId) => partArt(id))).size).toBe(PARTS.length)
  for (const m of ch1.made as PartId[]) expect(partArt(m, false), m).not.toBe(partArt(m))
  for (const c of Object.values(crews)) { const s = crewScene(c.id, [...c.chain, ...c.free].map((m) => m.id), 'frog'); expect(s.match(/data-m="/g)).toHaveLength(5); for (const w of ['gap', c.help, c.odd, c.chain[0].id]) expect(crewSign(c.id, w)).toContain('<circle') }
})
