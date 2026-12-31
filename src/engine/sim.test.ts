import { describe, expect, it } from 'vitest'
import { begin, random, step, type State, type System } from './sim'

const run = (sys: System, st: State, seconds: number, seed?: number, dt = 0.05) => {
  for (let i = 0; i < Math.round(seconds / dt); i++) st = step(sys, st, dt, seed)
  return st
}
const drum: System = {
  stocks: [{ id: 'drum', min: 0, max: 10, start: 5 }],
  flows: [{ id: 'rain', to: 'drum', rate: 1, control: 'rain' }, { id: 'a', from: 'drum', rate: 1, control: 'a' }, { id: 'b', from: 'drum', rate: 1, control: 'b' }],
}

describe('filling and emptying', () => {
  it('goes up when more comes in, down when more goes out, stays when the same', () => {
    expect(run(drum, begin(drum, { rain: 1 }), 3).stocks.drum).toBeCloseTo(8)
    expect(run(drum, begin(drum, { rain: 1, a: 1, b: 1 }), 3).stocks.drum).toBeCloseTo(2)
    expect(run(drum, begin(drum, { rain: 1, a: 1 }), 3).stocks.drum).toBeCloseTo(5)
    expect(run(drum, begin(drum), 3).stocks.drum).toBeCloseTo(5)
  })
  it('never leaves its limits, and says how much spills', () => {
    const full = run(drum, begin(drum, { rain: 1 }), 30)
    expect(full.stocks.drum).toBe(10)
    expect(full.spill.drum).toBeCloseTo(1)
    const empty = run(drum, begin(drum, { a: 1, b: 1 }), 30)
    expect(empty.stocks.drum).toBeCloseTo(0)
    expect(empty.moved.a).toBeCloseTo(0)
  })
  it('shares fairly when there is not enough', () => {
    const s = run(drum, begin(drum, { rain: 1, a: 1, b: 1 }), 30)
    expect(s.moved.a).toBeCloseTo(0.5)
    expect(s.moved.b).toBeCloseTo(0.5)
  })
  it('joins two stocks without losing anything', () => {
    const two: System = { stocks: [{ id: 'x', min: 0, max: 10, start: 8 }, { id: 'y', min: 0, max: 10, start: 1 }], flows: [{ id: 'p', from: 'x', to: 'y', rate: 1 }] }
    const s = run(two, begin(two), 4)
    expect(s.stocks.x! + s.stocks.y!).toBeCloseTo(9)
    expect(s.stocks.y).toBeCloseTo(5)
  })
})

describe('ready for later stages', () => {
  it('makes a balancing loop settle and a growing loop grow', () => {
    const bal: System = { stocks: [{ id: 'g', min: 0, max: 10, start: 9 }], flows: [{ id: 'in', to: 'g', rate: 1 }, { id: 'out', from: 'g', rate: 2, effects: [{ stock: 'g', low: 0, high: 1 }] }] }
    expect(run(bal, begin(bal), 60).stocks.g).toBeCloseTo(5, 1)
    const grow: System = { stocks: [{ id: 'g', min: 0, max: 100, start: 5 }], flows: [{ id: 'in', to: 'g', rate: 20, effects: [{ stock: 'g', low: 0, high: 1 }] }] }
    const a = run(grow, begin(grow), 5).stocks.g! - 5, b = run(grow, begin(grow), 10).stocks.g! - 5
    expect(b).toBeGreaterThan(a * 2)
  })
  it('makes delayed things arrive late', () => {
    const d: System = { stocks: [{ id: 'x', min: 0, max: 10, start: 0 }], flows: [{ id: 'in', to: 'x', rate: 1, delay: 2 }] }
    expect(run(d, begin(d), 1.8).stocks.x).toBe(0)
    expect(run(d, begin(d), 4).stocks.x).toBeCloseTo(2, 0)
  })
  it('gives the same days for the same seed, and no chance without a seed', () => {
    const c: System = { ...drum, chance: [{ control: 'rain', every: 1, odds: [{ value: 0, weight: 1 }, { value: 1, weight: 1 }] }] }
    const go = (seed?: number) => run(c, begin(c, { rain: 0 }), 9, seed).stocks.drum
    expect(go(4)).toBe(go(4))
    expect(go()).toBe(5)
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(go)).size).toBeGreaterThan(2)
  })
  it('has a steady random generator', () => {
    const r = random(7), q = random(7)
    const v = Array.from({ length: 1000 }, r)
    expect(v).toEqual(Array.from({ length: 1000 }, q))
    expect(v.reduce((a, b) => a + b) / 1000).toBeCloseTo(0.5, 1)
  })
})

describe('a switch: something that is full turns a control on, and off again when it is empty', () => {
  // Grass and a goat, but the engine does not know that: an amount that grows, and something that eats it.
  const sys: System = {
    stocks: [{ id: 'grass', min: 0, max: 1, start: 1 }],
    flows: [{ id: 'grow', to: 'grass', rate: 1, control: 'rain' }, { id: 'eat', from: 'grass', rate: 2, control: 'goat' }],
    switches: [{ control: 'goat', stock: 'grass', needs: 'gate' }],
  }
  const days = (n: number, c: Record<string, number>, grass: number) => { let s = begin(sys, c, { grass }); const out: string[] = []; for (let i = 0; i < n; i++) { s = step(sys, s, 1); out.push(`${s.stocks.grass}${s.controls.goat}`) } return out }
  it('goes around in a circle of four, for ever', () => {
    expect(days(8, { rain: 1, gate: 1, goat: 1 }, 1)).toEqual(['01', '00', '10', '11', '01', '00', '10', '11'])
  })
  it('stops when the gate is closed, on either side', () => {
    expect(days(3, { rain: 1, gate: 0, goat: 1 }, 1)).toEqual(['01', '01', '01'])
    expect(days(3, { rain: 1, gate: 0, goat: 0 }, 0)).toEqual(['10', '10', '10'])
  })
  it('stops without rain, and also when as much grows as is eaten', () => {
    expect(days(4, { rain: 0, gate: 1, goat: 1 }, 1)).toEqual(['01', '00', '00', '00'])
    expect(days(3, { rain: 2, gate: 1, goat: 1 }, 1)).toEqual(['11', '11', '11'])
  })
})
