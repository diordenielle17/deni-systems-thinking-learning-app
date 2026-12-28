// Found by reading the whole code again: a locked phone, an old page that is still open, quick touches and the camera.
import { expect, NOW, player, runAt, save, test, type Game } from './kit'

const hide = (game: Game, h: boolean) => game.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h)
const said = (game: Game) => game.page.locator('.say').innerText().catch(() => '')

for (const s of ['why', 'look', 'see', 'lesson', 'place', 'know'] as const) test(`the phone locks while Kislap explains (${s}): the story waits for her`, async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt(s) }) })); await game.login(); await game.go(600)
  const line = await said(game), phase = await game.phase(); expect(phase).toBe('watch')
  await hide(game, true); await game.go(15_000); expect(await said(game), 'nothing was said to a dark screen').toBe(line); await hide(game, false); await game.go(300)
  expect(await said(game)).toBe(line); expect(await game.phase()).toBe(phase)
  await game.until('done', 'play'); game.clean()
})
test('an old page that is still open never undoes newer progress', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('why') }) })); await game.login(); await game.until('done')
  // The same game was played further on another page of this browser.
  const far = save({ duck: player({ run: runAt('happen'), plays: 3, done: ['3B'] }) })
  await game.page.evaluate((d) => localStorage.setItem('kislap', d), JSON.stringify(far))
  await game.touch('go'); const p = (await game.saved()).players.duck!
  expect(p.plays, 'finished plays stay').toBe(3); expect(p.done).toEqual(['3B']); game.clean()
})
test('the app is open twice: the old page goes back to her picture with the newest game', async ({ game, context }) => {
  await game.open(save({ duck: player({ run: runAt('guess0') }) })); await game.login(); await game.until('ask')
  const other = await context.newPage(); await other.goto('/icon.svg'); await other.evaluate((d) => localStorage.setItem('kislap', d), JSON.stringify(save({ duck: player({ run: runAt('happen'), plays: 3, done: ['3B'] }) }))); await other.close()
  await game.go(300); expect(await game.has('pic-duck'), 'the pictures to log in').toBe(true); await game.login(); expect(await game.step()).toBe('happen'); game.clean()
})
test('the phone locks while a question lies over the story: both go on', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('place') }) })); await game.login(); await game.go(600); const line = await said(game)
  await game.touch('levels'); await hide(game, true); await game.go(15_000); await hide(game, false); await game.go(500); expect(await said(game)).toBe(line)
  await game.touch('stay'); expect(await said(game)).toBe(line); await game.until('done'); game.clean()
})
test('a photo that was erased on another page never comes back', async ({ game }) => {
  const face = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  await game.open(save({ duck: player({ face, run: runAt('why') }) })); await game.login(); await game.until('done')
  await game.page.evaluate(() => localStorage.removeItem('kislap'))
  await game.touch('go'); expect(await game.page.evaluate(() => localStorage.getItem('kislap') ?? ''), 'the photo is gone for good').not.toContain('data:image'); game.clean()
})
test('she touches the camera again while it still asks: no camera stays on', async ({ game }) => {
  await game.page.addInitScript(() => {
    const w = window as unknown as { cams: MediaStream[] }; w.cams = []
    navigator.mediaDevices.getUserMedia = () => new Promise((ok) => setTimeout(() => { const c = document.createElement('canvas'); c.getContext('2d'); const s = c.captureStream(5); w.cams.push(s); ok(s) }, 3000))
  })
  await game.open(save({ duck: player() })); await game.login(); await game.touch('camera'); await game.touch('camera'); await game.touch('camera'); await game.go(4000)
  await game.touch('cancel'); expect(await game.page.evaluate(() => (window as unknown as { cams: MediaStream[] }).cams.flatMap((s) => s.getTracks().map((t) => t.readyState)).filter((x) => x === 'live').length), 'cameras still on').toBe(0); game.clean()
})
test('the reminder: after a quick answer the question is not asked again', async ({ game }) => {
  // Counts the sound files that start. While the picture shows what happens, Kislap says nothing.
  await game.page.addInitScript(() => { const w = window as unknown as { played: number }; w.played = 0; const p = AudioBufferSourceNode.prototype, go = p.start; p.start = function (...a) { if (!this.loop) w.played++; return go.apply(this, a as []) } })
  const played = async () => { await game.page.waitForTimeout(150); return game.page.evaluate(() => (window as unknown as { played: number }).played) }
  await game.open(save({ duck: player({ lastSeen: NOW - 5 * 3600_000, plays: 1, done: ['3B'], stories: ['cookies'], results: [{ level: '3B', at: NOW - 5 * 3600_000, grade: 'alone', first: { happen: true }, story: 'cookies', seed: 5 }] }) }))
  await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder'); await game.until('ask'); await game.go(450); expect(await said(game)).not.toContain('?')
  const before = await played(); expect(before).toBeGreaterThan(0); await game.touch('card-0'); await game.go(1000); expect(await game.phase()).toBe('show'); expect(await played()).toBe(before); game.clean()
})
const back = async (game: Game) => { await game.page.evaluate(() => history.back()); await game.page.waitForTimeout(120); await game.go(450) }
test("the phone's Back in a level asks first, and No keeps her place", async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('guess0') }) })); await game.login(); await game.until('ask')
  await back(game); expect(await game.page.locator('[data-cover=sure]').innerText()).toContain('Are you sure?'); await game.touch('no'); expect(await game.step()).toBe('guess0'); expect(await game.phase()).toBe('ask')
  await back(game); await back(game); expect(await game.page.locator('[data-cover]').count(), 'Back closes what it opened').toBe(0)
  await back(game); await game.touch('yes'); expect(await game.step()).toBe('map'); await back(game); await game.touch('yes'); expect(await game.has('pic-duck')).toBe(true); game.clean()
})
test("the phone's Back closes the idea book and the grown-up page, and goes from the photo to the pictures to log in", async ({ game }) => {
  await game.open(save({ duck: player() })); await game.login(); await back(game); expect(await game.has('pic-duck')).toBe(true); await game.login(); await game.touch('no-photo')
  await game.touch('book'); expect(await game.step()).toBe('book'); await back(game); expect(await game.step()).toBe('map')
  await game.touch('grown'); expect(await game.has('digit-1')).toBe(true); await back(game); expect(await game.step()).toBe('map'); game.clean()
})
