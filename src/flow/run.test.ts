import { describe, expect, it } from 'vitest'
import { begin, random, step } from '../engine/sim'
import { ch3b } from '../levels/ch3b'
import { stories } from '../levels/stories'
import { wayOf, type Flows, type Way } from '../levels/types'
import { askWhy, freshStory, HAVE, PAIRS, WAYS } from './plan'
import { answered, grade, move, PARTS, planOf, question, start, STEPS, type Run } from './run'

type Chooser = (run: Run, open: number[], r: () => number) => number
function play(seed: number, choose: Chooser) {
  const r = random(seed * 31 + 5)
  let run = start(ch3b, seed, []), moves = 0
  while (run.step !== 'home') {
    if (++moves > 200) throw new Error(`dead end at ${run.step}, seed ${seed}`)
    const q = question(ch3b, run)
    if (q && !answered(ch3b, run)) run = move(ch3b, run, { do: 'answer', card: choose(run, [0, 1, 2].filter((c) => !run.tried.includes(c)), r) })
    else if (run.step === 'try') { const f = { in: planOf(ch3b, run).mission.rain, out: Math.floor(r() * 3) }; run = move(ch3b, run, { do: 'did', flows: f, trace: [0.5, 0.5] }) }
    else if (run.step === 'yours' && run.ways.length < 3) run = move(ch3b, run, { do: 'way', key: ch3b.help[Math.floor(r() * 4)]! })
    else run = move(ch3b, run, { do: 'next' })
  }
  return run
}
const share = (choose: Chooser, n = 2000) => Array.from({ length: n }, (_, i) => grade(play(i + 1, choose))).filter((g) => g === 'alone').length / n
const any: Chooser = (_, open, r) => open[Math.floor(r() * open.length)]!

describe('every play can be finished', () => {
  it('random players always reach the end, with every step in order', () => {
    for (let s = 1; s <= 200; s++) expect(play(s, any).step).toBe('home')
    expect(STEPS[0]).toBe('why')
  })
  it('cannot skip a question or the hands-on part', () => {
    const run: Run = { ...start(ch3b, 3, []), step: 'happen' }
    expect(move(ch3b, run, { do: 'next' })).toBe(run)
    const t: Run = { ...run, step: 'try' }
    expect(move(ch3b, t, { do: 'next' })).toBe(t)
  })
})

describe('luck and shortcuts do not count as understanding', () => {
  it('fewer than 1 in 5 of 200 random players get "alone"', () => {
    const alone = Array.from({ length: 200 }, (_, i) => grade(play(i + 1, any))).filter((g) => g === 'alone').length
    expect(alone).toBeLessThan(40)
  })
  it('random players match pure luck (about 1 in 9)', () => { const s = share(any); expect(s).toBeGreaterThan(0.08); expect(s).toBeLessThan(0.15) })
  const lazy: Record<string, Chooser> = {
    'always the first card': (_, open) => open[0]!,
    'always the last card': (_, open) => open.at(-1)!,
    'something goes in, so it goes up; most in is best': (run, open) => {
      const p = planOf(ch3b, run)
      if (run.step === 'change') return open.reduce((a, b) => (p.change.choices[b]!.in > p.change.choices[a]!.in ? b : a))
      const c = run.step === 'happen' ? p.happen.choices.indexOf('up') : open[0]!
      return open.includes(c) ? c : open[0]!
    },
    'always "same", then the fewest things': (run, open) => {
      const p = planOf(ch3b, run), n = (f: Flows) => f.in + f.out
      if (run.step === 'change') return open.reduce((a, b) => (n(p.change.choices[b]!) < n(p.change.choices[a]!) ? b : a))
      const c = run.step === 'happen' ? p.happen.choices.indexOf('same') : open[0]!
      return open.includes(c) ? c : open[0]!
    },
  }
  for (const [name, f] of Object.entries(lazy)) it(`"${name}" stays under 1 in 5`, () => expect(share(f)).toBeLessThan(0.2))
  it('a player who understands gets everything alone', () => {
    const wise: Chooser = (run) => question(ch3b, run)!.right
    expect(share(wise, 200)).toBe(1)
  })
})

