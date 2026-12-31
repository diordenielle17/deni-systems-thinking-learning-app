// Real life: calls, locked screens, closed tabs, full phones, refused cameras. She must never be stuck or lose progress.
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { STEPS } from '../src/flow/run'
import { expect, look, NOW, player, runAt, save, test, noBuiltInVoice } from './kit'

for (const s of STEPS.slice(0, -1)) test(`closed and opened again in ${s}: same place, same question`, async ({ game }) => {
  const run = { ...runAt(s), ...(s === 'change' ? { tried: [], misses: { change: 1 } } : {}) }
  await game.open(save({ duck: player({ run }) })); await game.login(); await game.go(1500)
  await game.page.reload(); await game.go(3000); await game.login(); expect(await game.step()).toBe(s)
  expect(await game.run()).toEqual(run); game.clean()
})
test('the phone locks in the middle of a question', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('try') }) })); await game.login(); await game.until('play')
  const hide = (h: boolean) => game.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h)
  await hide(true); await game.go(60_000); await hide(false); await game.tryIt(); expect(await game.step()).toBe('see'); game.clean()
})
test('the phone turns in every step, and nothing is lost or hidden', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('guess0') }) })); await game.login(); await game.until('ask')
  await game.page.setViewportSize({ width: 360, height: 780 }); await game.go(400); await look(game, 'question, upright'); await game.touch('card-0'); await game.go(700)
  await game.page.setViewportSize({ width: 780, height: 360 }); await game.go(400); await game.until('ask', 'done'); await look(game, 'question, on its side'); expect(await game.step()).toBe('guess0')
  await game.page.setViewportSize({ width: 360, height: 780 }); await game.go(300); await game.playStep(); await game.playStep(); await game.playStep(); expect(await game.step()).toBe('see'); game.clean()
})
for (const s of ['why', 'see', 'reason', 'happen', 'change', 'yours', 'know'] as const) test(`upright phone: ${s}`, async ({ game }) => {
  await game.page.setViewportSize({ width: 360, height: 780 }); await game.open(save({ duck: player({ run: runAt(s) }) })); await look(game, 'login'); await game.login(); await game.go(3000); await look(game, s); await game.until('ask', 'done', 'play'); await look(game, `${s} ready`); await game.playStep(1); game.clean()
})
test('upright phone: clothes, face, map, end', async ({ game }) => {
  await game.page.setViewportSize({ width: 360, height: 780 }); await game.open(); await game.login('bangka'); await look(game, 'name'); await game.touch('name-ok'); await look(game, 'clothes'); await game.touch('wear-farmer'); await look(game, 'face'); await game.touch('no-photo'); await look(game, 'map'); await game.touch('book'); await game.touch('leave'); game.clean()
})
test('two players take turns and never mix', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('happen', 5) }), gumamela: player({ costume: 'frog', run: runAt('guess1', 9) }) }))
  await game.login('duck'); expect(await game.step()).toBe('happen'); await game.playStep(); await game.leave(); await game.leave()
  await game.login('gumamela'); expect(await game.step()).toBe('guess1'); const d = await game.saved(); expect(d.players.duck!.run!.step).toBe('change'); expect(d.players.gumamela!.run!.seed).toBe(9); game.clean()
})
test('a save from an older version keeps everything', async ({ game }) => {
  await game.open(JSON.stringify({ v: 1, players: { duck: { costume: 'frog', lastSeen: NOW - 1000, plays: 2, done: ['3B'], ways: ['1-1-0', '0-0-0'], results: [] } } })); await game.login(); await game.touch('name-ok'); await game.touch('no-photo'); await game.touch('book')
  expect(await game.page.locator('.idea:not(.none)').count()).toBe(2); game.clean()
})
test('a damaged save starts fresh and keeps a copy', async ({ game }) => {
  await game.open('{"players":{"du'); await game.begin(); expect(await game.step()).toBe('why'); expect(await game.page.evaluate(() => localStorage.getItem('kislap.damaged'))).toContain('du'); game.clean()
})
test('storage is blocked: she plays, and only the grown-up is told', async ({ game }) => {
  await game.page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError') } }) })
  await game.open(); await game.begin(); await game.until('done'); await game.touch('go'); expect(await game.step()).toBe('look'); game.clean()
})
test('storage is full: she plays on', async ({ game }) => {
  await game.page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') } })
  await game.open(); await game.begin(); await game.until('done'); await game.touch('go'); expect(await game.step()).toBe('look'); game.clean()
})
test('sound cannot start: she plays on', async ({ game }) => {
  await game.page.addInitScript(() => { Object.defineProperty(window, 'AudioContext', { value: class { constructor() { throw new Error('no sound') } } }) })
  await game.open(); await game.begin(); await game.until('done'); game.clean()
})
test('the voice never answers: every line still ends', async ({ game }) => {
  await noBuiltInVoice(game)
  await game.page.addInitScript(() => { const s = window.speechSynthesis; Object.defineProperty(s, 'getVoices', { value: () => [{ lang: 'en-PH', localService: true, default: true, name: 'x', voiceURI: 'x' }] }); s.speak = () => undefined; Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { voice = null } }) })
  await game.open(save({ duck: player({ run: runAt('why') }) })); expect(await game.page.locator('.note').count(), 'no warning when there is a voice').toBe(0); await game.login(); await game.until('done'); await game.touch('go'); game.clean()
})
test('no voice: the grown-up is told on the first screen', async ({ game }) => { await noBuiltInVoice(game); await game.open(); await expect(game.page.locator('.note')).toContainText('Please read the words aloud'); game.clean() })

