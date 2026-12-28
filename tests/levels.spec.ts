// The grown-up asked: "add some markers or legend what level are we, and an option to go back a level if it is not understood.
// An option bar of the available levels, a green check marker for the levels we finished. A confirmation: are you sure? yes and no."
import { ch3b } from '../src/levels/ch3b'
import { PARTS, planOf, STEPS, type Step } from '../src/flow/run'
import index from '../voice/en/lines.json' with { type: 'json' }
import { covered, expect, look, NOW, player, runAt, save, test, type Game } from './kit'

const lines = index as Record<string, { ms: number } | undefined>
const enter = async (g: Game, step: Step, more = {}) => { await g.open(save({ duck: player({ run: runAt(step), ...more }) })); await g.login() }
/** What the bar shows, one letter for each level: x is finished, o is where she is, . comes later. */
const bar = (g: Game, q = '.way .stop') => g.page.locator(q).evaluateAll((l) => l.map((e) => (e.classList.contains('here') ? 'o' : e.classList.contains('done') ? 'x' : e.classList.contains('later') ? '.' : '-')).join(''))
const label = (g: Game) => g.page.locator('.way b').innerText()
const cover = (g: Game) => g.page.locator('.cover').count()
const water = (g: Game) => g.page.locator('[data-p=water]').getAttribute('transform')
const said = (g: Game) => g.page.evaluate(() => (window as unknown as { said: string[] }).said)
const FINISHED = { done: ['3B'], plays: 1, stories: ['eggs'], results: [{ level: '3B', at: NOW, grade: 'alone' as const, first: {}, story: 'eggs', seed: 4 }] }

