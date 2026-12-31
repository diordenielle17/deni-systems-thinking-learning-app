// Kislap explains the answer cards: the question first, then every card lights up while Kislap says what it shows.
import index from '../voice/en/lines.json' with { type: 'json' }
import { ch3b } from '../src/levels/ch3b'
import { ch1 } from '../src/levels/ch1'
import { ch4 } from '../src/levels/ch4'
import type { AnyLevel } from '../src/levels/types'
import { question, type Run, type Step } from '../src/flow/run'
import { expect, look, noBuiltInVoice, player, runAt, save, test, NOW, type Game } from './kit'

const QUESTIONS: Step[] = ['guess0', 'guess1', 'reason', 'happen', 'change'], PLACES: [string, AnyLevel][] = [['drum', ch3b], ['hill', ch4], ['bakery', ch1]]
const enter = async (g: Game, level: AnyLevel, step: Step, seed = 77, more: Partial<Run> = {}, set = {}) => { await g.open(save({ duck: player({ done: ['3B'], run: { ...runAt(step, seed, level), ...more } }) }, set)); await g.login() }
interface Seen { lit: number[]; line: string; looks: string }
/** Writes down every change of what is lit and what is said. */
const now = (g: Game) => g.page.evaluate((): Seen => { const c = [...document.querySelectorAll<HTMLElement>('.card')]; return { lit: c.filter((e) => e.classList.contains('told')).map((e) => +e.dataset.id!.slice(5)), line: document.querySelector('.say span:last-child')?.textContent ?? '', looks: c.filter((e) => e.classList.contains('told')).map((e) => e.className.replace(/\b(one|scene|stack)\b/, '')).join() } })
const watch = async (g: Game, ms: number) => { const all: Seen[] = []; for (let t = 0; t < ms; t += 100) { const s = await now(g), l = all.at(-1); if (!l || l.line !== s.line || l.lit.join() !== s.lit.join()) all.push(s); await g.go(100) } return all }
const asked = (g: Game) => g.untilLine(/^(What will|What is missing|Which picture|What comes next|The circle stopped|.*Which one)/)
const label = (g: Game, i: number) => g.page.locator(`[data-id=card-${i}]`).getAttribute('aria-label')

