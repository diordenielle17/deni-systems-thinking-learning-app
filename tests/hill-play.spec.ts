// Goat hill, the second place: a circle of four moments. The end makes the start happen again.
import { levels } from '../src/levels'
import { ch4 } from '../src/levels/ch4'
import { tales } from '../src/levels/tales'
import { after, askCause } from '../src/flow/loop'
import { loopPlanOf } from '../src/flow/run'
import type { Moment } from '../src/levels/types'
import { besideHer, en } from '../src/words/en'
import * as ring from '../src/art/ring'
import { covered, expect, look, NOW, player, runAt, save, test, three, type Game } from './kit'
import { arrows, enter, finger, heard, listen, mid, PLAY, plan, right, seedFor } from './hill-kit'

test('the whole hill, from the map to the green check', async ({ game }) => {
  await game.open(save({ duck: player({ done: ['3B', '1'] }) })); await game.login(); await game.touch('no-photo'); expect(await game.page.locator('.say').innerText()).toBe(en.mapTo['4']); expect(await game.page.locator('.awake').count()).toBe(levels.length)
  await game.touch('place-3'); for (const s of PLAY) { expect(await game.step()).toBe(s); expect(await game.page.locator('.level').getAttribute('data-level')).toBe('4'); await game.playStep() }
  expect(await game.step()).toBe('end'); await game.go(1500); await look(game, 'end'); expect(await game.page.locator('.say').innerText()).toBe(en.homeTo['4'])
  const p = (await game.saved()).players.duck!; expect(p.done).toEqual(['3B', '1', '4']); expect(p.results).toHaveLength(1); expect(p.results[0]).toMatchObject({ level: '4', grade: 'alone', first: { happen: true, change: true } }); expect(p.run).toBeUndefined()
  await game.touch('go'); expect(await game.page.locator('.say').innerText()).toBe(en.mapAll); expect(await game.page.locator('.way .stop.done').count()).toBe(5); game.clean()
})
test('with two misses at every question it still ends well', async ({ game }) => {
  await enter(game, 'why'); for (const s of PLAY) { expect(await game.step()).toBe(s); await game.playStep(2) }
  expect(await game.step()).toBe('end'); expect((await game.saved()).players.duck!.results[0]!.grade).toBe('notyet'); expect((await game.saved()).reports).toEqual([]); game.clean()
})
test('it all works without a sound', async ({ game }) => { await game.open(save({ duck: player({ done: ['3B'], run: runAt('why', 5, ch4) }) }, { sound: false })); await game.login(); for (const s of PLAY) { expect(await game.step()).toBe(s); await game.playStep() } expect(await game.step()).toBe('end'); game.clean() })

