import { describe, expect, it } from 'vitest'
import { stopping, working } from '../engine/needs'
import { random } from '../engine/sim'
import { ch1 } from '../levels/ch1'
import { crews } from '../levels/crews'
import { grade, move, question, start, teamPlanOf, type Run } from './run'
import { askGone, goesOn, makeTeamPlan, solves, stopped, trail } from './team'

type Chooser = (run: Run, open: number[], r: () => number) => number
function play(seed: number, choose: Chooser): Run {
  const r = random(seed ^ 0x9e3779b9); let run = start(ch1, seed, [])
  for (let i = 0; run.step !== 'home'; i++) {
    if (i > 200) throw new Error(`dead end at ${run.step}, seed ${seed}`)
    const q = question(ch1, run)
    if (q && !run.tried.includes(q.right)) run = move(ch1, run, { do: 'answer', card: choose(run, [0, 1, 2].filter((c) => !run.tried.includes(c)), r) })
    else if (run.step === 'yours' && run.ways.length < 3) run = move(ch1, run, { do: 'way', key: ch1.help[Math.floor(r() * ch1.help.length)]! })
    else run = move(ch1, run, run.step === 'try' ? { do: 'did', took: solves(ch1, teamPlanOf(ch1, run).mission)[0]! } : { do: 'next' })
  }
  return run
}
const any: Chooser = (_, open, r) => open[Math.floor(r() * open.length)]!
const seeds = Array.from({ length: 600 }, (_, i) => i + 1), plans = seeds.map((s) => makeTeamPlan(ch1, s, []))

describe('who needs whom', () => {
  const web = { a: [], b: ['a'], c: ['b', 'd'], d: [], x: ['y'], y: ['x'] }
  it('a thing works only when everything it needs works, and two that wait for each other never start', () => {
    expect(working(web, [])).toEqual(['a', 'b', 'c', 'd']); expect(working(web, ['a'])).toEqual(['d']); expect(working(web, ['d'])).toEqual(['a', 'b'])
  })
  it('things stop one after another, along who needs whom', () => { expect(stopping(web, ['a'])).toEqual([['b'], ['c']]); expect(stopping(web, ['d'])).toEqual([['c']]); expect(stopping(web, ['c'])).toEqual([]) })
  it('what stops and what goes on are together everything that worked', () => { for (const id of Object.keys(ch1.web)) expect([...stopped(ch1, id), ...goesOn(ch1, id), id].sort()).toEqual(Object.keys(ch1.web).sort()) })
})

describe('the bakery', () => {
  it('without the lamp everything goes on, and nothing in the bakery needs it', () => { expect(stopped(ch1, ch1.extra)).toEqual([]); expect(ch1.parts).not.toContain(ch1.extra) })
  it('taking any part away stops the cookies, and no made thing stands among the parts', () => {
    for (const p of [...ch1.parts, ch1.secret]) expect(stopped(ch1, p).at(-1), p).toBe('cookies')
    expect(ch1.parts.length + 1).toBeGreaterThan(ch1.waysToFind); expect(ch1.parts.filter((p) => ch1.made.includes(p))).toEqual([])
  })
  // "No hen, no eggs, so no cookies." Every step she hears must be true, and in the order in which she sees it. Fire is the oven that stops.
  it('says exactly what happens: no this, no that, so no cookies', () => {
    const named = (l: string) => l.replace(/\.$/, '').split(/, (?:so )?/).map((x) => x.replace(/^No /i, '').replace('fire', 'oven'))
    for (const id of [...ch1.parts, ch1.secret]) { const [gone, ...then] = named(ch1.so[id]!), path = trail(ch1, id).flat(); expect(gone).toBe(id); expect(then.at(-1)).toBe('cookies'); for (const [i, x] of then.entries()) expect(path.indexOf(x), `${id}: ${x}`).toBeGreaterThan(i ? path.indexOf(then[i - 1]!) : -1); if (then.length > 1) expect(then[0]).toBe(path[0]) }
    expect(ch1.phrase).toBe(ch1.so[ch1.first])
  })
  it('explains afterwards what needed the part she took', () => {
    for (const id of ch1.parts) { const [, needer, , needed] = ch1.was[id]!.match(/\. (?:The )?(\w+) needs? (the )?(\w+)\.$/)!; expect(needed).toBe(id); expect(ch1.web[needer!.toLowerCase()]).toContain(id) }
  })
  it('each mission can be done, not with every part, and its words are true', () => {
    for (const m of ch1.missions) {
      const s = solves(ch1, m); expect(s.length, m.id).toBeGreaterThan(0); expect(s.length, 'one wrong part at least, so she must look').toBeLessThan(ch1.parts.length)
      const keep = /Keep the (\w+)!/.exec(m.task)?.[1]; if (keep) for (const p of s) expect(goesOn(ch1, p), `${m.id} with ${p}`).toContain(keep)
      else for (const p of s) expect(stopped(ch1, p).sort()).toEqual([...ch1.made].sort())
      for (const x of /Stop the (\w+)\./.exec(m.task)?.slice(1) ?? []) expect(m.stop).toContain(x)
    }
    expect(new Set(plans.map((p) => p.mission.id)).size).toBe(ch1.missions.length)
  })
})

