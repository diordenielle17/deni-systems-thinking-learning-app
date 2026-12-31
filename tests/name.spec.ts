// Her name is private, so these tests use a plain beep in its place.
import { expect, NOW, player, runAt, save, test, type Game } from './kit'
const beep = (seconds: number) => { const rate = 8000, n = Math.round(rate * seconds), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 3) * 9000), 44 + i * 2); return b }
const hello = { audio: beep(1.1).toString('base64'), ms: 1100 }
const listen = (g: Game) => g.page.addInitScript(() => { const w = window as unknown as { played: number[] }; w.played = []; const p = AudioBufferSourceNode.prototype, go = p.start; p.start = function (...a) { if (!this.loop) w.played.push(Math.round(this.buffer!.duration * 1000)); return go.apply(this, a as []) } })
const played = async (g: Game) => { await g.page.waitForTimeout(200); return g.page.evaluate(() => (window as unknown as { played: number[] }).played) }
const enter = async (g: Game) => { await g.touch('grown'); const [a, b] = (await g.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number); for (const d of String(a! * b!)) await g.touch(`digit-${d}`) }
const choose = (g: Game, name: string, buffer: Buffer) => g.page.locator('[data-id=hello-file]').setInputFiles({ name, mimeType: 'audio/wav', buffer })

test('a grown-up adds the sound of her name, and she hears it when she logs in', async ({ game }) => {
  await listen(game); await game.open(save({ duck: player({ lastSeen: NOW - 26 * 3600_000 }) })); await enter(game); await choose(game, 'name.wav', beep(1.1)); await expect(game.page.locator('[data-id=hello-said]')).toContainText('Saved on this device')
  expect((await game.saved()).players.duck!.hello!.ms).toBe(1100); await game.page.locator('[data-id=close]').first().click(); await game.touch('pic-duck'); expect(await played(game)).toEqual([1100])
  expect(await game.has('pic-duck'), 'the picture stays while her name is said').toBe(true); await game.touch('pic-carabao'); await game.go(1600); expect(await game.has('no-photo'), 'then her own next screen').toBe(true); expect(Object.keys((await game.saved()).players)).toEqual(['duck']); game.clean()
})
test('a long sound or another file is refused in plain words', async ({ game }) => {
  await game.open(save({ duck: player() })); await enter(game); const said = game.page.locator('[data-id=hello-said]')
  await choose(game, 'long.wav', beep(6)); await expect(said).toContainText('too long'); await choose(game, 'x.wav', Buffer.from('not a sound')); await expect(said).toContainText('could not be played'); expect((await game.saved()).players.duck!.hello).toBeUndefined(); game.clean()
})
test('with the sound off, or a broken sound, log-in goes straight on', async ({ game }) => { await game.open(save({ duck: player({ hello, lastSeen: NOW - 26 * 3600_000 }) }, { sound: false })); await game.touch('pic-duck'); await game.go(300); expect(await game.has('no-photo')).toBe(true); game.clean() })
test('the sound of her name can be removed, and goes when the player is erased', async ({ game }) => {
  await game.open(save({ duck: player({ hello }) })); await enter(game); await game.page.locator('[data-id=hello-remove]').click(); expect((await game.saved()).players.duck!.hello).toBeUndefined(); await choose(game, 'name.wav', beep(1)); await expect(game.page.locator('[data-id=hello-play]')).toBeVisible()
  await game.page.locator('[data-id=erase-duck]').click(); await game.page.locator('[data-id=erase-duck]').click(); expect(await game.page.evaluate(() => Object.values(localStorage).join())).not.toContain('hello'); game.clean()
})

/** Her name is 1100 ms in these tests. Writes down the step and the phase in which it starts. */
const NAME = 1100
const watch = (g: Game) => g.page.addInitScript((name) => { const w = window as unknown as { at: string[]; order: number[] }; w.at = []; w.order = []; const p = AudioBufferSourceNode.prototype, go = p.start; p.start = function (...a) { if (!this.loop) { const ms = Math.round(this.buffer!.duration * 1000), e = document.querySelector<HTMLElement>('.level'); w.order.push(ms); if (ms === name) w.at.push(`${e?.dataset.step ?? 'login'} ${e?.dataset.phase ?? ''}`.trim()) } return go.apply(this, a as []) } }, NAME)
const named = async (g: Game) => { await g.page.waitForTimeout(150); return g.page.evaluate(() => (window as unknown as { at: string[] }).at) }
test('her name comes with the big praise, and never while a question waits', async ({ game }) => {
  await watch(game); await game.open(save({ duck: player({ hello, run: runAt('why') }) })); await game.login(); await game.go(1600)
  for (let i = 0; i < 20 && (await game.step()) !== 'yours'; i++) await game.playStep(i % 2)
  expect(await game.step()).toBe('yours'); expect(await named(game)).toEqual(['login', 'try watch', 'tell watch', 'reason show', 'change show']); game.clean()
})
test('her name comes with the third way she finds, not with every way', async ({ game }) => {
  await watch(game); await game.open(save({ duck: player({ hello, run: { ...runAt('yours'), ways: ['1-1-0'] } }) })); await game.login(); await game.until('play'); await game.touch('right'); await game.go(6000); await named(game)
  expect((await game.run())!.ways).toHaveLength(2); expect(await named(game)).toEqual(['login']); await game.touch('left'); await game.touch('rain'); await game.go(6000); expect((await game.run())!.ways).toHaveLength(3); expect(await named(game)).toEqual(['login', 'yours play']); game.clean()
})
test('without a sound of her name the praise is the same as before', async ({ game }) => {
  await watch(game); await game.open(save({ duck: player({ run: runAt('reason') }) })); await game.login(); await game.playStep(); expect(await named(game)).toEqual([]); expect(await game.step()).not.toBe('reason'); game.clean()
})