// Her very first play always begins here. Where a later play begins is tested in hill-review.spec.ts.
test('WHY and LOOK: it looks like the end, and then she makes a new day herself', async ({ game }) => {
  await enter(game, 'why', seedFor((p) => p.guesses[0].from === ch4.first)); await listen(game); await game.until('done'); await game.go(3000); expect((await heard(game)).slice(-3)).toEqual(ch4.why.slice(1).map((w) => w.line)); expect(await game.moment()).toBe(1)
  await game.touch('go'); await game.until('play'); await game.go(60_000); expect(await game.moment(), 'nothing happens without her').toBe(1); expect(await game.page.locator('.point.on').count()).toBe(1)
  await listen(game); await game.touch('sun'); await game.until('done'); await game.go(3000); expect((await heard(game)).slice(-2)).toEqual([ch4.links[1], ch4.look.job]); expect(await game.moment()).toBe(2); game.clean()
})
for (const from of [0, 1, 2, 3] as Moment[]) test(`GUESS: words, picture and answer agree when it starts at moment ${from}`, async ({ game }) => {
  await enter(game, 'guess0', seedFor((p) => p.guesses[0].from === from)); await listen(game); await game.until('ask'); await game.untilLine(en.loop.next); expect((await heard(game)).slice(-2)).toEqual([ch4.moments[from], en.loop.next]); expect(await game.moment()).toBe(from)
  const r = await right(game), bad = (r + 1) % 3; await game.touch(`card-${bad}`); await game.go(900); expect(await game.page.locator(`[data-id=card-${bad}] .mark`).count(), 'no mark before she has seen it').toBe(0)
  await game.go(1700); expect(await game.moment(), 'the true next day').toBe(after(from)); await game.until('ask'); expect(await game.moment(), 'back to the question').toBe(from); await game.untilLine(en.loop.next)
  await listen(game); await game.touch(`card-${r}`); await game.until('done'); expect(await heard(game)).toContain(ch4.links[from]); expect(await game.moment()).toBe(after(from)); game.clean()
})
for (const id of ['grass', 'goat']) test(`TRY: she stops the circle, sees it stand still, and repairs it: ${id}`, async ({ game }) => {
  const m = ch4.missions.find((x) => x.id === id)!; await enter(game, 'try', seedFor((p) => p.mission.id === id)); await listen(game); await game.until('play'); await game.go(3500); expect(await game.moment()).toBe(m.start)
  await game.touch('sun'); await game.go(2600); expect(await game.moment(), 'first the gate').toBe(m.start); expect((await heard(game)).at(-1)).toBe(m.need)
  await game.playStep(); const h = await heard(game); expect(await game.step()).toBe('see'); for (const [a, b] of [[m.need, m.stopped], [m.stopped, m.task], [m.task, m.got]]) expect(h.indexOf(a!), `${a} before ${b}`).toBeLessThan(h.lastIndexOf(b!)); game.clean()
})
test('TRY: with the gate still closed nothing changes, and the goal comes back', async ({ game }) => {
  await enter(game, 'try'); const { mission: m } = await plan(game); await game.until('play'); await game.touch('gate'); for (let i = 0; i < 6 && (await game.line()) !== m.stopped; i++) await game.day()
  await game.until('play'); await game.untilLine(m.task); const at = await game.moment(); await game.day(); await game.day(); expect(await game.moment()).toBe(at); await game.go(5000); expect(await game.line()).toBe(m.task); expect(await game.step()).toBe('try')
  await listen(game); await game.go(25_000); expect((await heard(game)).join(), 'help comes by itself').toContain(en.loop.gate); await game.touch('gate'); for (let i = 0; i < 5 && (await game.step()) === 'try'; i++) await game.day(); await game.go(6000); expect(await game.step()).toBe('see'); game.clean()
})

test.describe('she joins the end to the start', () => {
  const ready = async (g: Game) => { await enter(g, 'see'); await g.until('play'); expect(await arrows(g)).toBe('r0,r1,r2') }
  const joined = async (g: Game) => { await g.until('done'); expect(await arrows(g)).toBe('r0,r1,r2,r3'); await g.touch('go'); expect(await g.step()).toBe('tell'); g.clean() }
  for (const [a, b] of [['join-end', 'join-start'], ['join-start', 'join-end']] as const) test(`with one slide: ${a}`, async ({ game }) => { await ready(game); const f = await finger(game), p = await mid(game, a), q = await mid(game, b); await f('touchStart', p); await f('touchMove', [p[0] + 9, (p[1] + q[1]) / 2]); await f('touchMove', q); await f('touchEnd'); await joined(game) })
  test('with two touches', async ({ game }) => { await ready(game); await game.touch('join-start'); await game.go(4000); expect(await game.phase()).toBe('play'); await game.touch('join-end'); await joined(game) })
  test('a slide that ends beside it does no harm', async ({ game }) => { await ready(game); const f = await finger(game), p = await mid(game, 'join-end'); await f('touchStart', p); await f('touchMove', [p[0] + 260, p[1]]); await f('touchEnd'); await game.go(500); expect(await game.phase()).toBe('play'); await game.touch('join-start'); await joined(game) })
  test('with keys', async ({ game }) => { await ready(game); await game.page.locator('[data-id=join-end]').press('Enter'); await game.page.locator('[data-id=join-start]').press('Enter'); await joined(game) })
  test('touching the same one again and again never joins', async ({ game }) => { await ready(game); for (let i = 0; i < 8; i++) await game.touch('join-end'); expect(await game.phase()).toBe('play'); await game.touch('join-start'); await joined(game) })
  test('she waits: Kislap asks again, and nothing is joined for her', async ({ game }) => { await ready(game); await listen(game); await game.go(40_000); expect((await heard(game)).filter((l) => l !== en.loop.join)).toEqual([]); expect(await arrows(game)).toBe('r0,r1,r2'); game.clean() })
  test('the phone turns in the middle', async ({ game }) => { await ready(game); await game.touch('join-end'); await game.page.setViewportSize({ width: 390, height: 700 }); await game.go(500); await look(game, 'turned'); await game.touch('join-start'); await joined(game) })
})