describe('questions change every time', () => {
  it('each answer, place and way comes up about equally', () => {
    const seen: Record<string, number> = {}
    const add = (k: string) => { seen[k] = (seen[k] ?? 0) + 1 }
    for (let s = 1; s <= 900; s++) { const p = planOf(ch3b, start(ch3b, s, [])); add(`h${wayOf(p.happen.flows)}`); add(`p${p.happen.right}`); add(`g${p.change.goal}`); add(`c${p.change.right}`); add(`q${wayOf(p.guesses[0]!.flows)}`) }
    for (const [k, n] of Object.entries(seen)) expect(n, k).toBeGreaterThan(220)
    expect(Object.keys(seen)).toHaveLength(15)
  })
  it('exactly one card is right, and a level never asks two guesses with the same answer', () => {
    for (let s = 1; s <= 500; s++) {
      const p = planOf(ch3b, start(ch3b, s, []))
      expect(p.change.choices.filter((c) => wayOf(c) === p.change.goal)).toHaveLength(1)
      expect(wayOf(p.guesses[0]!.flows)).not.toBe(wayOf(p.guesses[1]!.flows))
      expect(p.change.goal).not.toBe(wayOf(p.happen.flows))
    }
  })
  it('"which picture shows why" has one true picture', () => {
    for (let i = 0; i <= 2; i++) for (let o = 0; o <= 2; o++) for (let s = 1; s < 40; s++) {
      const did = { in: i, out: o }, q = askWhy(did, s)
      expect(q.choices[q.right]).toBe(did)
      expect(new Set(q.choices.map(wayOf)).size).toBe(3)
    }
  })
  it('uses a fresh story and has at least four', () => {
    expect(ch3b.stories.length).toBeGreaterThanOrEqual(4)
    let used: string[] = []
    for (let i = 0; i < 5; i++) { const s = freshStory(ch3b.stories, used); expect(used).not.toContain(s); used = [...used, s] }
    expect(freshStory(ch3b.stories, used)).toBe(used[0])
  })
})

describe('the level data is true', () => {
  const go = (rain: number, open: number, from: number, sec: number) => { let s = begin(ch3b.system, { rain, left: open > 0 ? 1 : 0, right: open > 1 ? 1 : 0 }, { drum: from }); for (let i = 0; i < sec * 20; i++) s = step(ch3b.system, s, 0.05); return s.stocks.drum! }
  it('every drum setup does what the level says', () => {
    for (const w of ['up', 'same', 'down'] as Way[]) for (const f of ch3b.guesses[w]) {
      const d = go(f.in, f.out, 0.5, 4) - 0.5
      expect(Math.abs(d) < 0.001 ? 'same' : d > 0 ? 'up' : 'down').toBe(w)
      expect(wayOf(f)).toBe(w)
    }
  })
  it('every mission starts unsolved and can be solved with the faucets', () => {
    for (const t of ch3b.tries) {
      expect(wayOf({ in: t.rain, out: t.open })).not.toBe(t.way)
      const best = [0, 1, 2].map((o) => go(t.rain, o, t.start, 12))
      if (t.way === 'up') expect(Math.max(...best)).toBeGreaterThan(t.star)
      if (t.way === 'down') expect(Math.min(...best)).toBeLessThan(t.star)
      if (t.way === 'same') expect(best.some((b) => Math.abs(b - t.star) < 0.001)).toBe(true)
    }
  })
  it('there are enough ways to keep it the same, and the secret is one of them', () => {
    const ways = [0, 1, 2].flatMap((r) => [0, 1].flatMap((l) => [0, 1].map((x) => [r, l, x] as const))).filter(([r, l, x]) => r === l + x)
    expect(ways.length).toBeGreaterThan(ch3b.waysToFind)
    expect(ways.map((w) => w.join('-'))).toContain(ch3b.secret)
  })
  it('a What if card opens a problem and never a way that is already found', () => {
    for (const w of ch3b.whatIfs) expect(wayOf({ in: w.set.rain!, out: w.set.left! + w.set.right! }), w.line).not.toBe('same')
  })
  it('never uses the before-and-after check stories', () => {
    expect(JSON.stringify([stories, ch3b])).not.toMatch(/pond|canteen|fish/i)
  })
})

describe('the box in every story tells the truth', () => {
  it('never holds more than it can show, and never less than none', () => {
    for (const from of [...Object.values(HAVE), ...Object.values(stories).map((s) => s.start)]) for (const w of WAYS) for (const f of PAIRS[w]) {
      let n = from
      for (let round = 0; round < 2; round++) { n += f.in; expect(n, JSON.stringify([from, f])).toBeLessThanOrEqual(12); n -= f.out; expect(n, JSON.stringify([from, f])).toBeGreaterThanOrEqual(0) }
      expect(wayOf({ in: n, out: from })).toBe(w)
    }
  })
  it('"we need more" starts with few, and "too many" starts with many', () => { expect(HAVE.up).toBeLessThan(HAVE.same); expect(HAVE.same).toBeLessThan(HAVE.down) })
  it('every step has its light', () => { expect(PARTS.flat()).toEqual([...STEPS]) })
})
