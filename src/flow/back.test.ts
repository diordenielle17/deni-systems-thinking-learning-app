import { describe, expect, it } from 'vitest'
import { newPlayer, type Player } from '../app/save'
import { random } from '../engine/sim'
import { ch3b } from '../levels/ch3b'
import { wayOf } from '../levels/types'
import { again, comeBack, finish, freshSeed, goTo, HOUR, learned, remind, WEEK } from './back'
import { makePlan } from './plan'
import { grade, move, PARTS, partOf, planOf, question, start, STEPS, stops, type Run } from './run'

const T = 1_800_000_000_000
const player = (x: Partial<Player> = {}): Player => ({ ...newPlayer(T), costume: 'frog', ...x })
// A play that has reached this step, with every question before it answered.
const run = (step: Run['step'], seed = 5): Run => ({ ...start(ch3b, seed, []), step, misses: Object.fromEntries(STEPS.slice(0, STEPS.indexOf(step)).map((s) => [s, 0])) })

describe('when she comes back', () => {
  it('sends a new player to the clothes', () => expect(comeBack(newPlayer(T), T).kind).toBe('new'))
  it('goes straight back to the same place after a short break', () => expect(comeBack(player({ run: run('try') }), T + 5 * 60_000).kind).toBe('resume'))
  it('asks one question once she has learned something', () => {
    expect(comeBack(player({ run: run('place') }), T + 2 * HOUR)).toEqual({ kind: 'ask', long: false })
    expect(comeBack(player({ run: run('place') }), T + WEEK + 1)).toEqual({ kind: 'ask', long: true })
  })
  it('starts the level again, with no question, if she stopped before learning', () => {
    for (const s of ['why', 'look', 'guess0', 'try', 'reason'] as const) expect(comeBack(player({ run: run(s) }), T + 3 * HOUR).kind).toBe('restart')
  })
  it('is calm when the clock of the phone jumps back', () => expect(comeBack(player({ run: run('see') }), T - 99 * HOUR).kind).toBe('resume'))
})

describe('fresh questions', () => {
  it('never opens a replay with the same answers as last time', () => {
    const r = random(3)
    for (let i = 0; i < 300; i++) {
      const p = finish(player(), run('home', Math.floor(r() * 2 ** 31)), 'eggs', T), a = makePlan(ch3b, p.results[0]!.seed!, []), b = makePlan(ch3b, freshSeed(ch3b, p, r), [])
      expect(wayOf(a.guesses[0]!.flows)).not.toBe(wayOf(b.guesses[0]!.flows)); expect(a.mission.way).not.toBe(b.mission.way); expect(wayOf(a.happen.flows)).not.toBe(wayOf(b.happen.flows))
    }
  })
  it('reminds her in a place she has not just seen, with another answer', () => {
    for (let s = 0; s < 200; s++) {
      const p = finish(player(), run('home', s), 'cookies', T), m = remind(ch3b, p, s * 7 + 1)
      expect(m.story).not.toBe('cookies'); expect(m.q.choices[m.q.right]).toBe(wayOf(m.q.flows))
      expect(wayOf(m.q.flows)).not.toBe(wayOf(makePlan(ch3b, s, []).happen.flows))
    }
  })
  it('keeps the result, forgets the run and counts as learned', () => {
    const p = finish(player({ run: run('home') }), { ...run('home'), misses: { ...run('home').misses, happen: 1 } }, 'toys', T)
    expect(p.run).toBeUndefined(); expect(p.results[0]).toMatchObject({ grade: 'help', story: 'toys', first: { happen: false, change: true } }); expect(learned(p)).toBe(true); expect(p.done).toEqual(['3B'])
  })
})
it('the reminder never uses the place that an unfinished play will use, at any step', () => {
  for (let i = 1; i <= 400; i++) for (const step of STEPS.slice(0, 13)) {
    const used = ch3b.stories.slice(0, i % 5), p: Player = { ...newPlayer(0), stories: used, run: { ...start(ch3b, i, used), step } }
    expect(remind(ch3b, p, i * 7).story, `${step} ${i}`).not.toBe(planOf(ch3b, p.run!).story)
  }
})

