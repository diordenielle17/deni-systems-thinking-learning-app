// The grown-up played it and said: "It is hard to understand. Some logos are blocking the main frame, also the text bubble.
// I want the app to explain what happened after she explains, and what we are trying to teach. Give her context."
// Each test here is one of those problems.
import { ch3b } from '../src/levels/ch3b'
import { stories } from '../src/levels/stories'
import { planOf, STEPS, type Run, type Step } from '../src/flow/run'
import { wayOf } from '../src/levels/types'
import { besideHer, en } from '../src/words/en'
import * as words from '../src/art/words'
import { expect, player, runAt, save, test, type Game } from './kit'

const seedFor = (ok: (p: ReturnType<typeof planOf>) => boolean) => { for (let s = 1; s < 800; s++) if (ok(planOf(ch3b, { ...runAt('why', s) }))) return s; throw new Error('no seed') }
const enter = async (g: Game, step: Step, seed = 77, more: Partial<Run> = {}) => { await g.open(save({ duck: player({ run: { ...runAt(step, seed), ...more } }) })); await g.login() }
const listen = (g: Game) => g.page.evaluate(() => { const w = window as unknown as { lines: string[] }; w.lines = []; const add = () => { const t = document.querySelector('.say>div')?.textContent; if (t && w.lines.at(-1) !== t) w.lines.push(t) }; add(); new MutationObserver(add).observe(document.body, { subtree: true, childList: true, characterData: true }) })
const heard = (g: Game) => g.page.evaluate(() => (window as unknown as { lines: string[] }).lines)
const signs = (g: Game) => g.page.evaluate(() => { const c = document.querySelector('svg.play')!.getAttribute('class') ?? '', n = (r: RegExp) => (r.test(c) ? 1 : 0); return { in: n(/rain1/) + n(/rain2/), out: n(/oL/) + n(/oR/) } })