test('the bar says which level this is, with a check for every finished one, all the way through', async ({ game }) => {
  await game.open(); await game.begin(); const seen: string[] = []
  for (let i = 0; i < 40 && (await game.step()) !== 'end'; i++) {
    const s = (await game.step()) as Step, n = PARTS.findIndex((p) => p.includes(s)); expect(await label(game), s).toBe(`Level ${n + 1}`); expect(await bar(game), s).toBe('xxxxx'.slice(0, n) + 'o' + '....'.slice(n)); seen.push(s); await game.playStep(); await game.go(600)
  }
  expect(seen).toEqual(STEPS.filter((s) => s !== 'home')); await game.touch('go')
  expect(await bar(game), 'on the island every level is finished').toBe('xxxxx'); expect(await label(game)).toBe('Levels'); await look(game, 'map'); game.clean()
})
test('she goes back to a level she did not understand, and forward again', async ({ game }) => {
  await enter(game, 'happen'); await game.until('ask'); const old = (await game.run())!
  await game.touch('levels'); expect(await bar(game, '.picks .lv')).toBe('xxxo.'); await game.touch('level-2'); await expect(game.page.locator('.ask')).toHaveText('Go to level 2?Are you sure?'); await game.touch('yes')
  expect(await cover(game)).toBe(0); expect(await game.step()).toBe('guess0'); expect(await label(game)).toBe('Level 2'); expect(await bar(game), 'the checks stay').toBe('xox-.')
  const run = (await game.run())!; expect(run.seed, 'new questions').not.toBe(old.seed); expect(planOf(ch3b, run).story).not.toBe(planOf(ch3b, old).story)
  await game.playStep(); expect(await game.step()).toBe('guess1')
  await game.touch('levels'); await game.touch('level-4'); await game.touch('yes'); expect(await game.step()).toBe('place'); expect(await bar(game)).toBe('xxxo.')
  for (const s of ['place', 'happen', 'change', 'know'] as const) { expect(await game.step()).toBe(s); await game.playStep() } expect(await game.step()).toBe('yours'); game.clean()
})
test('she starts the level she is in again', async ({ game }) => { await enter(game, 'reason'); await game.until('ask'); const a = (await game.run())!.seed; await game.touch('levels'); await game.touch('level-3'); await game.touch('yes'); expect(await game.step()).toBe('try'); expect((await game.run())!.seed).not.toBe(a); await game.tryIt(); expect(await game.step()).toBe('see'); game.clean() })
for (const s of STEPS.filter((x) => x !== 'home')) test(`"No" puts her back where she was, and the game goes on: ${s}`, async ({ game }) => {
  await enter(game, s); await game.go(900); const run = await game.run(), line = await game.page.locator('.say').innerText()
  await game.touch('levels'); await game.go(25_000); expect(await game.step(), 'nothing moves while she looks').toBe(s); expect(await game.page.locator('.say').innerText()).toBe(line)
  await game.touch('level-1'); await game.go(3000); await game.touch('no'); expect(await cover(game)).toBe(0); expect(await game.run(), 'nothing is lost').toEqual(run); expect(await game.page.locator('.say').innerText()).toBe(line)
  await game.playStep(); expect(await game.step(), 'the game goes on').not.toBe(s); expect((await game.saved()).reports, 'and the guards had nothing to repair').toEqual([]); game.clean()
})
test('the water waits too', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.go(1500); await game.touch('levels'); const a = await water(game); await game.go(20_000); expect(await water(game)).toBe(a)
  await game.touch('stay'); await game.go(2500); expect(await water(game), 'and then it goes on').not.toBe(a); game.clean()
})
for (const s of ['why', 'look', 'guess0'] as const) test(`opening and closing the list again and again is no fault of the game: ${s}`, async ({ game }) => {
  await enter(game, s); for (let i = 0; i < 24; i++) { await game.touch('levels'); await game.go(300); await game.touch('stay'); await game.go(1200) }
  expect(await game.step()).toBe(s); expect((await game.saved()).reports, 'the guard had no reason to step in').toEqual([]); await game.playStep(); expect(await game.step()).not.toBe(s); game.clean()
})
test('the sentence that was cut off is said again, and only one voice speaks', async ({ game }) => {
  await game.page.addInitScript(() => { const w = window as unknown as { said: string[] }; w.said = []; const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a: []) { if (!this.loop) w.said.push(this.buffer!.duration.toFixed(2)); return s.apply(this, a) } })
  await enter(game, 'why'); await game.go(700); const first = (await said(game)).at(-1)!, n = (await said(game)).length
  await game.touch('levels'); await game.go(6000); const list = (await said(game)).slice(n); expect(list, 'only "Pick a level."').toHaveLength(1); expect(list[0]).not.toBe(first)
  await game.touch('stay'); expect((await said(game)).slice(n + 1)).toEqual([first]); await game.playStep(); game.clean()
})
test('a level that comes later stays closed: it wiggles and Kislap says why', async ({ game }) => {
  await enter(game, 'guess0'); await game.until('ask'); const run = await game.run(); await game.touch('levels')
  for (const n of [3, 4, 5, 5]) { await game.touch(`level-${n}`); await expect(game.page.locator('.ask')).toHaveText('This one is still sleeping.'); await expect(game.page.locator(`[data-id=level-${n}]`)).toHaveClass(/wiggle/); expect(await game.has('yes')).toBe(false) }
  await game.touch('stay'); expect(await game.run()).toEqual(run); game.clean()
})
test('going home asks first: no stays, yes goes, and her place is kept', async ({ game }) => {
  await enter(game, 'change'); await game.until('ask'); const run = await game.run()
  await game.touch('leave'); await expect(game.page.locator('.ask')).toHaveText('Go to the island?Are you sure?'); await game.touch('no'); expect(await game.step()).toBe('change')
  await game.touch('leave'); await game.touch('yes'); expect(await game.step()).toBe('map'); expect(await game.run()).toEqual(run); expect(await label(game)).toBe('Level 4')
  await game.touch('leave'); await expect(game.page.locator('.ask')).toHaveText('Change the player?Are you sure?'); await game.touch('no'); expect(await game.step()).toBe('map')
  await game.touch('place-2'); expect(await game.step(), 'the drum brings her back to the same question').toBe('change'); game.clean()
})
test('quick fingers never say yes by accident', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.touch('leave'); const y = (await game.page.locator('[data-id=yes]').boundingBox())!; await game.touch('no'); const run = await game.run()
  const hit = async () => { await game.page.touchscreen.tap(y.x + y.width / 2, y.y + y.height / 2) }
  await game.page.locator('[data-id=leave]').tap({ noWaitAfter: true }); await hit(); await game.go(150); await hit(); await game.go(150); expect(await game.step()).toBe('yours'); expect(await cover(game), 'the question is still open').toBe(1); await game.go(500)
  await hit(); await game.go(300); expect(await game.step(), 'a calm yes works').toBe('map'); expect(await game.run()).toEqual(run); game.clean()
})
test('touching beside the list or the question closes it', async ({ game }) => { await enter(game, 'guess0'); await game.until('ask'); for (const id of ['levels', 'leave']) { await game.touch(id); expect(await cover(game)).toBe(1); await game.page.touchscreen.tap(390, 356); await game.go(500); expect(await cover(game)).toBe(0) } expect(await game.step()).toBe('guess0'); game.clean() })
test('after the whole game she can pick any level from the island, and nothing is claimed that she did not do', async ({ game }) => {
  await game.open(save({ duck: player({ ...FINISHED, lastSeen: NOW - 45 * 60_000 }) })); await game.login(); await game.touch('no-photo'); expect(await bar(game)).toBe('xxxxx')
  await game.touch('levels'); expect(await bar(game, '.picks .lv')).toBe('xxxxx'); await game.touch('level-5'); await game.touch('yes'); expect(await game.step()).toBe('yours'); await game.playStep(); await game.go(1500); expect(await game.step()).toBe('end')
  const p = (await game.saved()).players.duck!; expect(p.plays).toBe(2); expect(p.results, 'she answered no questions this time').toHaveLength(1); game.clean()
})
test('a break of some hours starts the lesson again but keeps the checks', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('try'), lastSeen: NOW - 3 * 3600_000 }) })); await game.login(); await game.touch('no-photo'); await game.touch('place-2'); expect(await game.step()).toBe('why'); expect(await bar(game)).toBe('ox-..'); game.clean()
})
test('the phone turns while the question is open: it still fits, and yes still works', async ({ game }) => {
  await enter(game, 'place'); await game.go(900); await game.touch('levels'); await look(game, 'list'); await game.page.setViewportSize({ width: 360, height: 780 }); await game.go(1500); await look(game, 'list, upright'); await game.touch('level-1')
  await game.page.setViewportSize({ width: 800, height: 240 }); await game.go(1500); await look(game, 'question, very low'); await game.touch('yes'); expect(await game.step()).toBe('why'); expect((await game.saved()).reports).toEqual([]); game.clean()
})
test('it all works without a sound', async ({ game }) => { await game.open(save({ duck: player({ run: runAt('place') }) }, { sound: false })); await game.login(); await game.touch('levels'); await game.touch('level-3'); await game.touch('yes'); expect(await game.step()).toBe('try'); await game.leave(); expect(await game.step()).toBe('map'); game.clean() })

