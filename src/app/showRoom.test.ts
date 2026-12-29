import { expect, it } from 'vitest'
import { STARS } from '../engine/show'
import { least, share, showRoom, wearRoom, type Box } from './showRoom'
const SIZES = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280], [800, 240], [660, 200], [740, 280], [390, 600], [360, 500], [600, 620], [390, 700], [412, 915], [914, 330], [1920, 1080], [768, 1024]] as const
const over = (a: Box, b: Box) => Math.min(Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
const inside = (b: Box, w: number, h: number, what: string) => { expect(b.x, what).toBeGreaterThanOrEqual(0); expect(b.y, what).toBeGreaterThanOrEqual(0); expect(b.x + b.w, what).toBeLessThanOrEqual(w + 0.01); expect(b.y + b.h, what).toBeLessThanOrEqual(h + 0.01) }
/** Back, Menu and Kislap stand where the style sheet puts them. */
const fixed = (r: { w: number; up: boolean; nav: number; kis: number; h: number }, menu: boolean): [string, Box][] => { const { nav, kis, w, h, up } = r; return [['back', { x: 5, y: 3, w: nav, h: nav }], ...(menu ? [['menu', up ? { x: 5 + nav + 5, y: 3, w: nav, h: nav } : { x: 5, y: 3 + nav + 3, w: nav, h: nav }] as [string, Box]] : []), ['hear', up ? { x: w - kis - 5, y: 3, w: kis, h: kis } : { x: 5, y: h - kis - 3, w: kis, h: kis }]] }
for (const [w, h] of SIZES) {
  it(`the stage has room for everybody at ${w} x ${h}`, () => {
    const r = showRoom(w, h), s = least(w, h), all: [string, Box][] = [...STARS.map((x): [string, Box] => [`stage ${x}`, r.stage[x]]), ...STARS.map((x): [string, Box] => [`sand ${x}`, r.sand[x]]), ['booth', r.booth], ['pile', r.pile]]
    for (const [n, b] of all) { expect(b.w, `${n} is wide enough for a finger`).toBeGreaterThanOrEqual(s); expect(b.h, `${n} is high enough`).toBeGreaterThanOrEqual(s) }
    const parts = [...all, ['band', r.band] as [string, Box], ...fixed(r, true)]
    for (const [n, b] of parts) inside(b, w, h, n)
    parts.forEach(([n, a], i) => parts.slice(i + 1).forEach(([m, b]) => expect(over(a, b), `${n} and ${m}`).toBeLessThanOrEqual(0.5)))
    expect(r.k, 'the dancers are big enough to see').toBeGreaterThan(h < 260 || w * h < 200_000 ? 0.24 : 0.34); expect(r.low).toBeGreaterThan(0.24)
  })
  it(`the dressing room fits at ${w} x ${h}`, () => {
    const r = wearRoom(w, h), s = least(w, h), parts: [string, Box][] = [...r.cells.map((b, i): [string, Box] => [`thing ${i + 1}`, b]), ['mirror', r.mirror], ['band', r.band], ...fixed(r, false)]
    expect(r.cells.length).toBeGreaterThanOrEqual(10); for (const b of r.cells) { expect(b.w).toBeGreaterThanOrEqual(s - 0.5); expect(b.h).toBeGreaterThanOrEqual(s - 0.5) }
    for (const [n, b] of parts) inside(b, w, h, n)
    parts.forEach(([n, a], i) => parts.slice(i + 1).forEach(([m, b]) => expect(over(a, b), `${n} and ${m}`).toBeLessThanOrEqual(0.5)))
    expect(r.k, 'the friend in the mirror is the biggest thing').toBeGreaterThan(h < 260 ? 0.4 : 0.5)
  })
}
it('every screen gets a stage and a dressing room, whatever its shape', () => {
  const bad: string[] = []
  for (let w = 300; w <= 2000; w += 20) for (let h = 180; h <= 2000; h += 20) for (const fit of [1, 0.8, 0.5]) {
    if (Math.min(w, h) < 180 || Math.max(w, h) / Math.min(w, h) > 4 || w * h < 90_000) continue
    try {
      const s = least(w, h) * fit, a = showRoom(w, h, fit), b = wearRoom(w, h, fit)
      const boxes = [...STARS.flatMap((x) => [a.stage[x], a.sand[x]]), a.booth, a.pile, a.band, b.mirror, b.band, ...b.cells]
      if (boxes.some((q) => q.x < -0.01 || q.y < -0.01 || q.x + q.w > w + 0.01 || q.y + q.h > h + 0.01)) bad.push(`${w} x ${h} (${fit}): something leaves the screen`)
      if (boxes.some((q) => !(q.w > 0 && q.h > 0)) || !(a.k > 0.1 && a.low > 0.1 && b.k > 0.1)) bad.push(`${w} x ${h} (${fit}): something has no room`)
      if (fit === 1 && w * h > 150_000 && b.cells.some((q) => q.w < Math.min(s, 72) - 0.5 || q.h < Math.min(s, 72) - 0.5)) bad.push(`${w} x ${h}: a thing to wear is too small for a finger`)
    } catch (e) { bad.push(`${w} x ${h} (${fit}): ${(e as Error).message}`) }
  }
  expect(bad.filter((_, i) => i % Math.ceil(bad.length / 12) === 0), `${bad.length} screens`).toEqual([])
})

it.each(SIZES)('words and lanterns lie beside each other, or only the words are there: %i x %i', (w, h) => {
  const { band } = showRoom(w, h), { words, lanterns } = share(band); inside(words, w, h, 'words'); expect(words.w).toBeGreaterThan(lanterns ? 350 : 0)
  if (lanterns) { inside(lanterns, w, h, 'lanterns'); expect(lanterns.x).toBeGreaterThanOrEqual(words.x + words.w + 8); expect(lanterns.w / 5, 'big enough to count').toBeGreaterThan(22) } else expect(band.w).toBeLessThan(600)
})
