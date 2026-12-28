// Found by the second reviewer: pictures that said something untrue, quick double touches, and a page that stays open for days.
import { expect, NOW, player, runAt, save, test, three, type Game } from './kit'

const FACE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const hide = (game: Game, h: boolean) => game.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h)
const said = (game: Game) => game.page.locator('.say').innerText().catch(() => '')
const drops = (game: Game) => game.page.evaluate(() => [...new Set([...document.querySelectorAll('.play .drop,.play .flow')].map((e) => getComputedStyle(e).animationPlayState))].join())
const mid = async (game: Game, id: string) => { const b = (await game.page.locator(`[data-id="${id}"]`).boundingBox())!; return [Math.min(779, b.x + b.width / 2), b.y + b.height / 2] as const }
/** Two quick touches on the same spot, as an excited child does. */
const twice = async (game: Game, id: string) => { const [x, y] = await mid(game, id); await game.page.touchscreen.tap(x, y); await game.go(160); await game.page.touchscreen.tap(x, y); await game.go(700) }

for (const [s, phase] of [['guess0', 'ask'], ['tell', 'tell'], ['reason', 'ask'], ['see', 'done'], ['look', 'done']] as const) test(`rain and water always stop together: ${s}`, async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt(s) }) })); await game.login(); if (s === 'look') { await game.until('play'); expect(await drops(game)).toBe('paused'); await game.touch('left') }
  await game.until(phase); await game.go(300); expect(await drops(game), 'the water stands still, so the rain does too').toBe('paused')
  if (s === 'guess0') { await game.touch('card-0'); await game.go(300); expect(await drops(game), 'both move while she watches').toBe('running') }
  game.clean()
})
test('rain and water start together when she touches a faucet', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('try') }) })); await game.login(); await game.until('play'); expect(await drops(game)).toBe('paused'); await game.touch('left'); await game.go(400); expect(await drops(game)).toBe('running'); game.clean()
})

test('a double touch on her picture, lying down and upright, never throws her photo away', async ({ game }) => {
  await game.open(save({ carabao: player({ face: FACE }), bangka: player({ face: FACE }), duck: player({ face: FACE }), gumamela: player({ face: FACE }) }))
  for (const [w, h] of [[390, 700], [780, 360], [360, 780]] as const) for (const id of ['carabao', 'bangka', 'duck', 'gumamela'] as const) {
    await game.page.setViewportSize({ width: w, height: h }); await game.go(300)
    const [x, y] = await mid(game, `pic-${id}`), b = (await game.page.locator(`[data-id="pic-${id}"]`).boundingBox())!
    for (const dx of [-0.3, 0.3]) { await game.page.touchscreen.tap(x + dx * b.width, y); await game.go(160); await game.page.touchscreen.tap(x + dx * b.width, y); await game.go(700)
      expect((await game.saved()).players[id]!.face, `${id} at ${w} x ${h}`).toBe(FACE); expect(await game.has('no-photo'), 'the photo screen waits for her').toBe(true)
      await game.page.reload(); await game.go(3000) }
  }
  game.clean()
})
test('a button that appears by itself works at once', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('why') }) })); await game.login(); await game.until('done'); await game.touch('go'); expect(await game.step()).toBe('look'); game.clean()
})
test('a double touch opens a list or a question, and it stays open', async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('yours'), ...three() } }) })); await game.login(); await game.until('play'); await game.go(1500)
  await twice(game, 'what'); expect(await game.has('if-dry'), 'the what-if cards wait for her').toBe(true); await game.touch('if-dry')
  await twice(game, 'levels'); expect(await game.page.locator('[data-cover=list]').count(), 'the level list').toBe(1); await game.touch('stay')
  await twice(game, 'leave'); expect(await game.page.locator('[data-cover=sure]').count(), 'the question').toBe(1); await game.touch('no'); game.clean()
})

test('the page stays open overnight: her picture first, then the reminder, and no good night', async ({ game }) => {
  const results = [{ level: '3B', at: NOW - 9e7, grade: 'alone' as const, first: { happen: true }, story: 'cookies', seed: 5 }]
  await game.open(save({ duck: player({ run: runAt('yours', 9), plays: 1, done: ['3B'], stories: ['cookies'], results }) })); await game.login(); await game.until('play')
  await hide(game, true); await game.page.clock.fastForward(20 * 3600_000); await hide(game, false); await game.go(500)
  expect(await game.has('pic-duck'), 'the pictures to log in').toBe(true); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder'); game.clean()
})
test('time with a locked phone does not make the island go to sleep', async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('yours'), ...three() } }) })); await game.login(); await game.until('play'); await game.untilLine('You found three ways!')
  await hide(game, true); await game.page.clock.fastForward(20 * 60_000); await hide(game, false); await game.go(3000)
  await game.touch('go'); await game.go(3000); await game.touch('go'); expect(await game.step()).toBe('end'); expect(await said(game)).not.toContain('Good night'); game.clean()
})