describe('the level bar', () => {
  const r = random(11), mark = (p: Player) => stops(p.done.includes('3B'), p.run).map((s) => `${s.done ? 'd' : '-'}${s.here ? 'h' : '-'}${s.open ? 'o' : '-'}`).join(' ')
  it('shows where she is, a check for every finished level, and never opens a level she has not reached', () => {
    expect(mark(player())).toBe('-ho --- --- --- ---')
    expect(mark(player({ run: run('look') }))).toBe('-ho --- --- --- ---')
    expect(mark(player({ run: run('reason') }))).toBe('d-o d-o -ho --- ---')
    expect(mark(player({ run: run('yours') }))).toBe('d-o d-o d-o d-o -ho')
    expect(mark(player({ done: ['3B'] }))).toBe('d-o d-o d-o d-o d-o')
    expect(mark(player({ done: ['3B'], run: run('try') }))).toBe('d-o d-o dho d-o d-o')
  })
  it('goes back to the start of a level, keeps every check, and lets her go forward again', () => {
    for (let i = 0; i < 200; i++) {
      const a = player({ run: run('change', i) }), b = goTo(ch3b, a, 1, r)
      expect(b.run!.step).toBe('guess0'); expect(b.run!.tried).toEqual([]); expect(mark(b)).toBe('d-o dho d-o --o ---')
      const c = goTo(ch3b, b, 3, r); expect(c.run!.step).toBe('place'); expect(mark(c)).toBe('d-o d-o d-o -ho ---')
      // New questions and another place, so she thinks again and does not only remember.
      expect(wayOf(planOf(ch3b, a.run!).guesses[0]!.flows)).not.toBe(wayOf(planOf(ch3b, b.run!).guesses[0]!.flows)); expect(planOf(ch3b, c.run!).story).not.toBe(planOf(ch3b, a.run!).story)
    }
  })
  it('a level she has not reached stays closed, even if it is asked for', () => { const a = player({ run: run('guess1') }); for (const to of [2, 3, 4, 5, -1]) expect(goTo(ch3b, a, to, r)).toBe(a) })
  it('starts every level where it really begins', () => { const done = player({ done: ['3B'] }); PARTS.forEach((p, i) => { const x = goTo(ch3b, done, i, r).run!; expect(x.step).toBe(p[0]); expect(x.did).toBeUndefined() }) })
  it('going back never turns "with help" into "alone"', () => { const a = player({ run: { ...run('change'), misses: { happen: 1 } } }), b = goTo(ch3b, a, 3, r); expect(grade({ ...b.run!, misses: { ...b.run!.misses, change: 0 } })).toBe('help') })
  it('claims nothing about questions she went past', () => {
    const jumped = goTo(ch3b, player({ done: ['3B'] }), 4, r), p = finish(jumped, { ...jumped.run!, step: 'home' }, 'eggs', T)
    expect(p.results).toEqual([]); expect(p.plays).toBe(1); expect(p.run).toBeUndefined()
    const some = finish(player(), { ...run('home'), misses: { happen: 0, change: 1 } }, 'eggs', T).results[0]!; expect(some.first).toEqual({ happen: true, change: false }); expect(some.grade).toBe('help')
  })
  it('keeps her three ways when she looks at an older level, and starts them anew only when she picks level 5 again', () => {
    const a = player({ run: { ...run('yours'), ways: ['1-1-0'] } }); expect(goTo(ch3b, goTo(ch3b, a, 2, r), 4, r).run!.ways).toEqual(['1-1-0']); expect(goTo(ch3b, a, 4, r).run!.ways).toEqual([])
  })
  it('she has learned it, also when she went back to the start since then', () => { const b = goTo(ch3b, player({ run: run('place') }), 0, r); expect(partOf(b.run!.step)).toBe(0); expect(learned(b)).toBe(true); expect(comeBack(b, T + 3 * HOUR).kind).toBe('ask') })
  it('a level that starts again after a long break keeps its checks', () => { const b = again(ch3b, player({ run: run('try') }), r); expect(b.run!.step).toBe('why'); expect(mark(b)).toBe('dho d-o --o --- ---') })
})