/** Everything she needs to see, in the painted world. Nothing may lie on top of it, and nothing of it may leave the screen. */
const DRUM: Record<string, number[]> = { cloud: [585, 125, 140, 70], 'her in the drum scene': [885, 92, 98, 225], drum: [642, 268, 316, 340], 'left faucet': [552, 418, 100, 178], 'right faucet': [950, 418, 98, 178], 'left water': [545, 590, 40, 100], 'right water': [1020, 590, 40, 110], carabao: [262, 420, 300, 260], tub: [256, 690, 348, 104], flower: [1050, 520, 235, 176], pot: [996, 702, 248, 94] }
const TALE: Record<string, number[]> = { 'who brings them': [295, 545, 205, 155], box: [640, 300, 320, 356], 'her in the story': [1130, 440, 152, 280] }, SIGNS = { 'sign for in': [264, 402, 268, 96], 'sign for out': [1072, 304, 268, 96] }
const covered = (g: Game, parts: Record<string, number[]>) => g.page.evaluate((parts) => {
  const m = document.querySelector<SVGSVGElement>('svg.play')!.getScreenCTM()!, out: string[] = []
  const things = [...document.querySelectorAll<HTMLElement>('.tap,.say>div,.beside,.dots i,.slot,.word')].filter((e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden')
  for (const [name, [x, y, w, h]] of Object.entries(parts) as [string, number[]][]) {
    const a = new DOMPoint(x, y).matrixTransform(m), b = new DOMPoint(x! + w!, y! + h!).matrixTransform(m)
    if (a.x < -1 || a.y < -1 || b.x > innerWidth + 1 || b.y > innerHeight + 1) out.push(`${name} leaves the screen`)
    for (const e of things) { const r = e.getBoundingClientRect(); if (Math.min(b.x, r.right) - Math.max(a.x, r.left) > 3 && Math.min(b.y, r.bottom) - Math.max(a.y, r.top) > 3) out.push(`${e.dataset.id ?? (e.className || 'the words')} covers: ${name}`) }
  }
  return [...new Set(out)]
}, parts)

const sizes = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280]] as const
for (const [width, height] of sizes) test.describe(`${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  for (const s of STEPS.filter((x) => x !== 'home' && x !== 'know')) test(`nothing lies on the picture: ${s}, ${width} x ${height}`, async ({ game }) => {
    await enter(game, s)
    const tale = ['place', 'happen', 'change'].includes(s), check = async (when: string) => expect(await covered(game, tale ? { ...TALE, ...((await game.page.locator('[data-p=cue-in] path').count()) ? SIGNS : {}) } : DRUM), `${s}, ${when}`).toEqual([])
    await game.go(700); await check('first line'); await game.go(2600); await check('second line'); await game.until('ask', 'done', 'tell', 'play'); await game.go(1500); await check('ready')
    if ((await game.phase()) === 'ask') { const right = (await import('../src/flow/run')).question(ch3b, (await game.run())!)!.right; await game.touch(`card-${(right + 1) % 3}`); await game.go(1500); await check('she sees what happens'); await game.until('ask'); await check('not yet'); await game.touch(`card-${right}`); await game.until('done'); await check('right') }
  })
})

test('LOOK: the rain and the faucet are explained, and she opens the faucet herself', async ({ game }) => {
  await enter(game, 'look'); await listen(game); await game.until('play'); await game.go(2500)
  expect(await heard(game)).toEqual([ch3b.look.rain, ch3b.look.duck, ch3b.look.faucet]); await expect(game.page.locator('.point.on')).toHaveCount(1)
  await game.go(60_000); expect(await game.step(), 'she may take her time').toBe('look'); expect(await game.phase()).toBe('play')
  await game.touch('left'); await game.until('done'); await game.go(3000); expect((await heard(game)).slice(-3)).toEqual([ch3b.look.bath, ch3b.look.down, ch3b.look.job]); game.clean()
})
test('LOOK: with the other faucet the words are true too', async ({ game }) => { await enter(game, 'look'); await listen(game); await game.until('play'); await game.touch('right'); await game.until('done'); const h = await heard(game); expect(h).toContain(ch3b.look.drink); expect(h).not.toContain(ch3b.look.bath) })
for (const seed of [3, 11, 24]) test(`GUESS: first what is there, then the question (${seed})`, async ({ game }) => {
  await enter(game, 'guess0', seed); await listen(game); await game.until('ask'); await game.asked(); const f = await signs(game), h = (await heard(game)).filter((l) => l !== 'Pick your clothes.')
  expect(h).toEqual([en.rain[f.in], en.faucets[f.out], en.guess]); expect(f).toEqual(planOf(ch3b, (await game.run())!).guesses[0]!.flows)
})
test('GUESS: she may answer while Kislap still talks, and the talk stops', async ({ game }) => { await enter(game, 'guess0'); await game.until('ask'); await game.go(500); await listen(game); await game.touch('card-0'); await game.go(2500); const h = await heard(game); expect(h.at(-1)).toBe(en.guess); expect(h.filter((l) => en.faucets.includes(l))).toEqual([]) })
for (const way of ['up', 'same', 'down'] as const) test(`TRY: why it matters, then the goal: ${way}`, async ({ game }) => { await enter(game, 'try', seedFor((p) => p.mission.way === way)); await listen(game); await game.until('play'); await game.untilLine(en.task[way]); expect(await heard(game)).toEqual([en.need[way], en.how, en.task[way]]) })
for (const way of ['up', 'same', 'down'] as const) test(`after she explains, the app explains what happened and the idea: ${way}`, async ({ game }) => {
  await enter(game, 'tell', seedFor((p) => p.mission.way === way)); await game.until('tell'); await expect(game.page.locator('.beside')).toContainText(besideHer.tell)
  await game.playStep(); await game.playStep(); expect(await game.step()).toBe('lesson'); await listen(game); await game.until('done'); await game.go(3500)
  const did = (await game.run())!.did!, h = await heard(game); expect(wayOf(did)).toBe(way)
  expect(h.slice(-4)).toEqual([en.rain[did.in], en.faucets[did.out], ch3b.phrase[way], en.lesson]); expect(await signs(game), 'the picture agrees with the words').toEqual(did)
  expect(await game.page.locator('.trail.on').count(), 'one arrow for each cloud and each open faucet').toBe(did.in + did.out)
  await expect(game.page.locator('.beside')).toContainText(besideHer.lesson); expect(h.join(' ')).not.toContain('grown-up'); game.clean()
})
test('LESSON: the water does what the words say', async ({ game }) => {
  await enter(game, 'lesson', seedFor((p) => p.mission.way === 'up')); const y = () => game.page.evaluate(() => +document.querySelector('[data-p=water]')!.getAttribute('transform')!.match(/ ([\d.-]+)\)/)![1]!)
  await game.untilLine(ch3b.phrase.up); const a = await y(); await game.until('done'); expect(a - (await y()), 'the water rises').toBeGreaterThan(20)
})
for (const id of ch3b.stories) test(`NEW PLACE: who brings them and who takes them: ${id}`, async ({ game }) => {
  const used = ch3b.stories.filter((x) => x !== id), s = stories[id]!
  await enter(game, 'place', 77, { used }); await listen(game); await game.until('done'); expect((await heard(game)).slice(-3)).toEqual([s.line, s.goesIn, s.goesOut])
  expect(await game.page.locator('[data-p=things]>g').count(), 'one in, one out').toBe(s.start); await game.touch('go'); await listen(game); await game.asked()
  const f = planOf(ch3b, (await game.run())!).happen.flows, n = (p: string) => game.page.locator(`[data-p=${p}]>g>g`).count()
  expect((await heard(game)).slice(-3)).toEqual([en.countIn[f.in - 1], en.countOut[f.out - 1], `What will happen to the ${s.things}?`]); expect([await n('cue-in'), await n('cue-out')], 'as many on the signs as in the words').toEqual([f.in, f.out]); game.clean()
})
for (const goal of ['up', 'down'] as const) test(`CHANGE: the box is ${goal === 'up' ? 'almost empty when we need more' : 'full when there are too many'}`, async ({ game }) => {
  await enter(game, 'change', seedFor((p) => p.change.goal === goal)); await game.until('ask'); const n = await game.page.locator('[data-p=things]>g').count(); if (goal === 'up') expect(n).toBeLessThan(5); else expect(n).toBeGreaterThan(5)
})
test('there is only one Kislap at a time in a lesson', async ({ game }) => { await enter(game, 'guess0'); await game.until('ask'); expect(await game.page.evaluate(() => getComputedStyle(document.querySelector('.play .kislap')!).opacity)).toBe('0'); expect(await game.page.locator('[data-id=hear] svg').count()).toBe(2) })
test('every picture word is whole, in every costume and every place', async ({ page }) => {
  const W = ['up', 'same', 'down'] as const, all: [string, string][] = [], add = (name: string, html: string | string[]) => { all.push([name, [html].flat().join('')]) }
  for (const w of W) { add(`amount ${w}`, words.amount(w)); add(`why ${w}`, words.whyPic(w)); add(`know ${w}`, words.knowPic[w]) }
  for (const r of [0, 1, 2]) for (const l of [0, 1]) for (const q of [0, 1]) { add(`flows ${r}${l}${q}`, words.flows(r, l, q)); add(`way ${r}${l}${q}`, words.wayPic(`${r}-${l}-${q}`)) }
  for (const k of Object.keys(words.shape) as (keyof typeof words.shape)[]) for (const n of [0, 1, 2]) add(`${k} ${n}`, words.pic(k, n))
  add('goes in', words.svg(words.goesIn())); add('goes out', words.svg(words.goesOut())); add('bath', words.bathPic()); for (const w of ['cara', 'flor', 'drum']) add(`who ${w}`, words.whoPic(w))
  for (const id of ch3b.stories) {
    add(`box ${id}`, words.boxPic(id)); for (const w of W) add(`amount ${w} ${id}`, words.amount(w, id))
    for (const c of ['raincoat', 'farmer', 'firefly', 'frog'] as const) { add(`like ${id} ${c}`, words.likePic(id, c)); for (const w of ['in', 'out'] as const) { add(`story ${id} ${w} ${c}`, words.storyPic(id, w, c)); for (const n of [1, 2, 3]) add(`count ${id} ${w} ${n} ${c}`, words.countPic(id, n, w, c, undefined, `0 0 ${190 + 62 * n} 100`)) } }
  }
  await page.setContent(all.map(([n, h]) => `<div data-n="${n}">${h}</div>`).join(''))
  expect(await page.evaluate(() => [...document.querySelectorAll<SVGSVGElement>('svg')].flatMap((s) => { const v = s.viewBox.baseVal, b = s.getBBox(); return b.x < v.x - 1 || b.x + b.width > v.x + v.width + 1 || b.y < v.y - 1 || b.y + b.height > v.y + v.height + 1 ? [`${s.closest('div')!.dataset.n}: ${[b.x, b.y, b.x + b.width, b.y + b.height].map(Math.round)} in ${[v.x, v.y, v.x + v.width, v.y + v.height]}`] : [] }))).toEqual([])
})