const fakeCamera = (game: Game) => game.page.addInitScript(() => { const w = window as unknown as { cams: MediaStream[] }; w.cams = []; navigator.mediaDevices.getUserMedia = () => { const c = document.createElement('canvas'); c.getContext('2d'); const s = c.captureStream(5); w.cams.push(s); return Promise.resolve(s) } })
const camerasOn = (game: Game) => game.page.evaluate(() => (window as unknown as { cams: MediaStream[] }).cams.flatMap((s) => s.getTracks()).filter((t) => t.readyState === 'live').length)
test('the camera goes off when the phone locks, and when nobody takes a photo', async ({ game }) => {
  await fakeCamera(game); await game.open(save({ duck: player() })); await game.login()
  await game.touch('camera'); expect(await camerasOn(game)).toBe(1); await hide(game, true); expect(await camerasOn(game), 'locked').toBe(0); await hide(game, false); await game.go(600); expect(await game.has('camera')).toBe(true)
  await game.touch('camera'); expect(await camerasOn(game)).toBe(1); await game.go(65_000); expect(await camerasOn(game), 'after a minute').toBe(0); expect(await game.has('no-photo')).toBe(true); game.clean()
})

for (const id of ['left', 'right', 'rain'] as const) test(`a friend never blocks what she plays with: ${id}`, async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('yours'), ...three() } }) })); await game.login(); await game.until('play'); await game.go(1500); await game.touch('friends'); await game.touch('add-frog')
  const cdp = await game.page.context().newCDPSession(game.page), [x, y] = await mid(game, 'sticker-0'), [tx, ty] = await mid(game, id), at = (px: number, py: number) => [{ x: px, y: py, id: 0 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x, y) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at((x + tx) / 2, (y + ty) / 2) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(tx, ty) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await game.go(500); await game.touch(id); game.clean()
})
for (const place of ['wide', 'mid', 'tall'] as const) test(`a friend saved on a faucet steps aside: ${place}`, async ({ game }) => {
  const [w, h] = place === 'wide' ? [900, 360] : place === 'mid' ? [1024, 700] : [390, 700]; await game.page.setViewportSize({ width: w!, height: h! })
  await game.open(save({ duck: player({ run: runAt('yours'), stickers: [{ k: 'frog', x: 590, y: 505, c: 0, place }] }) })); await game.login(); await game.until('play'); await game.go(1500)
  expect(await game.page.locator('.level').getAttribute('data-place')).toBe(place); await game.touch('left'); game.clean()
})
test('eight friends are there: a new one still comes', async ({ game }) => {
  const stickers = Array.from({ length: 8 }, (_, i) => ({ k: 'frog', x: 300 + i * 140, y: 740, c: 0, place: 'wide' }))
  await game.open(save({ duck: player({ run: { ...runAt('yours'), ...three() }, stickers }) })); await game.login(); await game.until('play'); await game.go(1500); await game.touch('friends'); await game.page.locator('.tray .tap').last().waitFor(); const id = (await game.page.locator('.tray .tap').last().getAttribute('data-id'))!
  await game.touch(id); const s = (await game.saved()).players.duck!.stickers; expect(s.length).toBe(8); expect(s.at(-1)!.k).toBe(id.slice(4)); game.clean()
})

test('four ways found: Kislap does not say three', async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('yours'), ways: ['0-0-0', '1-1-0', '1-0-1'] } }) })); await game.login(); await game.until('play'); await game.go(2000)
  await game.touch('rain'); await game.touch('left'); await game.touch('right'); const lines = new Set<string>()
  for (let i = 0; i < 60; i++) { if ((await game.run())!.ways.length === 4) lines.add(await said(game)); await game.go(250) }
  expect([...lines].join(' '), 'she has found the fourth').toContain('You found four ways!'); expect([...lines].join(' ')).not.toContain('three ways'); game.clean()
})
test('the drum is empty while it rains: Kislap does not say there is no water', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('yours') }) })); await game.login(); await game.until('play'); await game.go(1500); await game.touch('left'); await game.touch('right'); const lines = new Set<string>()
  for (let i = 0; i < 60; i++) { lines.add(await said(game)); await game.go(250) }
  expect([...lines].join(' ').toLowerCase()).toContain('empty'); expect([...lines].join(' ')).not.toContain('No more water'); game.clean()
})
test('a closed page before the reminder does not lose the reminder', async ({ game }) => {
  const results = [{ level: '3B', at: NOW - 9e7, grade: 'alone' as const, first: { happen: true }, story: 'cookies', seed: 5 }]
  await game.open(save({ duck: player({ lastSeen: NOW - 5 * 3600_000, plays: 1, done: ['3B'], stories: ['cookies'], results }) })); await game.login(); expect(await game.has('no-photo')).toBe(true)
  await game.page.reload(); await game.go(3000); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder')
  await game.page.reload(); await game.go(3000); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder'); game.clean()
})
test('after a sleeping place the map says again where to go', async ({ game }) => {
  await game.open(save({ duck: player() })); await game.login(); await game.touch('no-photo'); await game.touch('place-1'); expect(await said(game)).toContain('sleeping'); await game.go(7000); expect(await said(game)).toContain('Touch the glowing drum!'); game.clean()
})
