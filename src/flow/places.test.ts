// More than one place on the island: each keeps its own play, its own green checks and its own questions.
import { describe, expect, it } from 'vitest'
import { newPlayer, read, VERSION, type Player } from '../app/save'
import { ch1 } from '../levels/ch1'
import { ch3b } from '../levels/ch3b'
import { ch4 } from '../levels/ch4'
import { levels, levelOf } from '../levels'
import { again, comeBack, finish, freshSeed, goTo, HOUR, learnedIn, nextPlace, remindTeam, runOf, toAsk, visit } from './back'
import { makeLoopPlan } from './loop'
import { makeTeamPlan } from './team'
import type { AnyLevel } from '../levels/types'
import { move, partOf, reached, start, storyOf, type Run } from './run'

const roll = (n = 1) => { let x = n; return () => { x = (x * 16807) % 2147483647; return x / 2147483647 } }
const at = (level: AnyLevel, step: Run['step'], seed = 5): Run => ({ ...start(level, seed, []), step })
const child = (p: Partial<Player> = {}): Player => ({ ...newPlayer(0), costume: 'frog', ...p })

describe('going from one place to another', () => {
  it('keeps the play she has not finished, and opens it again in the same spot', () => {
    let p = child({ run: at(ch3b, 'reason') })
    p = visit(ch4, p); expect(p.run).toBeUndefined(); expect(runOf(p, '3B')!.step).toBe('reason')
    p = again(ch4, p, roll()); p = { ...p, run: { ...p.run!, step: 'try' } }
    expect(p.run!.level).toBe('4'); expect(runOf(p, '3B')!.step).toBe('reason')
    p = visit(ch3b, p); expect(p.run!.step).toBe('reason'); expect(runOf(p, '4')!.step).toBe('try')
  })
  it('a new play in one place never touches the other', () => {
    const p = again(ch4, child({ run: at(ch3b, 'happen') }), roll())
    expect(p.run!.level).toBe('4'); expect(p.run!.far, 'the checks of the drum are not the checks of the hill').toBeUndefined(); expect(p.parked!['3B']!.step).toBe('happen')
  })
  it('picks a level only in the place where she is', () => {
    const p = child({ run: at(ch4, 'guess0'), parked: { '3B': at(ch3b, 'yours') }, done: ['3B'] })
    expect(goTo(ch4, p, 4, roll()), 'level 5 of the hill is still closed').toBe(p)
    const q = goTo(ch4, p, 0, roll()); expect(q.run!.level).toBe('4'); expect(q.run!.step).toBe('why'); expect(reached(q.run!)).toBe(1); expect(q.parked).toEqual(p.parked)
  })
  it('finishing one place keeps the other play', () => {
    let run: Run = { ...at(ch4, 'yours'), ways: ['1', '2', '0'] }; run = move(ch4, run, { do: 'next' }); expect(run.step).toBe('home')
    const p = finish(child({ run, parked: { '3B': at(ch3b, 'try') } }), run, storyOf(ch4, run), 9)
    expect(p.done).toEqual(['4']); expect(p.run).toBeUndefined(); expect(p.parked!['3B']!.step).toBe('try')
  })
  it('shows her the first place she has not finished', () => { expect(nextPlace(child())!.id).toBe('3B'); expect(nextPlace(child({ done: ['3B'] }))!.id).toBe('4'); expect(nextPlace(child({ done: levels.map((l) => l.id) }))).toBeUndefined() })
})

describe('the first play on the hill asks what she has not seen yet', () => {
  it('starts with the grass that grows back, and then the goat that comes back', () => { for (let i = 1; i < 60; i++) expect(makeLoopPlan(ch4, freshSeed(ch4, child(), roll(i * 7919)), []).guesses[0]!.from).toBe(ch4.first) })
  it('and the next play asks something else', () => {
    for (let i = 1; i < 60; i++) { const a = freshSeed(ch4, child(), roll(i * 7919)), p = child({ results: [{ level: '4', at: 1, grade: 'alone', first: {}, story: 'nap', seed: a }, { level: '3B', at: 2, grade: 'alone', first: {}, story: 'eggs', seed: 3 }] }), b = freshSeed(ch4, p, roll(i * 104729)), x = makeLoopPlan(ch4, a, []), y = makeLoopPlan(ch4, b, [])
      expect(y.guesses[0]!.from).not.toBe(x.guesses[0]!.from); expect(y.mission.id).not.toBe(x.mission.id); expect(y.start).not.toBe(x.start) }
  })
})