for (const [name, level] of PLACES) for (const step of QUESTIONS) test(`Kislap says what every card shows, each one in the same way: ${name}, ${step}`, async ({ game }) => {
  await enter(game, level, step); await game.until('ask'); const q = await asked(game), all = await watch(game, 16_000), told = all.filter((s) => s.lit.length)
  expect(told.every((s) => s.lit.length === 1), 'one at a time').toBe(true)
  expect([...new Set(told.map((s) => s.lit[0]))], 'every card, from the first to the last').toEqual([0, 1, 2])
  for (const i of [0, 1, 2]) { const mine = told.filter((s) => s.lit[0] === i).map((s) => s.line); expect(mine.join(' '), `card ${i}`).toBe(await label(game, i)); for (const l of mine) expect(Object.keys(index), 'it has a voice').toContain(l) }
  expect(new Set(told.map((s) => s.looks)).size, 'no card looks special').toBe(1)
  expect(all.at(-1), 'then the question is back, and nothing glows while she thinks').toEqual({ lit: [], line: q, looks: '' }); expect(await game.phase()).toBe('ask'); game.clean()
})
for (const [name, level] of PLACES) for (const step of ['guess0', 'reason', 'change'] as Step[]) test(`she need not wait: a touch answers at once, and the explaining stops: ${name}, ${step}`, async ({ game }) => {
  await enter(game, level, step); await game.until('ask'); const right = question(level, (await game.run())!)!.right
  for (let i = 0; i < 200 && !(await now(game)).lit.length; i++) await game.go(100)
  expect((await now(game)).lit).toEqual([0]); const others = await Promise.all([0, 1, 2].map((i) => label(game, i)))
  await game.touch(`card-${right}`); expect(await game.phase()).toBe('show'); const all = await watch(game, 9000)
  expect(all.flatMap((s) => s.lit)).toEqual([]); for (const [i, l] of others.entries()) if (i !== right) expect(all.map((s) => s.line), 'no other card is explained any more').not.toContain(l)
  await game.until('done'); game.clean()
})
for (const [name, level] of PLACES) test(`after a miss only the cards she has not tried are explained again: ${name}`, async ({ game }) => {
  await enter(game, level, 'happen'); await game.until('ask'); const right = question(level, (await game.run())!)!.right, miss = [0, 1, 2].find((i) => i !== right)!, left = [0, 1, 2].filter((i) => i !== miss)
  await game.touch(`card-${miss}`); await game.until('ask'); expect([...new Set((await watch(game, 14_000)).flatMap((s) => s.lit))]).toEqual(left)
  // One card is left after the second miss: saying only that one would be telling, not asking.
  const again = left.find((i) => i !== right)!; await game.touch(`card-${again}`); await game.until('ask'); expect((await watch(game, 12_000)).flatMap((s) => s.lit)).toEqual([]); game.clean()
})
test('a touch on Kislap says the question and all the cards again', async ({ game }) => {
  await enter(game, ch4, 'guess0'); await game.until('ask'); const q = await asked(game); await watch(game, 16_000); expect((await now(game)).line).toBe(q)
  await game.touch('hear'); const all = await watch(game, 16_000); expect([...new Set(all.flatMap((s) => s.lit))]).toEqual([0, 1, 2]); expect(all[0]!.line).toBe(q); expect(all.at(-1)!.line).toBe(q); expect(await game.phase()).toBe('ask'); game.clean()
})
test('she hears one card again, and the next card waits for it', async ({ game }) => {
  await enter(game, ch4, 'guess0'); await game.until('ask'); for (let i = 0; i < 200 && (await now(game)).lit[0] !== 1; i++) await game.go(100)
  await game.go(500); await game.touch('hear'); expect((await now(game)).lit).toEqual([1]); expect([...new Set((await watch(game, 14_000)).flatMap((s) => s.lit))]).toEqual([1, 2]); game.clean()
})
test('with no sound at all, the cards still light up with their words', async ({ game }) => { await noBuiltInVoice(game); await enter(game, ch3b, 'guess0', 77, {}, { sound: false }); await game.until('ask'); await asked(game); expect([...new Set((await watch(game, 16_000)).flatMap((s) => s.lit))]).toEqual([0, 1, 2]); game.clean() })
for (const [name, id, story] of [['drum', '3B', 'cookies'], ['hill', '4', 'drink']] as const) test(`the question when she comes back explains its cards too: ${name}`, async ({ game }) => {
  await game.open(save({ duck: player({ done: [id], stories: [story], lastSeen: NOW - 26 * 3600_000, results: [{ level: id, at: NOW - 26 * 3600_000, grade: 'alone', first: {}, story, seed: 4 }] }) })); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder')
  await game.until('ask'); const all = await watch(game, 16_000), told = all.filter((s) => s.lit.length); expect([...new Set(told.map((s) => s.lit[0]))]).toEqual([0, 1, 2])
  for (const s of told) { expect(s.line).toBe(await label(game, s.lit[0]!)); expect(Object.keys(index)).toContain(s.line) }
  expect(all.at(-1)!.lit).toEqual([]); await look(game, 'asked'); await game.touch('card-0'); expect((await watch(game, 3000)).flatMap((s) => s.lit)).toEqual([]); game.clean()
})
for (const [w, h] of [[780, 360], [360, 780], [640, 320], [800, 240], [600, 620], [1280, 800], [800, 1280]] as const) test.describe(`${w} x ${h}`, () => {
  test.use({ viewport: { width: w, height: h } })
  for (const [name, level] of PLACES) test(`every card fits while it is explained: ${name}, ${w} x ${h}`, async ({ page }) => {
    test.setTimeout(150_000)
    for (const step of QUESTIONS) {
      const g = new (await import('./kit')).Game(page); await enter(g, level, step); await g.until('ask'); const met = new Set<number>()
      for (let i = 0; i < 200 && met.size < 3; i++) { const [c] = (await now(g)).lit; if (c !== undefined && !met.has(c)) { met.add(c); await look(g, `${name} ${step}, card ${c} is explained`) } await g.go(150) }
      expect(met.size).toBe(3); expect((await g.saved()).reports, 'nothing had to be squeezed').toEqual([]); await page.evaluate(() => sessionStorage.clear())
    }
  })
})