for (const id of ['grass', 'goat']) test(`REASON: her picture comes to life, and only the true cause makes it happen: ${id}`, async ({ game }) => {
  const m = ch4.missions.find((x) => x.id === id)!; await enter(game, 'tell', seedFor((p) => p.mission.id === id)); await game.until('tell'); expect(await game.line()).toBe(m.tell); expect(await game.moment()).toBe(m.goal); await expect(game.page.locator('.beside')).toContainText(besideHer.loop.tell); await game.playStep()
  const q = askCause(m, (await game.run())!.seed); await game.asked(); const bad = (q.right + 1) % 3; await game.touch(`card-${bad}`); await game.go(3300); expect(await game.moment(), 'this one does not make it happen').not.toBe(m.goal); await game.until('ask'); expect(await game.moment()).toBe(m.goal)
  await game.touch(`card-${q.right}`); await game.go(3300); expect(await game.moment()).toBe(m.goal); await game.until('done'); game.clean()
})
for (const id of ['grass', 'goat']) test(`LESSON: what happened, the idea, and the phrase: ${id}`, async ({ game }) => {
  await enter(game, 'lesson', seedFor((p) => p.mission.id === id)); await game.go(600); expect(await game.page.locator('[data-now=gate]').count()).toBe(1); expect((await arrows(game)).split(',')).toHaveLength(3); const cut = [0, 1, 2, 3].find((i) => !['r0', 'r1', 'r2', 'r3'].filter((_, j) => j !== i).some((x) => x === `r${i}`))
  expect(cut).toBeDefined(); await listen(game); await game.until('done'); await game.go(3000); expect((await heard(game)).slice(-3)).toEqual([en.loop.fixed, en.loop.end, ch4.phrase]); expect(await arrows(game)).toBe('r0,r1,r2,r3'); expect(await game.page.locator('.stopper.on').count()).toBe(0); await expect(game.page.locator('.beside')).toContainText(besideHer.loop.lesson); game.clean()
})
for (const id of ch4.stories) test(`NEW PLACE: a story, its end, and what makes it go on: ${id}`, async ({ game }) => {
  const t = tales[id]!; await enter(game, 'place', 77, { used: ch4.stories.filter((x) => x !== id) }); const p = await plan(game); expect(p.story).toBe(id); await listen(game); await game.until('play'); await game.touch('l3'); expect(await game.page.locator('.lant.open').count(), 'one after the other').toBe(0)
  await game.playStep(); expect((await heard(game)).filter((l) => (t.moments as string[]).includes(l)), 'four moments in order').toEqual([0, 1, 2, 3].map((i) => t.moments[(p.start + i) % 4]!)); expect(await arrows(game), 'nothing gives the answer away').toBe('')
  await game.until('ask'); await game.untilLine(en.loop.next); const r = await right(game); await game.touch(`card-${r}`); await game.until('done'); expect(await game.line()).toBe(ch4.phrase); expect(await arrows(game)).toBe('r0,r1,r2,r3')
  await game.touch('go'); await game.until('ask'); await game.untilLine(en.loop.stuck); expect((await arrows(game)).split(',')).toHaveLength(3); const q = await right(game), bad = (q + 1) % 3, label = (i: number) => game.page.locator(`[data-id=card-${i}]`).getAttribute('aria-label')
  expect(await label(q)).toBe(en.loop.things[p.change.stuck === 1 ? t.things.help : t.things.again]); await game.touch(`card-${bad}`); await game.go(700); expect(await game.page.locator('.stopper [data-now]').getAttribute('data-now'), 'she sees it on the arrow').toBe(p.change.choices[bad]); expect((await arrows(game)).split(',')).toHaveLength(3); await game.until('ask')
  await game.touch(`card-${q}`); await game.until('done'); expect(await arrows(game)).toBe('r0,r1,r2,r3'); game.clean()
})
test('KNOW: three pictures, one after the other', async ({ game }) => { await enter(game, 'know'); await listen(game); await game.until('done'); expect((await heard(game)).slice(-4)).toEqual([en.loop.like, ...en.loop.know]); expect(await game.page.locator('.word').count()).toBe(3); expect(await game.page.locator('.lant.on').evaluateAll((l) => l.filter((e) => +getComputedStyle(e).opacity > 0.05).length)).toBe(0); game.clean() })

