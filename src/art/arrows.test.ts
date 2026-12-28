// The arrows that explain: plain, straight, and never on top of something she has to see.
import { describe, expect, it } from 'vitest'
import { DRUM_PLACES, spouts, type DrumPlace } from './places'
import { ARROW, arrowPoints, DRUM, drumScene, lines, STREAMS, waterY } from './scenes'
import { flows, pic } from './words'

type Pt = readonly [number, number]
const steps = (ps: readonly Pt[]) => ps.slice(1).flatMap((b, i) => { const a = ps[i]!; return Array.from({ length: 41 }, (_, j): Pt => [a[0] + ((b[0] - a[0]) * j) / 40, a[1] + ((b[1] - a[1]) * j) / 40]) })
const inBox = ([x, y]: Pt, [bx, by, w, h]: readonly number[], m: number) => x > bx! - m && x < bx! + w! + m && y > by! - m && y < by! + h! + m
/** Things with a face, and the stars she touches. */
const keepClear = (p: DrumPlace): Record<string, number[]> => {
  const [kx, ky, s] = p.kid
  return { 'her and her wings': [kx - 78 * s, ky - 170 * s, 156 * s, 170 * s], 'cloud 1': [p.clouds[0][0] - 82, p.clouds[0][1] - 44, 160, 64], 'cloud 2': [p.clouds[1][0] - 82, p.clouds[1][1] - 44, 160, 64], 'left star': [558 - 44, 474 - 48, 88, 84], 'right star': [1042 - 44, 474 - 48, 88, 84], 'carabao face': [326 + p.cara[0], 470 + p.cara[1], 172, 180], 'flower face': [1060 + p.flor[0], 412 + p.flor[1], 156, 156] }
}
describe.each(DRUM_PLACES.map((p) => [p.name, p] as const))('arrows when the screen is %s', (_, p) => {
  const ways = arrowPoints(p), half = ARROW.head / 2
  it.each(Object.keys(ways) as (keyof typeof ways)[])('%s covers no face, no cloud and no star', (id) => {
    for (const [name, box] of Object.entries(keepClear(p))) { const hit = steps(ways[id]).find((q) => inBox(q, box, ARROW.body / 2)); expect(hit, `${id} over ${name}`).toBeUndefined() }
    const tip = ways[id].at(-1)!; for (const [name, box] of Object.entries(keepClear(p))) expect(inBox(tip, box, half - 6), `the head of ${id} over ${name}`).toBe(false)
  })
  it('rain: one straight line each, side by side, from under the cloud to inside the drum', () => {
    const a = ways['t-rain1'], b = ways['t-rain2']; expect(a).toHaveLength(2); expect(b).toHaveLength(2)
    const slant = ([s, e]: readonly Pt[]) => (Math.atan2(e![0] - s![0], e![1] - s![1]) * 180) / Math.PI
    expect(Math.abs(slant(a) - slant(b)), 'they lean the same way').toBeLessThan(4); expect(Math.abs(slant(a))).toBeLessThan(32)
    for (const [w, c] of [[a, p.clouds[0]], [b, p.clouds[1]]] as const) { expect(Math.abs(w[0]![0] - c[0]), 'under its own cloud').toBeLessThan(62); expect(w[1]![0]).toBeGreaterThan(690 + half - 8); expect(w[1]![0]).toBeLessThan(910 - half + 8); expect(w[1]![1], 'its point is in the drum').toBeGreaterThan(330) }
    expect(b[1]![0] - a[1]![0], 'room between them').toBeGreaterThan(ARROW.head + 30)
  })
  it('faucet: out of its own mouth, straight down to the one who drinks', () => {
    const [l, r] = spouts(p)
    for (const [id, x] of [['t-left', l], ['t-right', r]] as const) { const w = ways[id]; expect(w).toHaveLength(2); expect([w[0][0], w[1][0]], 'in the middle of the mouth, straight down').toEqual([x, x]); expect(w[0][1], 'it comes out of the mouth').toBeLessThan(594) }
    expect(ways['t-left'][1][1] - p.cara[1], 'its point is at the water of the tub').toBeCloseTo(702, 0); expect(ways['t-right'][1][1] - p.flor[1], 'its point is at the pot').toBeCloseTo(702, 0)
  })
  it('rain: the arrows go in beside the duck, not over it, until the drum is nearly full', () => {
    const top = waterY(0.8), duck = [DRUM.duckX - 52, top - 72, 104, 76]
    for (const id of ['t-rain1', 't-rain2'] as const) expect(steps(ways[id]).filter((q) => inBox(q, duck, 6)), id).toEqual([])
  })
  it('every arrow shows more than its head', () => { for (const [id, [f, t]] of Object.entries(ways)) expect(Math.hypot(t[0] - f[0], t[1] - Math.max(f[1], id.includes('rain') ? 0 : 594)), id).toBeGreaterThan(ARROW.point * 1.5) })
})