// Found by the reviewer of the level bar (28 Dec 2026).
const hide = (g: Game, h: boolean) => g.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h)
for (const how of ['the list is open', 'the phone is locked'] as const) test(`she sees the water move before the mark comes, also when ${how} in between`, async ({ game }) => {
  await enter(game, 'guess0'); await game.until('ask'); const q = planOf(ch3b, (await game.run())!).guesses[0]!, before = await water(game); await game.touch(`card-${q.right}`)
  if (how === 'the list is open') { await game.touch('levels'); await game.go(8000); await game.touch('stay') } else { await hide(game, true); await game.go(8000); await hide(game, false) }
  await game.go(300); expect(await game.page.locator('.mark').count(), 'no mark before she has seen it').toBe(0); expect(await game.phase()).toBe('show')
  await game.until('done'); expect(await game.page.locator('.mark.right').count()).toBe(1); if (q.flows.in !== q.flows.out) expect(await water(game), 'the water has moved').not.toBe(before); expect((await game.saved()).reports).toEqual([]); game.clean()
})
for (const [width, height] of [[780, 360], [390, 700], [1280, 800], [800, 240]] as const) test.describe(`quick fingers, ${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  for (const id of height < 300 ? ['levels'] : ['levels', 'leave']) test(`two quick touches on ${id} count as one: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'change'); await game.until('ask'); const b = (await game.page.locator(`[data-id=${id}]`).boundingBox())!, hit = () => game.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
    await hit(); await game.go(180); await hit(); await game.go(600); expect(await game.page.locator('.cover').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.cover)), 'it stays open').toEqual([id === 'levels' ? 'list' : 'sure']); game.clean()
  })
  for (const step of ['change', 'yours', 'see'] as const) test(`two quick touches on go on, or on no, do not touch the game below (${step}): ${width} x ${height}`, async ({ game }) => {
    await enter(game, step); await game.until('ask', 'play', 'done'); await game.go(600); const look = () => game.page.evaluate(() => [document.querySelector('svg.play')!.getAttribute('class'), document.querySelector('[data-step]')!.getAttribute('data-step'), document.querySelectorAll('.tray,.what,.cover').length]), run = await game.run(), was = await look()
    for (const id of ['stay', 'no']) {
      await game.touch('levels'); if (id === 'no') await game.touch('level-1'); const b = (await game.page.locator(`[data-id=${id}]`).boundingBox())!, hit = () => game.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
      await hit(); await game.go(180); await hit(); await game.go(600); expect(await look(), id).toEqual(was); expect(await game.run(), id).toEqual(run)
    }
    game.clean()
  })
  test(`touching the same card again and again never says yes: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'yours'); await game.until('play'); const run = await game.run()
    for (const n of [1, 2, 3, 4, 5]) {
      await game.touch('levels'); const c = (await game.page.locator(`[data-id=level-${n}]`).boundingBox())!
      await game.touch(`level-${n}`); const y = (await game.page.locator('[data-id=yes]').boundingBox())!; await game.touch('no'); await game.go(500)
      const x0 = Math.max(c.x, y.x), x1 = Math.min(c.x + c.width, y.x + y.width), y0 = Math.max(c.y, y.y), y1 = Math.min(c.y + c.height, y.y + y.height); if (x1 - x0 < 8 || y1 - y0 < 8) continue
      await game.touch('levels'); for (let i = 0; i < 6; i++) { await game.page.touchscreen.tap((x0 + x1) / 2, (y0 + y1) / 2); await game.go(520) }
      expect(await game.run(), `level ${n}`).toEqual(run); expect(await cover(game)).toBe(1); await game.go(1500); await game.touch('no')
    }
    game.clean()
  })
  test(`Kislap says it again, on the list and on the question: ${width} x ${height}`, async ({ game }) => {
    await game.page.addInitScript(() => { const w = window as unknown as { said: string[] }; w.said = []; const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a: []) { if (!this.loop) w.said.push(this.buffer!.duration.toFixed(2)); return s.apply(this, a) } })
    await enter(game, 'change'); await game.until('ask'); const old = (await game.page.locator('[data-id=hear]').boundingBox())!, place = (b: { x: number; y: number }) => [Math.round(b.x), Math.round(b.y)]
    for (const [open, line] of [['levels', 'Pick a level.'], ['level-2', 'Go to level 2? Are you sure?']] as const) {
      await game.touch(open); await game.go(4000); const n = (await said(game)).length, k = game.page.locator('.cover [data-id=hear]'), b = (await k.boundingBox({ timeout: 2000 }))!; expect(place(b), 'always in the same place').toEqual(place(old))
      await game.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await game.go(500); await game.page.waitForTimeout(150); const now = (await said(game)).slice(n); expect(now, line).toHaveLength(1); expect(Math.abs(+now[0]! * 1000 - lines[line]!.ms)).toBeLessThan(90); expect(await cover(game), 'and it stays open').toBe(1)
    }
    await game.touch('no'); expect(await cover(game)).toBe(0); game.clean()
  })
})
test('a line from the island is not finished inside the level she picks', async ({ game }) => {
  await game.page.addInitScript(() => { const w = window as unknown as { said: string[] }; w.said = []; const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a: []) { if (!this.loop) w.said.push(this.buffer!.duration.toFixed(2)); return s.apply(this, a) } })
  await enter(game, 'reason'); await game.until('ask'); await game.leave(); await game.go(3500); await game.touch('hear'); await game.touch('levels'); await game.touch('level-2'); await game.go(3000); const n = (await said(game)).length
  await game.touch('yes'); await game.go(3000); await game.page.waitForTimeout(150); const map = lines['Touch the glowing drum!']!.ms; expect((await said(game)).slice(n).filter((x) => Math.abs(+x * 1000 - map) < 15)).toEqual([]); game.clean()
})

const sizes = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280], [800, 240], [660, 200], [740, 280], [390, 600], [360, 500], [600, 620]] as const
for (const [width, height] of sizes) test.describe(`${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  test(`the bar, the list and the question fit: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'change'); await game.until('ask'); await look(game, 'level'); expect(await covered(game)).toEqual([])
    const signs = await game.page.locator('.way .stop').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width)); expect(Math.min(...signs), 'big enough to see').toBeGreaterThanOrEqual(20)
    await game.touch('levels'); await look(game, 'list'); expect(await game.page.locator('.say').evaluate((e) => getComputedStyle(e).opacity), 'the old words do not shine through').toBe('0'); await game.touch('level-5'); await look(game, 'still sleeping'); await game.touch('level-2'); await look(game, 'question'); await game.touch('no')
    await game.leave(); expect(await game.step()).toBe('map'); await look(game, 'map'); await game.touch('levels'); await look(game, 'list on the map'); if (!(await game.page.locator('.picks [data-id=leave]').count())) await game.touch('stay'); await game.touch('leave'); await look(game, 'change player'); await game.touch('yes'); expect(await game.has('pic-duck')).toBe(true)
    expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
  })
  test(`every way she finds has room for its words: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'yours'); await game.until('play'); await look(game, 'the start')
    for (const [name, ids] of [['one in, one out', ['left']], ['two in, two out', ['rain', 'right']], ['the secret way', ['rain', 'left', 'right']]] as const) { for (const id of ids) await game.touch(id); await game.until('play'); for (let i = 0; i < 9; i++) { await game.go(700); await look(game, `${name}, ${i}`) } }
    expect(await game.page.locator('.slot.lit').count()).toBe(3); expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
  })
})