describe('when she comes back', () => {
  const done = (level: string, when: number): Player['results'][number] => ({ level, at: when, grade: 'alone', first: {}, story: 'x', seed: 1 })
  it('has learned something only where she found the reason', () => {
    expect(learnedIn(child({ run: at(ch4, 'reason') }), ch4)).toBe(false); expect(learnedIn(child({ run: at(ch4, 'lesson') }), ch4)).toBe(true)
    expect(learnedIn(child({ run: at(ch4, 'lesson') }), ch3b)).toBe(false); expect(learnedIn(child({ parked: { '3B': at(ch3b, 'know') } }), ch3b)).toBe(true)
    expect(comeBack(child({ run: at(ch4, 'why'), parked: { '3B': at(ch3b, 'know') } }), 2 * HOUR).kind).toBe('ask')
  })
  it('mostly asks about the last place, and sometimes about an older one', () => {
    const p = child({ results: [done('3B', 1), done('4', 2)] }), n = Array.from({ length: 300 }, (_, i) => toAsk(p, i * 7919 + 1)!.id), last = n.filter((x) => x === '4').length
    expect(last).toBeGreaterThan(150); expect(last).toBeLessThan(270)
    expect(toAsk(child({ results: [done('3B', 1)] }), 4)!.id).toBe('3B'); expect(toAsk(child(), 4)).toBeUndefined()
  })
})

describe('the save', () => {
  const box = (p: unknown, v = 2) => read(JSON.stringify({ v, sound: true, players: { duck: p }, reports: [] })).save.players.duck!
  it('opens an older save with everything in it', () => {
    const p = box({ costume: 'frog', lastSeen: 5, plays: 2, run: at(ch3b, 'see'), done: ['3B'], ideas: [{ level: '3B', key: '1-1-0', own: true }], results: [], reminders: [], stories: ['eggs'], stickers: [] })
    expect(VERSION).toBe(3); expect(p.run!.step).toBe('see'); expect(p.done).toEqual(['3B']); expect(p.ideas).toHaveLength(1); expect(p.parked).toBeUndefined()
  })
  it('keeps the parked plays, and leaves out what is damaged or unknown', () => {
    const p = box({ lastSeen: 1, run: at(ch4, 'try'), parked: { '3B': at(ch3b, 'know'), 4: at(ch4, 'why'), nowhere: { ...at(ch3b, 'why'), level: 'nowhere' }, broken: 7 } }, 3)
    expect(Object.keys(p.parked!)).toEqual(['3B']); expect(p.parked!['3B']!.step).toBe('know'); expect(partOf(p.run!.step)).toBe(2)
    expect(box({ lastSeen: 1, run: { ...at(ch3b, 'why'), level: 'nowhere' } }).run).toBeUndefined()
  })
})
it('every level has its own number, its own spot on the island, and the three lines it starts from', () => {
  expect(new Set(levels.map((l) => l.id)).size).toBe(levels.length); expect(new Set(levels.map((l) => l.place)).size).toBe(levels.length)
  for (const l of levels) { expect(levelOf(l.id)).toBe(l); for (const s of [l.goal, l.proof, l.gameMove, l.dinner, l.practised]) expect(s.length).toBeGreaterThan(20); expect(l.stories.length).toBeGreaterThanOrEqual(4) }
})
describe('the bakery among the places', () => {
  it('glows after the water drum and the hill, and only one place glows at a time', () => { for (const [done, id] of [[[], '3B'], [['3B'], '4'], [['3B', '4'], '1'], [['3B', '4', '1'], undefined], [['1'], '3B']] as const) expect(nextPlace(child({ done: [...done] }))?.id).toBe(id) })
  it('no story belongs to two places', () => { const all = levels.flatMap((l) => l.stories); expect(new Set(all).size).toBe(all.length) })
  it('starts with the hen, and later with somebody else and another job', () => {
    for (let i = 1; i < 60; i++) { const a = freshSeed(ch1, child(), roll(i * 7919)), x = makeTeamPlan(ch1, a, []); expect(x.guesses[0].away).toBe(ch1.first)
      const y = makeTeamPlan(ch1, freshSeed(ch1, child({ results: [{ level: '1', at: 1, grade: 'alone', first: {}, story: 'ride', seed: a }] }), roll(i * 31)), []); expect(y.guesses[0].away).not.toBe(x.guesses[0].away); expect(y.guesses[1].away).not.toBe(x.guesses[1].away); expect(y.mission.id).not.toBe(x.mission.id) }
  })
  it('asks later about a place she has not met there, and keeps the one of a play she has not finished', () => {
    const p = child({ stories: ['ride', 'show', 'sail'], run: { ...at(ch1, 'lesson'), used: ['ride', 'show', 'sail'] } }), mine = storyOf(ch1, p.run!)
    for (let i = 1; i < 40; i++) { const { story, q } = remindTeam(ch1, p, i * 97); expect(['ride', 'show', 'sail', mine]).not.toContain(story); expect(new Set(q.choices).size).toBe(3) }
  })
  it('keeps the part she took when the page is closed', () => {
    const run = move(ch1, at(ch1, 'try'), { do: 'did', took: 'oven' }); expect(run.took).toBe('oven')
    expect(read(JSON.stringify({ v: 3, sound: true, players: { duck: child({ run }) }, reports: [] })).save.players.duck!.run!.took).toBe('oven')
  })
})
