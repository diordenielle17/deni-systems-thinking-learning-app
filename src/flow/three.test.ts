// Level 5: three ways first, then the end. And whatever she has done so far, doing what Kislap points at brings her there.
import { describe, expect, it } from 'vitest'
import { random } from '../engine/sim'
import { levels } from '../levels'
import { ch3b } from '../levels/ch3b'
import { ch4 } from '../levels/ch4'
import { helpHill, hillAt, keyOf, MOMENTS, newDay, still } from './loop'
import { helpDrum } from './plan'
import { enough, move, start, type Run } from './run'
import { stopped } from './team'

describe('level 5 ends only after three ways', () => {
  for (const level of levels) {
    const at = (ways: string[]): Run => ({ ...start(level, 7, []), step: 'yours', ways })
    it(`${level.name}: "go on" does nothing before that`, () => {
      for (const n of [0, 1, 2]) { const r = at(level.help.slice(0, n)); expect(enough(level, r)).toBe(false); expect(move(level, r, { do: 'next' })).toBe(r) }
      const r = at(level.help.slice(0, 3)); expect(enough(level, r)).toBe(true); expect(move(level, r, { do: 'next' }).step).toBe('home')
    })
    it(`${level.name}: the same way twice is one way`, () => { let r = at([]); for (let i = 0; i < 5; i++) r = move(level, r, { do: 'way', key: level.help[0]! }); expect(r.ways).toEqual([level.help[0]]); expect(move(level, r, { do: 'next' })).toBe(r) })
    it(`${level.name}: Kislap knows more ways than she needs, and keeps the secret for last`, () => { expect(new Set(level.help).size).toBe(level.help.length); expect(level.help.length).toBeGreaterThan(level.waysToFind); expect(level.help.at(-1)).toBe(level.secret) })
  }
  it('every way that Kislap knows really does it', () => {
    for (const l of levels) for (const key of l.help) {
      if (l.kind === 'team') { if (key !== l.secret) expect(stopped(l, key), key).toContain('cookies') }
      else if (l.kind === 'drum') { const [rain, left, right] = key.split('-').map(Number); expect(rain).toBe(left! + right!) }
      else expect(MOMENTS.map(String)).toContain(key)
    }
  })
})

describe('nobody stays stuck', () => {
  it('on the hill: from every situation, and with every way she may know', () => {
    const known = [[], ['0'], ['1'], ['2'], ['3'], ['0', '1'], ['0', '2'], ['0', '3'], ['1', '2'], ['1', '3'], ['2', '3']]
    for (const m of MOMENTS) for (const gate of [0, 1]) for (const rain of [0, 1, 2]) for (const ways of known) {
      let s = hillAt(ch4, m, { gate, rain }); const have = [...ways]
      for (let i = 0; have.length < 3; i++) {
        if (i > 30) throw new Error(`stuck at ${m} ${gate} ${rain}, knows ${ways}`)
        const who = helpHill(ch4, s, have)
        if (who === 'gate') s = { ...s, controls: { ...s.controls, gate: s.controls.gate ? 0 : 1 } }
        else if (who === 'cloud') s = { ...s, controls: { ...s.controls, rain: (s.controls.rain! + 1) % 3 } }
        else if (still(ch4, s)) { if (!have.includes(keyOf(s))) have.push(keyOf(s)); s = hillAt(ch4, 0) } else s = newDay(ch4, s)
      }
    }
  })
  it('on the hill: what she has changed is tried before anything else is asked, unless it can bring nothing new', () => {
    const at = (gate: number, rain: number, ...ways: string[]) => helpHill(ch4, hillAt(ch4, 0, { gate, rain }), ways)
    expect(at(1, 1), 'nothing is changed yet, so the sun would change nothing').toBe('gate')
    expect([at(0, 1), at(1, 2), at(1, 0)]).toEqual(['sun', 'sun', 'sun'])
    expect([at(0, 1, '1'), at(1, 2, '0'), at(1, 0, '2')], 'she knows these already').not.toContain('sun')
  })
  it('at the drum: from every setting, and with every way she may know', () => {
    for (let seed = 1; seed < 200; seed++) {
      const r = random(seed * 7919), now = { rain: Math.floor(r() * 3), left: Math.floor(r() * 2), right: Math.floor(r() * 2) }, have = ch3b.help.filter(() => r() < 0.4).slice(0, 2)
      for (let i = 0; have.length < 3; i++) {
        if (i > 20) throw new Error(`stuck, seed ${seed}`)
        const who = helpDrum(ch3b, now, have); if (who === null) { have.push(`${now.rain}-${now.left}-${now.right}`); expect(ch3b.help).toContain(have.at(-1)); continue }
        if (who === 'rain') now.rain = (now.rain + 1) % 3; else now[who] = now[who] ? 0 : 1
      }
      expect(new Set(have).size).toBe(3)
    }
  })
})