test('YOURS: three ways to stop it, and the same way does not count twice', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.go(1500)
  await game.touch('gate'); await game.day(); expect((await game.run())!.ways, 'the day still changed something').toEqual([]); await game.day(); expect((await game.run())!.ways).toEqual(['1']); expect(await game.line()).toBe(en.loop.stops['1'])
  await game.until('play'); await game.touch('gate'); await game.day(); await game.day(); expect((await game.run())!.ways, 'the same way').toEqual(['1'])
  await game.until('play'); await game.touch('cloud'); await game.touch('cloud'); await game.day(); await game.day(); expect(await game.moment()).toBe(2); expect((await game.run())!.ways).toEqual(['1']); await game.day(); expect((await game.run())!.ways).toEqual(['1', '2']); expect(await game.line()).toBe(en.loop.stops['2'])
  await game.until('play'); expect(await game.moment()).toBe(0); await game.touch('cloud'); await game.day(); expect((await game.run())!.ways).toEqual(['1', '2', '0']); await game.go(3000)
  expect(await game.page.locator('.slot.lit').count()).toBe(3); expect(await game.page.locator('.slot.secret.lit').count()).toBe(1); expect((await game.saved()).players.duck!.ideas.map((i) => i.level + i.key)).toEqual(['41', '42', '40'])
  await game.go(12_000); expect(await game.line()).toBe(en.allWays[0]); game.clean()
})
test('YOURS: the fourth way works too', async ({ game }) => { await enter(game, 'yours', 77, { ways: ['1', '2', '0'] }); await game.until('play'); await game.day(); await game.day(); await game.day(); expect(await game.moment()).toBe(3); await game.touch('gate'); await game.day(); expect((await game.run())!.ways).toEqual(['1', '2', '0', '3']); await game.go(9000); expect(await game.line()).toBe(en.allWays[1]); game.clean() })
for (const w of ch4.whatIfs) test(`WHAT IF gives a problem, not an answer: ${w.id}`, async ({ game }) => { await enter(game, 'yours', 77, three(ch4)); await game.until('play'); await game.touch('what'); await game.touch(`if-${w.id}`); await game.go(7000); expect((await game.run())!.ways).toEqual(three(ch4).ways); const before = await game.page.locator('svg.play').getAttribute('class'); await game.touch(w.lock === 'gate' ? 'gate' : 'cloud'); expect(await game.page.locator('svg.play').getAttribute('class'), 'it holds for a while').toBe(before); await game.day(); game.clean() })
test('YOURS: she waits, and Kislap shows what she can touch', async ({ game }) => { await enter(game, 'yours'); await game.until('play'); await listen(game); await game.go(60_000); const h = (await heard(game)).join(); expect(h).toContain(en.loop.change); expect(h).toContain(en.loop.yours); expect((await game.run())!.ways).toEqual([])
  // The gate is closed now, and again she waits: only the sun is missing.
  await game.touch('gate'); await game.go(3000); await listen(game); await game.go(30_000); expect((await heard(game)).join()).toContain(en.loop.sun); expect((await game.run())!.ways).toEqual([]); game.clean() })

for (const s of PLAY) test(`the list opens, time stands still, and "No" puts her back: ${s}`, async ({ game }) => {
  await enter(game, s); await game.go(900); const run = await game.run(), line = await game.page.locator('.say').innerText()
  await game.touch('levels'); await game.go(25_000); expect(await game.step()).toBe(s); expect(await game.page.locator('.say').innerText()).toBe(line); await game.touch('level-1'); await game.go(2000); await game.touch('no'); expect(await game.run()).toEqual(run)
  await game.playStep(); expect(await game.step()).not.toBe(s); expect((await game.saved()).reports).toEqual([]); game.clean()
})
test('she goes back to a level of the hill, and gets new questions', async ({ game }) => { await enter(game, 'happen'); const a = (await game.run())!; await game.touch('levels'); await game.touch('level-2'); await game.touch('yes'); expect(await game.step()).toBe('guess0'); const b = (await game.run())!; expect(b.level).toBe('4'); expect(b.seed).not.toBe(a.seed); expect(loopPlanOf(ch4, b).guesses[0].from).not.toBe(loopPlanOf(ch4, a).guesses[0].from); game.clean() })
test('two places: she leaves one in the middle, plays the other, and comes back to the same question', async ({ game }) => {
  await enter(game, 'change'); await game.until('ask'); const hill = await game.run(); await game.leave(); expect(await game.page.locator('.say').innerText(), 'her unfinished play glows').toBe(en.mapTo['4'])
  await game.touch('place-2'); expect(await game.page.locator('.level').getAttribute('data-level')).toBe('3B'); await game.playStep(); await game.playStep(); expect(await game.step()).toBe('guess0'); const drum = await game.run(); await game.leave()
  await game.touch('place-3'); expect(await game.step()).toBe('change'); expect(await game.run()).toEqual(hill); await game.until('ask'); await game.leave(); await game.touch('place-2'); expect(await game.step()).toBe('guess0'); expect(await game.run()).toEqual(drum); game.clean()
})
test('a new player may start with either place', async ({ game }) => { await game.open(save({ duck: player() })); await game.login(); await game.touch('no-photo'); expect(await game.page.locator('.say').innerText()).toBe(en.map); await game.touch('place-3'); expect((await game.run())!.level).toBe('4'); expect(await game.step()).toBe('why'); await game.playStep(); expect(await game.step()).toBe('look'); game.clean() })

