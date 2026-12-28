// Small hands: sliding, pressing long, touching twice, a thumb that rests on the glass.
import { expect, player, runAt, save, test, three, type Game } from './kit'
async function fingers(g: Game) { const c = await g.page.context().newCDPSession(g.page); return (type: string, ...p: [number, number, number][]) => c.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: p.map(([x, y, id]) => ({ x, y, id })) }) }
const mid = async (g: Game, id: string): Promise<[number, number]> => { const b = (await g.page.locator(`[data-id="${id}"]`).first().boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] }
const open = async (g: Game, s: 'try' | 'yours' | 'guess0' = 'yours') => { await g.open(save({ duck: player({ run: { ...runAt(s), ...(s === 'yours' ? three() : {}) } }) })); await g.login(); await g.until(s === 'guess0' ? 'ask' : 'play'); await g.go(2500) }
const isOpen = (g: Game) => g.page.locator('svg.play').getAttribute('class').then((c) => /oL/.test(c ?? ''))

test('a finger that slides still counts', async ({ game }) => { await open(game); const f = await fingers(game), [x, y] = await mid(game, 'left'); await f('touchStart', [x, y, 0]); await f('touchMove', [x + 50, y + 40, 0]); await f('touchEnd'); await game.go(200); expect(await isOpen(game)).toBe(true); game.clean() })
test('a long press counts once', async ({ game }) => { await open(game); const f = await fingers(game), [x, y] = await mid(game, 'left'); await f('touchStart', [x, y, 0]); await game.go(1500); await f('touchEnd'); await game.go(200); expect(await isOpen(game)).toBe(true); game.clean() })
test('two quick touches count as one', async ({ game }) => { await open(game); const [x, y] = await mid(game, 'left'); await game.page.touchscreen.tap(x, y); await game.go(120); await game.page.touchscreen.tap(x, y); await game.go(600); expect(await isOpen(game)).toBe(true); game.clean() })
test('a thumb rests on the glass while she plays', async ({ game }) => {
  await open(game); const f = await fingers(game), [x, y] = await mid(game, 'left')
  await f('touchStart', [60, 180, 1]); await f('touchStart', [60, 180, 1], [x, y, 0]); await f('touchEnd', [x, y, 0]); await game.go(300); const one = await isOpen(game)
  await f('touchEnd', [60, 180, 1]); expect(one).toBe(true); expect(await game.step()).toBe('yours'); game.clean()
})
test('mashing a card does not answer the next question', async ({ game }) => {
  await open(game, 'guess0'); const [x, y] = await mid(game, 'card-0'); for (let i = 0; i < 25; i++) { await game.page.touchscreen.tap(x, y); await game.go(90) }
  expect((await game.run())!.tried).toEqual([0]); expect(await game.step()).toBe('guess0'); game.clean()
})
test('she does nothing for a minute: nothing changes, nothing nags', async ({ game }) => { await open(game, 'guess0'); const a = await game.run(); await game.go(60_000); expect(await game.run()).toEqual(a); expect(await game.phase()).toBe('ask'); game.clean() })
test('she waits a minute with the drum: Kislap shows which faucet', async ({ game }) => { await open(game, 'try'); await game.go(30_000); expect(await game.page.locator('.point.on').count()).toBeGreaterThan(0); await game.tryIt(); game.clean() })
test('she moves a friend by dragging, or by two touches', async ({ game }) => {
  await open(game); await game.touch('friends'); await game.touch('add-frog'); const f = await fingers(game), pos = async () => (await game.saved()).players.duck!.stickers[0]!
  const a = await pos(), [x, y] = await mid(game, 'sticker-0'); await f('touchStart', [x, y, 0]); await f('touchMove', [x + 60, y - 60, 0]); await f('touchMove', [x + 120, y - 100, 0]); await f('touchEnd'); const b = await pos(); expect(b.x).toBeGreaterThan(a.x + 50)
  await game.go(500); await game.touch('sticker-0'); expect((await pos()).c).toBe(1); await game.page.touchscreen.tap(420, 340); await game.go(300); expect((await pos()).y).toBeGreaterThan(b.y + 30); game.clean()
})
for (const under of ['friends', 'what', 'go', 'leave', 'hear']) test(`a friend dropped under a button comes out again: ${under}`, async ({ game }) => {
  await open(game); await game.touch('friends'); await game.touch('add-frog'); const f = await fingers(game), [x, y] = await mid(game, 'sticker-0'), [bx, by] = await mid(game, under)
  await f('touchStart', [x, y, 0]); await f('touchMove', [(x + bx) / 2, (y + by) / 2, 0]); await f('touchMove', [bx, by, 0]); await f('touchEnd'); await game.go(500); await game.touch('sticker-0'); game.clean()
})
