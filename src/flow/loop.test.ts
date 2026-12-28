import { describe, expect, it } from 'vitest'
import { random } from '../engine/sim'
import { ch4 } from '../levels/ch4'
import { tales } from '../levels/tales'
import { after, causeOf, hillAt, keyOf, makeLoopPlan, MOMENTS, momentOf, newDay, still } from './loop'
import { grade, move, PARTS, question, start, STEPS, type Run } from './run'

type Chooser = (run: Run, open: number[], r: () => number) => number
function play(seed: number, choose: Chooser): Run {
  const r = random(seed ^ 0x9e3779b9); let run = start(ch4, seed, [])
  for (let i = 0; run.step !== 'home'; i++) {
    if (i > 200) throw new Error(`dead end at ${run.step}, seed ${seed}`)
    const q = question(ch4, run)
    if (q && !run.tried.includes(q.right)) run = move(ch4, run, { do: 'answer', card: choose(run, [0, 1, 2].filter((c) => !run.tried.includes(c)), r) })
    else if (run.step === 'yours' && run.ways.length < 3) run = move(ch4, run, { do: 'way', key: ch4.help[Math.floor(r() * ch4.help.length)]! })
    else run = move(ch4, run, run.step === 'try' ? { do: 'did' } : { do: 'next' })
  }
  return run
}
const any: Chooser = (_, open, r) => open[Math.floor(r() * open.length)]!
const seeds = Array.from({ length: 600 }, (_, i) => i + 1), plans = seeds.map((s) => makeLoopPlan(ch4, s, []))

describe('the hill', () => {
  it('each moment makes the next one, and the last one makes the first one again', () => {
    for (const m of MOMENTS) { const s = newDay(ch4, hillAt(ch4, m)); expect(momentOf(s), `after ${m}`).toBe(after(m)) }
    expect(after(3)).toBe(0)
  })
  it('stops at each moment for exactly one reason, and the secret is the one where both stay', () => {
    const at = (m: 0 | 1 | 2 | 3, gate: number, rain: number) => { const s = hillAt(ch4, m, { gate, rain }); return still(ch4, s) ? keyOf(s) : '' }
    expect([at(1, 0, 1), at(3, 0, 1), at(2, 1, 0), at(0, 1, 2)]).toEqual(['1', '3', '2', '0'])
    for (const m of MOMENTS) expect(at(m, 1, 1), 'an open gate and some rain: the circle goes on').toBe('')
    expect(ch4.secret).toBe('0'); expect(ch4.waysToFind).toBe(3)
  })
})

describe('the questions', () => {
  it('what comes next: the three other moments, and exactly one is right', () => {
    for (const p of plans) for (const q of [...p.guesses, p.happen]) { expect(new Set(q.choices).size).toBe(3); expect(q.choices).not.toContain(q.from); expect(q.choices[q.right]).toBe(after(q.from)) }
  })
  it('the two guesses follow each other, one day after the other', () => { for (const p of plans) expect(p.guesses[1]!.from).toBe(after(p.guesses[0]!.from)) })
  it('the new place always asks what the end does to the start, and the start is another moment each time', () => {
    for (const p of plans) expect(p.happen.choices[p.happen.right]).toBe(p.start)
    expect(new Set(plans.map((p) => p.start)).size).toBe(4)
  })
  it('what helps: the thing that makes the next moment, never the one she has already used', () => {
    for (const p of plans) { const t = tales[p.story]!, q = p.change; expect(q.choices[q.right]).toBe(q.stuck === 1 ? t.things.help : t.things.again); expect([...q.choices].sort()).toEqual(Object.values(t.things).sort()); expect(new Set(q.choices).size).toBe(3) }
    expect(new Set(plans.map((p) => p.change.stuck)).size).toBe(2)
  })
  it('the picture that shows why really makes it happen, and the other two do not', () => {
    for (const m of ch4.missions) for (const c of [m.cause, ...m.notCause]) { const { moment, gate } = causeOf(c), s = newDay(ch4, hillAt(ch4, moment, { gate })); expect(momentOf(s) === m.goal, `${m.id}: ${c}`).toBe(c === m.cause) }
  })
  it('every mission starts where a closed gate stops the circle, and an open gate solves it', () => {
    for (const m of ch4.missions) {
      let s = hillAt(ch4, m.start, { gate: 0 }); for (let i = 0; i < 3; i++) s = newDay(ch4, s)
      expect(still(ch4, s)).toBe(true); expect(momentOf(s)).not.toBe(m.goal)
      s = { ...s, controls: { ...s.controls, gate: 1 } }; let n = 0; while (momentOf(s) !== m.goal && n < 5) { s = newDay(ch4, s); n++ } expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(4)
    }
    expect(new Set(plans.map((p) => p.mission.id)).size).toBe(ch4.missions.length)
  })
})

describe('luck and shortcuts do not count as understanding', () => {
  const share = (c: Chooser) => seeds.filter((s) => grade(play(s, c)) === 'alone').length / seeds.length
  it('every play can be finished, and fewer than 1 in 5 random players get "alone"', () => { expect(share(any)).toBeLessThan(0.2) })
  it('always the same card, or always the same kind of picture, is not enough', () => {
    for (const c of [0, 1, 2]) expect(share((run, open) => (open.includes(c) && !run.tried.length ? c : open[0]!)), `card ${c}`).toBeLessThan(0.2)
    for (const m of MOMENTS) expect(share((run, open, r) => { if (run.step !== 'happen') return any(run, open, r); const i = makeLoopPlan(ch4, run.seed, run.used).happen.choices.indexOf(m); return open.includes(i) ? i : open[0]! }), `moment ${m}`).toBeLessThan(0.2)
  })
  it('uses the same steps and the same five levels as the water drum', () => { expect(PARTS.flat()).toEqual([...STEPS]) })
})