describe('the questions', () => {
  it('what stops too: one card really stops, and the two others really go on', () => {
    for (const p of plans) for (const q of p.guesses) { const off = stopped(ch1, q.away); expect(new Set(q.choices).size).toBe(3); expect(q.choices).not.toContain(q.away); expect(q.choices.map((c) => off.includes(c))).toEqual([0, 1, 2].map((i) => i === q.right)) }
  })
  it('first something that needs the part itself, then something further down the trail when there is one', () => {
    for (const p of plans) { const [a, b] = p.guesses; expect(a.away).not.toBe(b.away); expect(ch1.web[a.choices[a.right]!]).toContain(a.away); if (stopped(ch1, b.away).length > 1) expect(ch1.web[b.choices[b.right]!]).not.toContain(b.away) }
  })
  it('one picture shows why: only that part stops exactly the same things', () => {
    for (const [i, p] of plans.entries()) for (const took of solves(ch1, p.mission)) { const q = askGone(ch1, p.mission, took, i + 1), all = stopped(ch1, took).sort(); expect(q.choices[q.right]).toBe(took); expect(q.choices.filter((c) => stopped(ch1, c).sort().join() === all.join())).toEqual([took]) }
  })
  it('an old or damaged save without the part she took still gets a question that works', () => { for (const m of ch1.missions) for (const t of ['', 'eggs', 'nobody']) expect(solves(ch1, m)).toContain(askGone(ch1, m, t, 4).choices[askGone(ch1, m, t, 4).right]) })
  it('in the new place one of the chain stops, and the two free ones never do', () => {
    for (const p of plans) { const c = crews[p.story]!, q = p.happen; expect(q.away).toBe(c.chain[0].id); expect([c.chain[1].id, c.chain[2].id]).toContain(q.choices[q.right]); expect(q.choices.filter((_, i) => i !== q.right).sort()).toEqual(c.free.map((f) => f.id).sort()) }
    expect(new Set(plans.map((p) => crews[p.story]!.chain.findIndex((m) => m.id === p.happen.choices[p.happen.right]))).size, 'sometimes the second, sometimes the third').toBe(2)
  })
  it('what is missing: never the one that is already back', () => { for (const p of plans) { const c = crews[p.story]!; expect(p.change.choices[p.change.right]).toBe(c.help); expect([...p.change.choices].sort()).toEqual([c.help, c.odd, c.chain[0].id].sort()) } })
})

describe('the other places', () => {
  it.each(Object.values(crews).map((c) => [c.id, c] as const))('%s: the words follow the chain', (id, c) => {
    expect(c.id).toBe(id); expect(new Set([...c.chain, ...c.free].map((m) => m.id)).size).toBe(5); expect(new Set([...c.chain, ...c.free].map((m) => m.name)).size).toBe(5)
    const [first] = c.so.replace(/^No /, '').split(','); expect(c.away.toLowerCase()).toContain(first!.toLowerCase()); expect(c.back.toLowerCase()).toContain(`${first!.toLowerCase()} is back`); expect(c.so).toMatch(/^No \w+, no \w+, so no \w+\.$/)
    const second = /, no (\w+),/.exec(c.so)![1]!; expect(c.back).toMatch(new RegExp(`Still no ${second}`))
  })
  it('every place belongs to the bakery, and no name is used by another game', () => { expect(Object.keys(crews).sort()).toEqual([...ch1.stories].sort()) })
})

// Thousands of whole plays: about 2 seconds alone, longer when the browser tests run beside it. The time limit only catches a play that never ends.
describe('luck and shortcuts do not count as understanding', { timeout: 60_000 }, () => {
  const some = seeds.slice(0, 250), share = (c: Chooser) => some.filter((s) => grade(play(s, c)) === 'alone').length / some.length
  it('every play can be finished, and fewer than 1 in 5 random players get "alone"', () => { expect(share(any)).toBeLessThan(0.2) })
  it('always the same card is not enough', () => { for (const c of [0, 1, 2]) expect(share((run, open) => (open.includes(c) && !run.tried.length ? c : open[0]!)), `card ${c}`).toBeLessThan(0.2) })
  it('"always the food" and "always something that is made" do not answer the guesses', () => {
    const right = (pickOne: (c: string[]) => string) => plans.flatMap((p) => p.guesses).filter((q) => q.choices[q.right] === pickOne(q.choices)).length / (plans.length * 2)
    expect(right((c) => c.find((x) => x === 'cookies') ?? c[0]!)).toBeLessThan(0.7); expect(right((c) => c.find((x) => ch1.made.includes(x)) ?? c[0]!)).toBeLessThan(0.8)
  })
})