test('the camera is refused, then no photo', async ({ game }) => {
  await game.page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')) })
  await game.open(save({ duck: player() })); await game.login(); await game.touch('camera'); await game.go(500); await game.touch('no-photo'); expect(await game.step()).toBe('map'); game.clean()
})
test('a drawn test face is kept small, square and only once', async ({ game }) => {
  // A drawn face stands in for the camera. No real photo is ever used in a test.
  await game.page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d')!, t = () => { g.fillStyle = '#ffd0a3'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#222'; g.fillRect(560, 300, 30, 40); g.fillRect(690, 300, 30, 40) }; t(); setInterval(t, 50); return Promise.resolve(c.captureStream(20)) } })
  await game.open(save({ duck: player() })); await game.login(); await game.touch('camera'); await game.page.waitForFunction(() => (document.querySelector('video')?.videoWidth ?? 0) > 0); await look(game, 'camera'); await game.touch('snap'); await look(game, 'move your face'); await game.touch('plus'); await game.touch('minus'); await game.touch('keep')
  const face = (await game.saved()).players.duck!.face!; expect(face).toMatch(/^data:image\/jpeg/); expect(face.length).toBeLessThan(60_000)
  expect(await game.page.evaluate((f) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.src = f }), face)).toEqual([192, 192])
  expect(await game.page.evaluate(() => Object.keys(localStorage).filter((k) => localStorage.getItem(k)!.includes('data:image')))).toEqual(['kislap'])
  await game.leave(); await game.login(); await look(game, 'last face'); await game.touch('no-photo'); expect((await game.saved()).players.duck!.face, 'no photo removes the old one').toBeUndefined(); game.clean()
})
test('she closes the camera again', async ({ game }) => {
  await game.page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => { const c = document.createElement('canvas'); c.getContext('2d'); const s = c.captureStream(5); (window as unknown as { cam: MediaStream }).cam = s; return Promise.resolve(s) } })
  await game.open(save({ duck: player() })); await game.login(); await game.touch('camera'); await game.touch('cancel'); expect(await game.page.evaluate(() => (window as unknown as { cam: MediaStream }).cam.getTracks().every((t) => t.readyState === 'ended')), 'the camera is off').toBe(true); await game.touch('no-photo'); game.clean()
})
test('a broken or odd picture file changes nothing', async ({ game }) => {
  const dir = mkdtempSync(join(tmpdir(), 'pic-')), bad = join(dir, 'bad.jpg'), txt = join(dir, 'x.txt'); writeFileSync(bad, 'not a picture'); writeFileSync(txt, 'hello')
  await game.page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', { value: undefined }) })
  await game.open(save({ duck: player() })); await game.login()
  for (const f of [bad, txt]) { await game.page.setInputFiles('input[type=file]', f); await game.go(9000) }
  await game.touch('no-photo'); expect(await game.step()).toBe('map'); game.clean()
})
test('a huge picture becomes a small square', async ({ game }) => {
  await game.page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', { value: undefined }) })
  await game.open(save({ duck: player() })); await game.login()
  const big = Buffer.from((await game.page.evaluate(() => { const c = document.createElement('canvas'); c.width = 6000; c.height = 4000; const g = c.getContext('2d')!; g.fillStyle = '#ffd0a3'; g.fillRect(0, 0, 6000, 4000); return c.toDataURL('image/png') })).split(',')[1]!, 'base64')
  await game.page.setInputFiles('input[type=file]', { name: 'big.png', mimeType: 'image/png', buffer: big }); await game.page.waitForSelector('[data-id=keep]'); await game.touch('keep'); expect((await game.saved()).players.duck!.face!.length).toBeLessThan(60_000); game.clean()
})
test('the same place breaks twice: it starts fresh, and the green checks stay', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('change') }) })); await game.login()
  for (let i = 0; i < 2; i++) { await game.until('ask'); await game.page.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { error: new Error('broken') })) }); await game.go(300); if (!i) await game.touch('place-2') }
  expect(await game.page.locator('.way .stop.done').count(), 'on the island').toBe(3); await game.touch('place-2'); expect(await game.step()).toBe('why'); expect(await game.page.locator('.way .stop.done').count()).toBe(3)
})
test('a level breaks: back to the island, safe, with a clean report', async ({ game }) => {
  await game.open(save({ duck: player({ done: ['3B'], ideas: [{ level: '3B', key: '1-1-0', own: true }], run: runAt('guess0') }) })); await game.login(); await game.until('ask')
  const boom = () => game.page.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { error: new Error('broken at data:image/jpeg;base64,AAAA') })) })
  await boom(); await game.go(300); expect(await game.step()).toBe('map')
  let d = await game.saved(); expect(d.players.duck!.ideas).toHaveLength(1); expect(d.players.duck!.run!.step).toBe('guess0'); expect(d.reports).toHaveLength(1); expect(JSON.stringify(d.reports)).not.toContain('base64'); expect(d.reports[0]).toMatchObject({ step: 'guess0', level: '3B' })
  await game.touch('place-2'); await game.until('ask'); await boom(); await game.go(300); await game.touch('place-2'); d = await game.saved(); expect(d.players.duck!.run!.step, 'the same place broke twice, so it starts fresh').toBe('why'); expect(d.players.duck!.ideas).toHaveLength(1)
})
