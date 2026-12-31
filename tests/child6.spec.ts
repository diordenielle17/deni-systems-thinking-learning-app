// Found by the reviewer who played 0.6.0 as a child would. Each test failed first.
import { expect, look, NOW, player, runAt, save, test, three, type Game } from './kit'
import type { Step } from '../src/flow/run'

const enter = async (g: Game, step: Step, more = {}) => { await g.open(save({ duck: player({ run: runAt(step), ...more }) })); await g.login() }
const tapAt = async (g: Game, id: string) => { const b = (await g.page.locator(`[data-id="${id}"]`).last().boundingBox())!; const at = [b.x + b.width / 2, b.y + b.height / 2] as const; await g.page.touchscreen.tap(...at); return at }
const refuse = (g: Game) => g.page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')) })
const opacity = (g: Game, q: string) => g.page.locator(q).first().evaluate((e) => Number(getComputedStyle(e).opacity))

for (const [width, height] of [[780, 360], [360, 780], [1280, 800]] as const) for (const gap of [300, 550, 800]) test(`a second touch ${gap} ms after the sheet has closed never answers for her: ${width} x ${height}`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await enter(game, 'guess0', { costume: 'frog' }); await game.until('ask'); const run = await game.run()
  for (const [open, shut] of [['menu', 'stay'], ['levels', 'stay'], ['leave', 'no']] as const) {
    await game.touch(open); await game.go(900); const [x, y] = await tapAt(game, shut); await game.go(gap); await game.page.touchscreen.tap(x, y); await game.go(500)
    expect(await game.phase(), `${open}, then ${shut} twice`).toBe('ask'); expect(await game.run()).toEqual(run); if (await game.page.locator('.cover').count()) await game.touch('stay'); await game.go(1500)
  }
  await game.touch('card-0'); await game.go(400); expect(await game.phase(), 'a real answer still counts').not.toBe('ask'); game.clean()
})
for (const [width, height] of [[780, 360], [360, 780]] as const) for (const id of ['leave', 'menu', 'levels']) test(`she closes the menu with a touch on ${id}: soon after, ${id} answers again: ${width} x ${height}`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await enter(game, 'guess0', { costume: 'frog' }); await game.until('ask'); const b = (await game.page.locator(`[data-id=${id}]`).boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2
  await game.touch('menu'); await game.go(900); await game.page.touchscreen.tap(x, y); await game.go(600); if (await game.page.locator('.cover').count()) return // here a card of the menu lies on that spot
  await game.page.touchscreen.tap(x, y); await game.go(300); expect(await game.page.locator('.cover').count()).toBe(1); game.clean()
})
test('an empty drum: nothing runs out any more, and the picture shows the empty drum', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.go(600); await game.touch('rain'); await game.touch('rain'); await game.touch('left'); await game.touch('right'); await game.untilLine('The drum is empty!')
  expect(await opacity(game, '.rain')).toBe(0); await game.page.waitForTimeout(350); for (const q of ['.streamL', '.streamR']) expect(await opacity(game, q), q).toBe(0)
  expect(await game.page.locator('.say svg').first().innerHTML(), 'no closed faucet: both are open').not.toContain('#b9868f'); game.clean()
})
test('a refused camera is something she can see: the camera sleeps, and the gallery glows', async ({ game }) => {
  await refuse(game); await game.open(save({ duck: player() })); await game.login(); const cam = game.page.locator('[data-id=camera]'), was = await cam.innerHTML(); await expect(cam).toHaveClass(/\bgo\b/); await game.touch('camera'); await game.go(500)
  expect(await cam.innerHTML()).not.toBe(was); await expect(cam).toHaveClass(/asleep/); await expect(cam).not.toHaveClass(/\bgo\b/); await expect(game.page.locator('[data-id=gallery]')).toHaveClass(/\bgo\b/); game.clean()
})
for (const way of ['no-photo', 'back']) test(`the page starts again while she takes a photo in the middle of a game: ${way} brings her back into it`, async ({ game }) => {
  await refuse(game); await enter(game, 'change'); await game.until('ask'); await game.touch('menu'); await game.go(600); await game.touch('do-face'); await game.touch('camera'); await game.page.reload(); await game.go(2500)
  expect(await game.has('no-photo')).toBe(true); await game.touch(way); await game.go(500); expect(await game.step()).toBe('change'); game.clean()
})
test('upright, "Hello again!" shows her big and in the middle', async ({ game }) => {
  await game.page.setViewportSize({ width: 360, height: 780 }); await game.open(save({ duck: player({ run: runAt('change'), lastSeen: NOW - 26 * 3_600_000, ideas: [{ level: '3B', key: '1-1-0', own: true }] }) })); await game.login(); await game.touch('no-photo'); await expect(game.page.locator('.what.hello')).toBeVisible()
  const [card, art] = await game.page.evaluate(() => { const c = document.querySelector('.what.hello .pick')!.getBoundingClientRect(), a = document.querySelector('.what.hello .pick svg')!.getBoundingClientRect(); return [c, a].map((r) => ({ mid: r.x + r.width / 2, w: r.width })) }) as [{ mid: number; w: number }, { mid: number; w: number }]
  expect(Math.abs(card.mid - art.mid)).toBeLessThan(4); expect(art.w).toBeGreaterThan(card.w * 0.7); game.clean()
})
test('the grown-up opens their page during the greeting: it stays open', async ({ game }) => {
  await game.open(save({ duck: player({ name: 'Lila', run: runAt('guess0') }) })); await game.touch('pic-duck'); await expect(game.page.locator('.title')).toHaveText('Hi, Lila!'); await game.touch('grown'); await game.go(6000); expect(await game.has('sum')).toBe(true); expect(await game.page.locator('[data-step]').count(), 'no game behind it').toBe(0); game.clean()
})
test("the phone's Back closes the What if cards and the friends first", async ({ game }) => {
  const back = async () => { await game.page.evaluate(() => history.back()); await game.go(700) }
  await enter(game, 'yours', { run: { ...runAt('yours'), ...three() } }); await game.until('play'); await game.go(1000); for (const [id, open] of [['what', '.what'], ['friends', '.tray']] as const) { await game.touch(id); await game.go(600); expect(await game.page.locator(open).count()).toBe(1); await back(); expect(await game.page.locator(open).count(), id).toBe(0); expect(await game.page.locator('.cover').count(), 'no question yet').toBe(0) }
  await back(); expect(await game.page.locator('.cover').getAttribute('data-cover'), 'now it asks').toBe('sure'); await back(); expect(await game.page.locator('.cover').count()).toBe(0); await game.go(1500); await back(); expect(await game.page.locator('.cover').count()).toBe(1); game.clean()
})
test('a picture that cannot be opened is explained to the grown-up', async ({ game }) => {
  await game.open(save({ duck: player() })); await game.login(); await game.page.locator('input[type=file]').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') }); await expect(game.page.locator('.note')).toContainText('could not be opened'); await look(game, 'a broken picture'); game.clean()
})
for (const [width, height] of [[360, 780], [780, 360], [780, 240]] as const) test(`a long name can be read in the menu: ${width} x ${height}`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await enter(game, 'guess0', { name: 'Ana Maria Joys' }); await game.go(3500); await game.until('ask'); await game.touch('menu'); await look(game, 'menu')
  const t = await game.page.locator('[data-id=do-name] .called').evaluate((e) => ({ size: parseFloat(getComputedStyle(e).fontSize), cut: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 })); expect(t.size).toBeGreaterThanOrEqual(12); expect(t.cut).toBe(false); game.clean()
})
