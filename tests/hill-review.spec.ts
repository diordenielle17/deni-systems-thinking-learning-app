// What a reviewer found while playing Goat hill like a child (28 Dec 2026). Each test showed the problem before it was fixed.
import { ch4 } from '../src/levels/ch4'
import { after } from '../src/flow/loop'
import type { Moment } from '../src/levels/types'
import { en } from '../src/words/en'
import { expect, test, three, type Game } from './kit'
import { enter, heard, listen, plan, right, seedFor } from './hill-kit'

const phones = [[780, 360], [360, 780]] as const
/** The middle of a drawing on the screen, and what a finger would touch there. */
const spot = (g: Game, part: string) => g.page.evaluate((p) => { const b = document.querySelector(`.play [data-p="${p}"]`)!.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * 0.6; return { x, y, hit: document.elementsFromPoint(x, y).map((e) => (e.closest('[data-id]') as HTMLElement | null)?.dataset.id).find(Boolean) ?? '' } }, part)
const moves = (g: Game, part: string) => g.page.locator(`.play [data-p="${part}"]`).evaluate((e) => /hop|wiggle/.test(e.getAttribute('class') ?? ''))

for (const id of ['grass', 'goat']) test(`the gate is closed in the picture when Kislap says so: ${id}`, async ({ game }) => {
  // She comes from the hill with its open gate, as in a real play.
  await enter(game, 'reason', seedFor((p) => p.mission.id === id)); await game.playStep(); expect(await game.step()).toBe('lesson'); await game.untilLine(en.loop.broke); await game.page.waitForTimeout(700)
  expect(await game.page.locator('.stopper.on .door').first().evaluate((e) => getComputedStyle(e).transform)).toBe('none'); game.clean()
})
test('every scene starts fresh: she does not spin on the hill', async ({ game }) => {
  await enter(game, 'know'); await game.until('done'); await game.go(3000); await game.touch('go'); expect(await game.step()).toBe('yours'); await game.go(500)
  expect(await game.page.locator('svg.play').getAttribute('class')).not.toMatch(/spin|bare|flying/); game.clean()
})
for (const id of ch4.stories) for (const stuck of [1, 3]) test(`the picture after the empty place stays closed until she knows: ${id}, ${stuck}`, async ({ game }) => {
  const used = ch4.stories.filter((x) => x !== id), seed = seedFor((p) => p.change.stuck === stuck); await enter(game, 'change', seed, { used }); await game.until('ask'); await game.go(600)
  const p = await plan(game); expect([p.story, p.change.stuck]).toEqual([id, stuck]); const next = after(stuck as Moment), open = () => game.page.locator('.lant.open').evaluateAll((l) => l.map((e) => Number((e as unknown as HTMLElement).dataset.m)).sort().join(''))
  const some = [0, 1, 2, 3].filter((m) => m !== next).join(''); expect(await open()).toBe(some)
  const r = await right(game); await game.touch(`card-${(r + 1) % 3}`); await game.go(900); expect(await open()).toBe(some); await game.until('ask'); expect(await open()).toBe(some); await game.touch(`card-${r}`); await game.until('done'); expect(await open()).toBe('0123'); game.clean()
})
for (const from of [0, 1, 2, 3] as const) test(`level 1 never shows what level 2 asks, and the hill never jumps: ${from}`, async ({ game }) => {
  await enter(game, 'why', seedFor((p) => p.guesses[0].from === from)); await game.page.evaluate(() => { const w = window as unknown as { seen: string[] }, e = document.querySelector<HTMLElement>('svg.play')!; w.seen = []; const add = () => { const m = document.querySelector<HTMLElement>('svg.play')?.dataset.moment; if (m && w.seen.at(-1) !== m) w.seen.push(m) }; add(); new MutationObserver(add).observe(e, { attributes: true, attributeFilter: ['data-moment'] }) })
  await listen(game); await game.playStep(); await game.playStep(); expect(await game.step()).toBe('guess0'); await game.go(500)
  const a = after(after(from)), b = after(a); expect(await game.page.evaluate(() => (window as unknown as { seen: string[] }).seen.map(Number))).toEqual([a, b, from])
  const said = await heard(game); if (a) expect(said).toContain(ch4.links[a]); expect(said).toContain(ch4.links[b]); for (const m of [from, after(from)]) expect(said, 'this is what she has to find out').not.toContain(ch4.links[m]); game.clean()
})
for (const [width, height] of phones) test.describe(`${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  for (const s of ['guess0', 'guess1', 'reason'] as const) for (const seed of [77, 5, 12, 31]) test(`the check never covers Goat: ${s}, ${seed}`, async ({ game }) => {
    await enter(game, s, seed); await game.until('ask'); const r = await right(game); await game.touch(`card-${r}`); for (let i = 0; i < 20 && !(await game.page.locator('.card .mark').count()); i++) await game.go(300)
    const over = () => game.page.evaluate(() => { const m = document.querySelector('.card .mark')!.getBoundingClientRect(), g = document.querySelector('.card:has(.mark) .who')!.getBoundingClientRect(); return Math.max(0, Math.min(m.right, g.right) - Math.max(m.left, g.left)) * Math.max(0, Math.min(m.bottom, g.bottom) - Math.max(m.top, g.top)) })
    await game.page.waitForTimeout(500); expect(await over()).toBe(0); await game.until('done'); await game.page.waitForTimeout(500); expect(await over()).toBe(0); game.clean()
  })
  test('Goat answers a touch wherever Goat is, and so does the cloud', async ({ game }) => {
    await enter(game, 'try', seedFor((p) => p.mission.id === 'goat')); await game.until('play'); await game.go(400); expect(await game.moment()).toBe(2)
    const g = await spot(game, 'goat'); expect(g.hit).toBe('goat'); await game.page.touchscreen.tap(g.x, g.y); await game.go(60); expect(await moves(game, 'goat')).toBe(true)
    const c = await spot(game, 'cloud-1'); expect(c.hit).toBe('cloud'); await game.page.touchscreen.tap(c.x, c.y); await game.go(60); expect(await moves(game, 'cloud-1')).toBe(true)
    await game.tryHill(ch4); game.clean()
  })
})
/** The way that each card leads to. */
const WAY: Record<string, string> = { dry: '2', wet: '0', shut: '1' }
for (const w of ch4.whatIfs) test(`a "What if" card always does something, also while a day passes: ${w.id}`, async ({ game }) => {
  await enter(game, 'yours', 77, three(ch4)); await game.until('play'); await game.go(900); await game.touch('sun'); await game.go(300); await game.touch('what'); await listen(game); await game.touch(`if-${w.id}`); await game.go(6000)
  const c = (await game.page.locator('svg.play').getAttribute('class'))!.split(' '), set = { gate: 1, rain: 1, ...w.set }; expect(await game.moment()).toBe(0); expect(c.includes('gateO')).toBe(!!set.gate); expect(c.includes('rain1')).toBe(set.rain > 0); expect(c.includes('rain2')).toBe(set.rain > 1); expect((await heard(game)).slice(-2), 'her card has the last word').toEqual([w.line, en.loop.sun]); game.clean()
})
for (const w of ch4.whatIfs) test(`an idea from a card is not her own, however slowly she plays: ${w.id}`, async ({ game }) => {
  await enter(game, 'yours', 77, three(ch4, WAY[w.id]!)); await game.until('play'); await game.touch('what'); await game.touch(`if-${w.id}`); await game.go(26_000); for (let i = 0; i < 4 && (await game.run())!.ways.length < 4; i++) await game.day()
  const got = async () => (await game.saved()).players.duck!.ideas.filter((i) => i.level === '4'); expect(await got()).toMatchObject([{ key: WAY[w.id], own: false }]); game.clean()
})
for (const w of ch4.whatIfs) test(`what she changes herself after a card is her own idea: ${w.id}`, async ({ game }) => {
  await enter(game, 'yours', 77, three(ch4, WAY[w.id]!)); await game.until('play'); await game.touch('what'); await game.touch(`if-${w.id}`); await game.go(26_000)
  // Once around with that thing, back to how the card left it: now she did it.
  const id = w.lock === 'gate' ? 'gate' : 'cloud'; for (let i = 0; i < (id === 'gate' ? 2 : 3); i++) await game.touch(id); for (let i = 0; i < 4 && (await game.run())!.ways.length < 4; i++) await game.day()
  expect((await game.saved()).players.duck!.ideas.filter((i) => i.level === '4')).toMatchObject([{ key: WAY[w.id], own: true }]); game.clean()
})
test('pictures on the cards keep still while she thinks', async ({ game }) => {
  await enter(game, 'happen', 77, { used: ch4.stories.filter((x) => x !== 'drink') }, { costume: 'firefly' }); await game.until('ask'); await game.go(500)
  const moving = await game.page.evaluate(() => [...document.querySelectorAll('.card *, .say *')].filter((e) => { const c = getComputedStyle(e); return c.animationName !== 'none' && c.animationPlayState !== 'paused' }).map((e) => e.getAttribute('class')))
  expect(await game.page.locator('.card .wing').count()).toBeGreaterThan(0); expect(moving).toEqual([]); game.clean()
})