// She said it herself: one open faucet is clearly "one out", but a raining cloud did not look like "one in".
describe('one cloud is one in, as one faucet is one out', () => {
  const scene = drumScene('raincoat')
  const strokes = (start: string) => { const i = scene.indexOf(start); expect(i, start).toBeGreaterThan(0); return [...scene.slice(i, scene.indexOf('</g>', i)).matchAll(/<path[^>]*>/g)].map(([t]) => t.replace(/ d="[^"]*"/, '')) }
  it('each cloud pours one stream, drawn just like the stream of a faucet', () => {
    expect(strokes('class="streamL"')).toHaveLength(2)
    for (const r of ['data-p="rain-1"', 'data-p="rain-2"', 'class="streamR"']) expect(strokes(r), r).toEqual(strokes('class="streamL"'))
    expect(scene, 'no loose drops to count').not.toContain('class="drop"')
  })
  it.each(DRUM_PLACES.map((p) => [p.name, p] as const))('%s: it starts in its own cloud and ends in the water', (_, p) => {
    const l = lines(p)
    for (const [id, c] of [['rain-1', p.clouds[0]], ['rain-2', p.clouds[1]]] as const) {
      const n = l[id].match(/-?[\d.]+/g)!.map(Number), end = l[id].match(/ (-?[\d.]+) (-?[\d.]+)V([\d.]+)$/)!
      expect(Math.abs(n[0]! - c[0]), 'under its own cloud').toBeLessThan(62); expect(n[1]! - c[1], 'it comes out of the cloud').toBeLessThan(40)
      expect(Number(end[1])).toBeGreaterThan(700); expect(Number(end[1])).toBeLessThan(900); expect(Number(end[3]), 'down to the bottom of the drum').toBeGreaterThan(560)
    }
  })
  it('both streams fall clear of the duck and of the edge of the window', () => {
    const half = 12, [l, r] = STREAMS; expect(l - half).toBeGreaterThanOrEqual(696); expect(r + half).toBeLessThanOrEqual(905)
    expect(DRUM.duckX - 70 - (l + half), 'its tail').toBeGreaterThan(4); expect(r - half - (DRUM.duckX + 70), 'its beak').toBeGreaterThan(4)
  })
  it('what spills is drops over the edge, never another stream: that would look like more water going out', () => {
    const i = scene.indexOf('class="spill"'), spill = scene.slice(i, scene.indexOf('data-g="kid"', i)); expect(i).toBeGreaterThan(0); expect(spill).toContain('class="splash"'); expect(spill).not.toContain('class="flow"')
    expect(pic('spill')).toContain('data-splash')
  })
  it.each(DRUM_PLACES.map((p) => [p.name, p] as const))('%s: the second stream leaves air beside her wings', (_, p) => {
    const [kx, ky, k] = p.kid, [a, b] = lines(p)['rain-2'].split('L').map((x) => x.match(/-?[\d.]+/g)!.map(Number)) as [number[], number[]], y = Math.min(ky, b[1]!), x = a[0]! + ((b[0]! - a[0]!) * (y - a[2]!)) / (b[1]! - a[2]!)
    if (kx > 1000) return // she stands on the raft, far away
    expect(kx - 78 * k - (x + 12)).toBeGreaterThan(18)
  })
  it('the picture words count the same way', () => {
    const count = (html: string, w: string) => html.split(w).length - 1
    for (const n of [1, 2]) expect(count(pic('in', n), 'data-in'), `${n} in`).toBe(n)
    expect(count(pic('in', 0), 'data-in')).toBe(0)
    for (const n of [0, 1, 2]) expect(count(flows(n, 1, 1), 'data-in'), `${n} in, over the drum`).toBe(n)
  })
})