const away = (ms: number, more = {}) => save({ duck: player({ done: ['3B', '4'], stories: ['drink'], lastSeen: NOW - ms, results: [{ level: '4', at: NOW - ms, grade: 'alone' as const, first: {}, story: 'drink', seed: 4 }], ...more }) })
for (const good of [true, false]) test(`she comes back: one moment of a circle, answered ${good ? 'right' : 'not yet right'}`, async ({ game }) => {
  await game.open(away(26 * 3600_000)); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder'); await listen(game); await game.until('ask'); await game.untilLine(en.loop.next); await look(game, 'reminder')
  const said = (await heard(game)).at(-2)!, t = Object.values(tales).find((x) => (x.moments as string[]).includes(said))!, next = t.moments[(t.moments.indexOf(said) + 1) % 4], labels = await game.page.locator('.card').evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')))
  expect(t.id).not.toBe('drink'); expect(await game.page.locator('.lant.open').count(), 'only what is there now').toBe(1); expect(labels).toContain(next); await game.touch(`card-${labels.findIndex((l) => (l === next) === good)}`); await game.until('done', 'offer'); expect(await game.page.locator('.lant.open').count()).toBe(2); await game.go(1500); await look(game, 'marked')
  expect((await game.saved()).players.duck!.reminders).toMatchObject([{ level: '4', right: good, story: t.id }]); if (good) { await game.touch('go'); expect(await game.step()).toBe('map') } else { await game.touch('replay'); expect(await game.step()).toBe('why'); expect((await game.run())!.level).toBe('4') } game.clean()
})
test('the grown-up reads about each place on its own', async ({ game }) => {
  await game.open(away(60_000, { ideas: [{ level: '3B', key: '0-0-0', own: true }, { level: '4', key: '2', own: true }], results: [{ level: '3B', at: NOW, grade: 'help', first: { happen: false }, story: 'eggs', seed: 3 }, { level: '4', at: NOW, grade: 'alone', first: { happen: true, change: true }, story: 'nap', seed: 3 }] }))
  await game.touch('grown'); const [a, b] = (await game.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number); for (const d of String(a! * b!)) await game.touch(`digit-${d}`)
  const sheet = game.page.locator('.sheet'); await expect(sheet).toContainText(ch4.home.title); await expect(sheet).toContainText('She got it alone'); await expect(sheet).toContainText('alone in 1 of the 1 plays'); expect(await sheet.locator('.idea').count()).toBe(1)
  await game.page.locator('[data-id="about-3B"]').click(); await expect(sheet).toContainText('The rice bag at home'); await expect(sheet).toContainText('She got it with help'); await expect(sheet).toContainText('Secret way'); await expect(sheet).not.toContainText(ch4.home.title); expect(await sheet.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true); game.clean()
})

