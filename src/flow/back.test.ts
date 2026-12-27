import { describe, expect, it } from 'vitest'
import { newPlayer, type Player } from '../app/save'
import { random } from '../engine/sim'
import { ch3b } from '../levels/ch3b'
import { wayOf } from '../levels/types'
import { comeBack, finish, freshSeed, HOUR, learned, remind, WEEK } from './back'
import { makePlan } from './plan'
import { planOf, start, STEPS, type Run } from './run'

const T = 1_800_000_000_000
const player = (x: Partial<Player> = {}): Player => ({ ...newPlayer(T), costume: 'frog', ...x })
const run = (step: Run['step'], seed = 5): Run => ({ ...start(ch3b, seed, []), step })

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
    const p = finish(player({ run: run('home') }), { ...run('home'), misses: { happen: 1 } }, 'toys', T)
    expect(p.run).toBeUndefined(); expect(p.results[0]).toMatchObject({ grade: 'help', story: 'toys', first: { happen: false, change: true } }); expect(learned(p)).toBe(true); expect(p.done).toEqual(['3B'])
  })
})
it('the reminder never uses the place that an unfinished play will use, at any step', () => {
  for (let i = 1; i <= 400; i++) for (const step of STEPS.slice(0, 13)) {
    const used = ch3b.stories.slice(0, i % 5), p: Player = { ...newPlayer(0), stories: used, run: { ...start(ch3b, i, used), step } }
    expect(remind(ch3b, p, i * 7).story, `${step} ${i}`).not.toBe(planOf(ch3b, p.run!).story)
  }
})