// Found by the reviewer of the level bar (28 Dec 2026). Everything here is played through the real rules.
describe('going back is honest, and kind', () => {
  const r = random(23), flat = (f: { in: number; out: number }) => `${f.in}-${f.out}`
  /** Plays on until this step, with so many wrong cards first on each question. */
  const on = (p: Player, until: Run['step'], wrong: Partial<Record<Run['step'], number>> = {}): Player => {
    let x = p.run!
    for (let i = 0; i < 60 && x.step !== until; i++) {
      const q = question(ch3b, x), m = planOf(ch3b, x).mission
      if (q) for (const card of [...[0, 1, 2].filter((c) => c !== q.right).slice(0, wrong[x.step] ?? 0), q.right]) x = move(ch3b, x, { do: 'answer', card })
      x = x.step === 'try' ? move(ch3b, x, { do: 'did', flows: { in: m.rain, out: m.rain }, trace: [0.5] }) : move(ch3b, x, { do: 'next' })
    }
    return { ...p, run: x }
  }
  const begin = (seed = 5) => player({ run: start(ch3b, seed, []) }), end = (p: Player) => { const q = on(p, 'home'); return finish(q, q.run!, planOf(ch3b, q.run!).story, T) }, close = (p: Player, wrong = {}) => end(on(p, 'yours', wrong)).results[0]!
  it('two misses, then back to learn, then both right at once: that is "with help", not "not yet"', () => { const b = goTo(ch3b, on(begin(), 'change', { happen: 2 }), 2, r); expect(close(b)).toMatchObject({ grade: 'help', first: { happen: false, change: true } }) })
  it('one miss in each of two tries does not add up to "not yet"', () => { const b = goTo(ch3b, on(begin(), 'know', { happen: 1 }), 3, r); expect(close(b, { happen: 1 }).grade).toBe('help') })
  it('two misses in the newest try are still "not yet"', () => { const b = goTo(ch3b, on(begin(), 'know'), 3, r); expect(close(b, { happen: 2 }).grade).toBe('notyet') })
  it('what she missed is remembered through every time she goes back', () => {
    let p = on(begin(), 'know', { guess0: 1, happen: 1 }); for (const to of [0, 1, 2, 3]) p = goTo(ch3b, p, to, r)
    expect(close(p)).toMatchObject({ grade: 'help', first: { guess0: false, guess1: true, reason: true, happen: false, change: true } })
  })
  it('a level again never asks a question that she has just answered', () => {
    for (let i = 0; i < 400; i++) {
      const a = on(begin(i), 'try'), b = goTo(ch3b, a, 1, r), old = planOf(ch3b, a.run!).guesses.map((q) => flat(q.flows))
      for (const q of planOf(ch3b, b.run!).guesses) expect(old, `seed ${i}`).not.toContain(flat(q.flows))
    }
  })
  it('the result names the place where she answered, and a place she never saw stays new', () => {
    for (let i = 0; i < 100; i++) {
      const a = on(begin(i), 'yours'), was = planOf(ch3b, a.run!).story, b = goTo(ch3b, a, 4, r), never = planOf(ch3b, b.run!).story, p = end(b); expect(never).not.toBe(was)
      expect(p.results[0]).toMatchObject({ grade: 'alone', story: was, seed: a.run!.seed }); expect(p.stories).toEqual([was])
      expect(goTo(ch3b, b, 4, r).stories, 'also when she picks level 5 again').toEqual([was])
    }
  })
})