test('never more than 10 seconds of only watching', async ({ game }) => {
  await enter(game, 'why'); const slow: string[] = [], now = () => game.page.evaluate(() => Date.now())
  const clock = async (what: string, f: () => Promise<unknown>) => { const a = await now(); await f(); const s = (await now() - a) / 1000; if (s > 10) slow.push(`${what}: ${s} s`) }
  for (const s of PLAY) {
    expect(await game.step()).toBe(s); await clock(s, () => game.until('ask', 'done', 'play', 'tell'))
    if (s === 'look') { await game.touch('sun'); await clock('look, after the sun', () => game.until('done')) }
    if (s === 'see') { await game.touch('join-end'); await game.touch('join-start'); await clock('see, after she joins', () => game.until('done')) }
    if ((await game.phase()) === 'ask') { const r = await right(game); await clock(`${s}, not yet`, async () => { await game.touch(`card-${(r + 1) % 3}`); await game.until('ask') }); await clock(`${s}, right`, async () => { await game.touch(`card-${r}`); await game.until('done') }) }
    await game.playStep()
  }
  expect(slow).toEqual([])
})
test('the phone turns while the goat walks: the day goes on', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.day(); expect(await game.moment()).toBe(1); await game.touch('sun'); await game.go(700)
  for (const [width, height] of [[390, 700], [780, 360], [1280, 800], [360, 780]] as const) { await game.page.setViewportSize({ width, height }); await game.go(200) } await game.go(2500); expect(await game.moment()).toBe(2); await game.go(400); expect(await covered(game)).toEqual([]); await game.day(); expect(await game.moment()).toBe(3); game.clean()
})
test('many quick touches on the sun make one day at a time', async ({ game }) => { await enter(game, 'yours'); await game.until('play'); const [x, y] = await mid(game, 'sun'); for (let i = 0; i < 12; i++) { await game.page.touchscreen.tap(x, y); await game.go(120) } await game.go(3000); expect(await game.moment()).toBeLessThanOrEqual(2); expect((await game.saved()).reports).toEqual([]); game.clean() })
test('small pictures are whole', async ({ page }) => {
  const all: [string, string][] = [['sun', ring.sunPic], ['gate open', ring.gatePic(false)], ['gate closed', ring.gatePic(true)], ['circle', ring.ringWord()], ['cut circle', ring.ringWord(true)], ...Object.keys(ring.thing).map((id): [string, string] => [id, ring.thingPic(id)])]
  await page.setContent(all.map(([n, h]) => `<div data-n="${n}">${h}</div>`).join(''))
  expect(await page.evaluate(() => [...document.querySelectorAll<SVGSVGElement>('svg')].flatMap((s) => { const v = s.viewBox.baseVal, b = s.getBBox(); return b.x < v.x - 1 || b.x + b.width > v.x + v.width + 1 || b.y < v.y - 1 || b.y + b.height > v.y + v.height + 1 ? [`${s.closest('div')!.dataset.n}: ${[b.x, b.y, b.x + b.width, b.y + b.height].map(Math.round)}`] : [] }))).toEqual([])
})
test('everybody stands inside the frame of every picture; only a bed, a tub or mud on the floor may go below it', async ({ page }) => {
  const all: [string, string][] = []
  for (const story of ['hill', ...ch4.stories]) for (const m of [0, 1, 2, 3] as Moment[]) for (const shut of story === 'hill' ? [false, true] : [false]) for (const c of ['raincoat', 'farmer', 'firefly', 'frog'] as const) all.push([`${story} ${m} ${c}${shut ? ' closed' : ''}`, ring.momentPic(story, m, c, undefined, shut)])
  await page.setContent(`<style>svg{width:584px;height:424px}.sad{opacity:0}</style>${all.map(([n, h]) => `<div data-n="${n}">${h}</div>`).join('')}`)
  expect(await page.evaluate(() => [...document.querySelectorAll<SVGSVGElement>('svg')].flatMap((s) => {
    const f = s.querySelector(':scope>rect')!.getBoundingClientRect(), clip = s.querySelector('[clip-path]')!, who = [...clip.querySelectorAll<SVGGElement>(':scope>g[transform],:scope>g.glum>g[transform],:scope>g:not([transform]):not([class])>g[transform]')].map((g) => g.getBoundingClientRect()).filter((b) => b.width)
    const name = s.closest('div')!.dataset.n!, out = who.filter((b) => b.left < f.left - 4 || b.right > f.right + 4 || b.top < f.top - 4 || b.bottom > f.bottom + (/^(nap 2|mud 0|mud 2)/.test(name) ? 60 : 4)).map((b) => `${name}: leaves the frame ${[b.left - f.left, f.right - b.right, b.top - f.top, f.bottom - b.bottom].map(Math.round).join(' ')}`)
    return out
  }))).toEqual([])
})
test('no picture of a story shows the thing that is the answer: she has to think of it', () => {
  // The help is needed at moment 1, so that picture may not show it. `again` starts the story, so moment 3 may not show it.
  for (const t of Object.values(tales).filter((x) => x.id !== 'toybox')) for (const [m, id] of [[1, t.things.help], [3, t.things.again]] as const) {
    const parts = (h: string) => new Set([...h.matchAll(/ d="([^"]{24,})"/g)].map((x) => x[1]!)), shown = parts(ring.momentPic(t.id, m)), thing = parts(ring.thing[id]!())
    expect([...thing].filter((d) => shown.has(d)), `${t.id}, moment ${m}: ${id}`).toEqual([])
  }
})
