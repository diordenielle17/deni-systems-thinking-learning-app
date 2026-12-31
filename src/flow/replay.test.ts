import { expect, it } from 'vitest'
import { framesOf, whatMattered, type Frame } from './replay'
const f = (v: number, l = 0, r = 0): Frame => ({ v, l, r })
it('begins just before her last turn, so the faucet and the water agree', () => {
  const all = [f(0.4, 1, 1), f(0.3, 1, 1), f(0.3, 0, 1), f(0.3, 0, 0), f(0.6), f(0.85)]
  expect(whatMattered('up', all)).toEqual([f(0.3, 0, 1), f(0.3), f(0.6), f(0.85)])
})
it('"same" shows a flat line, even if the water moved before', () => {
  const part = whatMattered('same', [f(0.5), f(0.7), f(0.72, 0, 1), f(0.72, 0, 1), f(0.72, 0, 1)])
  expect(new Set(part.map((x) => x.v)).size).toBe(1); expect(part[0]).toEqual(f(0.72))
})
it('begins one turn earlier when the last part is too short to see', () => {
  const all = [f(0.8), f(0.8, 1, 1), f(0.35, 1, 1), f(0.35, 1, 0), f(0.34, 1, 1), f(0.3, 1, 1)]
  const part = whatMattered('down', all); expect(part[0]!.v - part.at(-1)!.v).toBeGreaterThanOrEqual(0.15)
})
it('opens games saved before faucets were kept', () => {
  expect(framesOf({ did: { in: 1, out: 2 }, trace: [0.8, 0.3] })).toEqual([f(0.8, 1, 1), f(0.3, 1, 1)])
  expect(framesOf({})).toHaveLength(2)
  expect(framesOf({ did: { in: 1, out: 1 }, trace: [0.5, 0.5], open: ['x', null] as never })).toEqual([f(0.5, 1), f(0.5, 1)])
})
