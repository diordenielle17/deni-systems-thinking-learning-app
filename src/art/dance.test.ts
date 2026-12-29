import { expect, it } from 'vitest'
import { RACK, SLOTS, STARS, type Outfit } from '../engine/show'
import { bow, dance, dangle, giggle, REST, trick, TRICKS, waits, type Pose } from './dance'
const outfits: Outfit[] = [undefined, ...RACK.head].flatMap((head) => [undefined, ...RACK.body].flatMap((body) => [undefined, ...RACK.hand].map((hand) => ({ c: 0, ...(head && { head }), ...(body && { body }), ...(hand && { hand }) }))))
const fine = (p: Pose, what: string) => { for (const [k, v] of Object.entries(p)) expect(Number.isFinite(v), `${what} ${k}`).toBe(true); expect(p.air, what).toBeGreaterThanOrEqual(-0.01); expect(p.air, `${what} stays in the picture`).toBeLessThanOrEqual(92); expect(Math.abs(p.x), what).toBeLessThanOrEqual(26); expect(p.sy, what).toBeGreaterThan(0.6); expect(p.sy, what).toBeLessThan(1.2) }

for (const who of STARS) it(`${who} can dance in all 64 sets of clothes, at every moment`, () => { expect(outfits).toHaveLength(64); for (const o of outfits) for (let b = 0; b < 8; b += 0.37) { fine(dance(who, o, b), `${who} ${JSON.stringify(o)}`); fine(dance(who, o, b, (b % 1.5) / 1.5), who); fine(waits(who, o, b, true), who) } })
it('everything they wear changes the dance, so dressing up is something to try', () => {
  const at = (o: Outfit, solo: number) => Array.from({ length: 24 }, (_, i) => dance('kid', o, i * 0.21, solo)), far = (a: Pose[], b: Pose[]) => Math.max(...a.flatMap((p, i) => (Object.keys(p) as (keyof Pose)[]).map((k) => Math.abs(p[k] - b[i]![k]) * (k === 'sx' || k === 'sy' ? 60 : 1))))
  for (const slot of SLOTS) for (const w of RACK[slot]) expect(far(at({ c: 0, [slot]: w }, 0.4), at({ c: 0 }, 0.4)), w).toBeGreaterThan(8)
})
it('whoever turns around is slim from the side, but never as thin as a line', () => {
  for (const who of STARS) for (const body of [undefined, ...RACK.body]) for (let u = 0; u <= 1; u += 0.005) expect(Math.abs(dance(who, { c: 0, ...(body ? { body } : {}) }, 1 + u, u).sx), `${who} ${body} ${u}`).toBeGreaterThan(0.2)
  for (let k = 0; k < TRICKS; k++) for (let u = 0; u <= 1; u += 0.005) expect(Math.abs(trick(k, u).sx), `trick ${k} ${u}`).toBeGreaterThan(0.2)
})
it('no two friends dance the same way', () => { const seen = STARS.map((w) => JSON.stringify([0.2, 0.5, 1.3].map((b) => dance(w, { c: 0 }, b)))); expect(new Set(seen).size).toBe(5) })
it('a trick starts and ends standing, so nothing jumps', () => { for (let k = 0; k < TRICKS; k++) for (const u of [0, 1]) { const p = trick(k, u); expect(p.air, `${k}`).toBeCloseTo(0, 5); expect(Math.abs(p.rot % 360), `${k}`).toBeCloseTo(0, 5); expect(p.sx, `${k}`).toBeCloseTo(1, 5); expect(p.sy).toBeCloseTo(1, 5) } })
it('with less motion nobody flips, spins or shakes', () => { for (const who of STARS) for (const o of outfits) for (let b = 0; b < 4; b += 0.31) for (const p of [dance(who, o, b, 0.5, true), waits(who, o, b, true, true), trick(1, b / 4, true), giggle(b, 1, true), dangle(b, 0, true)]) { expect(p.sx).toBe(1); if (p.rot !== 84) expect(p.rot).toBe(0); expect(p.air).toBeLessThanOrEqual(14) } })
it('a bow comes back up', () => { expect(bow(0)).toEqual({ ...REST, armR: -0, armL: 0 }); fine(bow(1), 'bow') })
