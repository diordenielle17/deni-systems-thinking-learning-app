// The music show: only for playing. Everything answers, everything fits, nothing is ever lost, and she is never stuck.
import { bare, WEAR } from '../src/engine/show'
import { besideHer, en } from '../src/words/en'
import { expect, look, NOW, player, runAt, save, test, type Game } from './kit'

const SIZES: [number, number][] = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280], [800, 240], [660, 200], [740, 280], [390, 600], [360, 500], [600, 620]]
const root = (g: Game) => g.page.locator('[data-step=show]')
const is = async (g: Game) => (await root(g).evaluate((e) => ({ ...(e as HTMLElement).dataset }))) as { on: string; crowd: string; down?: string; mode: string }
async function show(g: Game, more: Parameters<typeof player>[0] = {}) { await g.open(save({ duck: player({ done: ['3B'], ...more }) })); await g.login(); if (await g.has('no-photo')) await g.touch('no-photo'); await g.touch('place-show'); await g.go(400) }
/** One finger that carries something: from the middle of one thing to a place on the screen. */
async function carry(g: Game, id: string, to: [number, number], end: 'touchEnd' | 'touchCancel' = 'touchEnd') {
  const b = (await g.page.locator(`[data-id="${id}"]`).boundingBox())!, cdp = await g.page.context().newCDPSession(g.page), from = [b.x + b.width / 2, b.y + b.height / 2] as const
  const send = (type: string, pts: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: pts })
  await send('touchStart', [{ x: from[0], y: from[1] }])
  for (let i = 1; i <= 5; i++) { await send('touchMove', [{ x: from[0] + ((to[0] - from[0]) * i) / 5, y: from[1] + ((to[1] - from[1]) * i) / 5 }]); await g.go(40) }
  await send(end, []); await g.go(700)
}
const middle = async (g: Game, id: string): Promise<[number, number]> => { const b = (await g.page.locator(`[data-id="${id}"]`).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] }
/** Four friends dance and it is loud: three lanterns, and the stage still holds. */
async function party(g: Game) { for (const w of ['duck', 'kid', 'cara']) await g.touch(`star-${w}`); for (let i = 0; i < 40 && !(await g.has('star-frog')); i++) await g.go(500); await g.go(1600); await g.touch('star-frog'); for (let i = 0; i < 40 && !/loud[3-5]/.test((await g.page.locator('.ropes').first().getAttribute('class'))!); i++) await g.go(400) }
/** What Kislap says now, or nothing. */
const said = (g: Game) => g.page.evaluate(() => document.querySelector('.say')?.textContent ?? '')
/** Where the head of a friend really is. */
const body = (g: Game, who: string) => g.page.locator(`[data-who="${who}"] [data-j=head]`).evaluate((e) => { const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, h: b.height } })

test('the island shows her the way to the show the first time, and later the next place glows again', async ({ game }) => {
  const p = player({ done: ['3B'] }); delete p.closet
  await game.open(save({ duck: p })); await game.login(); await game.touch('no-photo')
  expect(await game.page.locator('.say').innerText()).toBe(en.mapShow); await look(game, 'map with the show')
  await game.touch('place-show'); expect(await game.step()).toBe('show'); await game.touch('leave'); expect(await game.step(), 'nothing happened yet, so she is home at once').toBe('map')
  expect(await game.page.locator('.say').innerText()).toBe(en.mapTo['4']); game.clean()
})

test('she touches friends: they dance, more friends come, and two new ones hear the music', async ({ game }) => {
  await show(game); expect(await is(game)).toMatchObject({ on: '', crowd: '0', mode: 'stage' }); expect(await game.has('star-frog'), 'Frog is not there yet').toBe(false)
  const before = await body(game, 'duck')
  await game.touch('star-duck'); await game.go(400); expect((await is(game)).on).toBe('duck'); expect((await body(game, 'duck')).y, 'Duck stands higher now').toBeLessThan(before.y - 40)
  await game.touch('star-kid'); await game.touch('star-cara'); await game.go(6000)
  expect(Number((await is(game)).crowd), 'friends come by themselves').toBeGreaterThanOrEqual(4); expect(await game.has('star-frog')).toBe(true); await game.go(3000); expect(await game.has('star-goat')).toBe(true)
  // She touches one dancer, and the others copy the trick. Nobody leaves the stage.
  const turned = () => game.page.locator('[data-who=cara]').evaluate((e) => Math.abs(Number(/rotate\(([-\d.]+)/.exec((e as HTMLElement).style.transform)?.[1] ?? 0)))
  let most = 0; for (let n = 0; n < 4; n++) { await game.touch('star-duck'); for (let i = 0; i < 20; i++) { await game.go(90); most = Math.max(most, await turned()) } }
  expect(most, 'only Duck was touched, but Carabao turns all the way round too').toBeGreaterThan(120); expect((await is(game)).on).toBe('kid duck cara')
  // The small friends in the sand answer too, and the dancer above them stays.
  await game.touch('fans-duck'); expect(await game.page.locator('.fans .jump').count(), 'the small friends jump').toBeGreaterThan(0); await game.go(1200); await expect(game.page.locator('.fans .jump')).toHaveCount(0); expect((await is(game)).on).toBe('kid duck cara'); game.clean()
})

test('she carries friends with a finger, up and down and into the dressing room', async ({ game }) => {
  await show(game); const sand = await middle(game, 'star-duck')
  await carry(game, 'star-duck', [390, 130]); expect((await is(game)).on).toBe('duck')
  await carry(game, 'star-duck', sand); expect((await is(game)).on, 'and back to the sand').toBe('')
  await carry(game, 'star-cara', [390, 130], 'touchCancel'); expect((await is(game)).on, 'a call comes in: Carabao goes home').toBe(''); const home = await middle(game, 'star-cara'), now = await body(game, 'cara'); expect(Math.abs(now.x - home[0])).toBeLessThan(30)
  await carry(game, 'star-cara', await middle(game, 'booth')); expect((await is(game)).mode).toBe('wear'); game.clean()
})

test('friends stay where she puts them, and two of them swap', async ({ game }) => {
  await show(game); await game.touch('star-kid'); await game.touch('star-cara'); await game.go(700); const left = await middle(game, 'star-kid'), mid = await middle(game, 'star-cara')
  await carry(game, 'star-kid', mid); expect((await is(game)).on).toBe('kid cara'); expect((await middle(game, 'star-kid'))[0]).toBeCloseTo(mid[0], 0); expect((await middle(game, 'star-cara'))[0], 'Carabao takes the other place').toBeCloseTo(left[0], 0)
  expect(Math.abs((await body(game, 'kid')).x - mid[0]), 'and the drawing stands there too').toBeLessThan(40)
  // Down to a free place in the sand, and it stays there as well.
  const sand = await middle(game, 'star-duck'); await carry(game, 'star-kid', sand); expect((await is(game)).on).toBe('cara'); expect((await middle(game, 'star-kid'))[0]).toBeCloseTo(sand[0], 0); game.clean()
})

test('her stage is as she left it, also after the app was closed', async ({ game }) => {
  await show(game); await game.touch('pile'); await carry(game, 'star-duck', [600, 130]); await game.touch('star-kid'); await game.go(1500); const at = await middle(game, 'star-duck'), left = (await game.saved()).players.duck!.stage; expect(left).toMatchObject({ on: ['kid', 'duck'], poles: 1 })
  await game.page.reload(); await game.go(2800); await game.login(); if (await game.has('no-photo')) await game.touch('no-photo'); await game.touch('place-show'); await game.go(400)
  expect((await is(game)).on).toBe('kid duck'); expect((await middle(game, 'star-duck'))[0]).toBeCloseTo(at[0], 0); await expect(game.page.locator('.poles1')).toHaveCount(1); expect(await said(game), 'somebody dances already, so Kislap does not ask who').toBe(''); game.clean()
})

test('two fingers: one carries and the other touches, and nobody is lost', async ({ game }) => {
  await show(game); const a = await middle(game, 'star-duck'), b = await middle(game, 'star-cara'), cdp = await game.page.context().newCDPSession(game.page)
  const send = (type: string, ...pts: [number, number, number][]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) })
  await send('touchStart', [0, ...a]); await send('touchMove', [0, 390, 130]); await game.go(60); await send('touchStart', [0, 390, 130], [1, ...b]); await game.go(60); await send('touchEnd', [0, 390, 130]); await game.go(60); await send('touchEnd'); await game.go(900)
  expect((await is(game)).on.split(' ').sort()).toEqual(['cara', 'duck']); game.clean()
})

test('too much for the stage: it shakes, falls, everybody laughs, and one touch builds it again', async ({ game }) => {
  await show(game); for (const w of ['duck', 'kid', 'cara']) await game.touch(`star-${w}`); await game.go(9000)
  for (const w of ['frog', 'goat']) await game.touch(`star-${w}`)
  for (let i = 0; i < 60 && !(await said(game)).includes('shakes'); i++) await game.go(300)
  expect(await said(game)).toBe(en.show.shake); await expect(game.page.locator('[data-id=pile]'), 'the bamboo glows: it can help').toHaveClass(/glow/)
  for (let i = 0; i < 60 && !(await is(game)).down; i++) await game.go(300)
  expect(await is(game)).toMatchObject({ on: '', down: 'true' }); await look(game, 'the broken stage')
  await game.touch('star-duck'); expect((await is(game)).on, 'nobody can stand on a broken stage, but Duck still answers').toBe('')
  await game.touch('stage'); expect((await is(game)).down).toBeUndefined(); expect((await is(game)).on, 'everybody hops back up by themselves').toBe('kid duck cara frog goat'); await game.go(900); expect((await body(game, 'duck')).y).toBeLessThan(200); game.clean()
})

test('bamboo makes the stage strong, and then everybody can dance until the whale comes', async ({ game }) => {
  // After the last bamboo a crab sits there. Too quick, and it only shakes its head. Later it takes everything back, and she can start again.
  await show(game); for (let i = 0; i < 4; i++) { await game.touch('pile'); await game.go(100) } await expect(game.page.locator('.poles3')).toHaveCount(1)
  await game.go(1500); await game.touch('pile'); await expect(game.page.locator('.poles0')).toHaveCount(1); for (let i = 0; i < 3; i++) { await game.touch('pile'); await game.go(400) } await expect(game.page.locator('.poles3')).toHaveCount(1)
  for (const w of ['duck', 'kid', 'cara']) await game.touch(`star-${w}`); await game.go(9000); for (const w of ['frog', 'goat']) await game.touch(`star-${w}`)
  await game.touch('booth'); for (const w of ['wear-crown', 'wear-cape', 'wear-boots']) await game.touch(w); await game.touch('next'); for (const w of ['wear-party', 'wear-tutu', 'wear-mic']) await game.touch(w); await game.touch('done')
  for (let i = 0; i < 80 && !(await game.page.locator('.whale').count()); i++) await game.go(300)
  expect(await game.page.locator('.whale').count()).toBe(1); await look(game, 'the whale')
  // It leaps in front of everything, whole on the screen.
  const parts = await game.page.locator('.scene').evaluate((e) => [...e.children].map((c) => c.className)); expect(parts.indexOf('seashow')).toBeGreaterThan(parts.indexOf('live')); let whole = false; for (let i = 0; i < 30 && !whole; i++) { const b = await game.page.locator('.whale svg').boundingBox(); whole = !!b && b.x > 0 && b.y > 0 && b.x + b.width < 780 && b.y + b.height < 360; await game.go(100) } expect(whole).toBe(true)
  await game.go(9000); expect((await is(game)).down, 'three poles carry everybody').toBeUndefined(); await expect(game.page.locator('.ropes').first()).toHaveClass(/loud5/); game.clean()
})

test('she dresses a friend: it is worn at once, it stays, and it is still there tomorrow', async ({ game }) => {
  await show(game); await game.touch('star-duck'); await game.go(500); await game.touch('booth'); expect((await is(game)).mode).toBe('wear')
  for (const w of WEAR) { await game.touch(`wear-${w}`); await expect(game.page.locator(`[data-id=wear-${w}]`)).toHaveClass(/worn/) }
  expect((await game.saved()).players.duck!.closet!.duck, 'the last one of each kind').toEqual({ head: 'party', body: 'vest', hand: 'boots', c: expect.any(Number) })
  const last = (await game.saved()).players.duck!.closet!.duck; await game.touch('paint'); expect((await game.saved()).players.duck!.closet!.duck.c).not.toBe(last.c)
  await game.touch('wear-party'); expect((await game.saved()).players.duck!.closet!.duck.head, 'a second touch takes it off').toBeUndefined()
  await game.touch('back'); expect((await is(game)).mode).toBe('stage'); const kept = (await game.saved()).players.duck!.closet!
  await game.page.reload(); await game.go(2800); await game.login(); if (await game.has('no-photo')) await game.touch('no-photo'); await game.touch('place-show'); expect((await game.saved()).players.duck!.closet).toEqual(kept)
  await game.touch('booth'); await game.touch('next'); await expect(game.page.locator('.cell.worn')).toHaveCount(Object.keys(kept.duck).length - 1); game.clean()
})

test('the curtain closes, Kislap asks one thing, she tells it, and then the idea comes', async ({ game }) => {
  await show(game); await party(game); await game.touch('leave')
  expect((await is(game)).mode).toBe('end'); await game.go(1200); await expect(game.page.locator('.finale .title')).toHaveText(en.show.ask); await expect(game.page.locator('.aside')).toContainText(besideHer.show); await look(game, 'the question')
  await game.go(11000); await expect(game.page.locator('.finale .title')).toHaveText(en.show.idea); await look(game, 'the idea')
  await game.touch('more'); expect(await is(game), 'they still dance').toMatchObject({ mode: 'stage', on: 'kid duck cara frog' }); expect(await said(game), 'the question does not follow her').toBe(''); await game.touch('leave'); await game.go(1200); await game.touch('island'); expect(await game.step()).toBe('map'); game.clean()
})

test('with only a little music there is nothing to ask about, so it is only: are you sure?', async ({ game }) => {
  await show(game); await game.touch('star-duck'); await game.go(6000); await game.touch('leave'); expect((await is(game)).mode).toBe('stage'); expect(await game.has('yes')).toBe(true); await game.go(900); await game.touch('no'); expect((await is(game)).on).toBe('duck'); await game.go(1200); await game.leave(); expect(await game.step()).toBe('map'); game.clean()
})

test('lying down, she sees the lanterns also while Kislap speaks', async ({ game }) => {
  await show(game); expect(await said(game)).toBe(en.show.start); const words = (await game.page.locator('.say.band').boundingBox())!, l = (await game.page.locator('.ropes:not(.away) [data-l="0"] .lampdark').boundingBox())!; expect(l.x, 'beside the words').toBeGreaterThanOrEqual(words.x + words.width - 1)
  await game.touch('star-duck'); await game.go(400); expect(await said(game), 'she has begun, so nobody asks who will dance').not.toBe(en.show.start); game.clean()
})

test('the menu only pauses the show, and nobody has moved when she comes back', async ({ game }) => {
  await show(game); await game.touch('star-duck'); await game.touch('star-cara'); await game.go(3000); await game.touch('menu'); const was = await is(game)
  await game.go(20_000); expect(await is(game), 'it stands still while the menu is open').toEqual(was); await look(game, 'the menu over the show')
  await game.touch('do-clothes'); await game.touch('back'); expect((await is(game)).on).toBe('duck cara'); game.clean()
})

test('her unfinished level is still there after the show', async ({ game }) => {
  const run = runAt('guess0'); await game.open(save({ duck: player({ done: ['3B'], run }) })); await game.login(); await game.leave(); await game.touch('place-show')
  await game.touch('star-duck'); await game.go(4000); await game.leave()
  expect((await game.run())!.step).toBe('guess0'); game.clean()
})

test('with the sound off everything still happens, and notes show the music', async ({ game }) => {
  await game.open(save({ duck: player({ done: ['3B'] }) }, { sound: false })); await game.login(); await game.touch('no-photo'); await game.touch('place-show')
  await game.touch('star-duck'); await game.touch('star-kid'); await game.touch('star-cara'); await game.go(5000); expect(await game.page.locator('.air .tune').count()).toBeGreaterThan(0); expect(Number((await is(game)).crowd)).toBeGreaterThan(2)
  expect(await game.page.locator('.ropes').first().getAttribute('class')).toMatch(/loud[2-5]/); game.clean()
})

test('something always glows when she waits, so she is never stuck', async ({ game }) => {
  await show(game); await game.go(12_000); await expect(game.page.locator('[data-id=star-duck]')).toHaveClass(/glow/); await game.touch('star-duck'); await expect(game.page.locator('.glow')).toHaveCount(0)
  await game.touch('booth'); await game.go(12_000); await expect(game.page.locator('[data-id=wear-crown]')).toHaveClass(/glow/); await game.touch('wear-crown'); await game.go(12_000); await expect(game.page.locator('[data-id=done]')).toHaveClass(/glow/); game.clean()
})

test('the sky, the sea and the sand answer too', async ({ game }) => {
  await show(game); await game.page.touchscreen.tap(730, 20); await game.go(200); await expect(game.page.locator('.ropes:not(.away) .rung')).toHaveCount(1); await game.go(500); await expect(game.page.locator('.ropes:not(.away) .rung'), 'also when Kislap has just stopped talking').toHaveCount(1); await game.page.touchscreen.tap(470, 340); await game.go(100); expect(await game.page.locator('.air .bit').count()).toBeGreaterThan(0)
  await game.page.touchscreen.tap(270, 150); await game.go(700); expect((await is(game)).on, 'an empty place on the stage calls a friend').not.toBe(''); game.clean()
})

test('the phone locks in the middle of the show', async ({ game }) => {
  await show(game); await game.touch('star-duck'); await game.touch('star-kid'); await game.go(2000)
  const hide = (h: boolean) => game.page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')) }, h)
  const was = await is(game); await hide(true); await game.go(60_000); expect(await is(game)).toEqual(was); await hide(false); await game.go(3000); expect((await is(game)).on).toBe(was.on); game.clean()
})

for (const [w, h] of SIZES) test(`the whole show fits: ${w} x ${h}`, async ({ game }) => {
  await game.page.setViewportSize({ width: w, height: h }); await game.open(save({ duck: player({ done: ['3B'], closet: bare() }) })); await game.login(); await game.touch('no-photo'); await look(game, 'map'); await game.touch('place-show'); await game.go(400); await look(game, 'empty stage')
  /** Every friend stands whole on the screen, and never on Back, Menu or Kislap. */
  const whole = async (where: string) => { const bad = await game.page.evaluate(() => { const nav = [...document.querySelectorAll('.nav,.hear')].map((e) => e.getBoundingClientRect()); return [...document.querySelectorAll<HTMLElement>('.dancer')].flatMap((d) => [...d.querySelectorAll('[data-j=head],[data-j=legL],[data-j=legR]')].flatMap((e) => { const b = e.getBoundingClientRect(), n = `${d.dataset.who} ${(e as HTMLElement).dataset.j}`, out: string[] = []; if (b.left < -3 || b.right > innerWidth + 3 || b.top < -3 || b.bottom > innerHeight + 3) out.push(`${n} leaves the screen`); if (nav.some((q) => Math.min(b.right, q.right) - Math.max(b.left, q.left) > 6 && Math.min(b.bottom, q.bottom) - Math.max(b.top, q.top) > 6)) out.push(`${n} lies on a button`); return out })) }); expect(bad, where).toEqual([]) }
  await whole('in the sand'); for (const s of ['star-duck', 'star-kid', 'star-cara']) await game.touch(s); await game.go(9000); await look(game, 'three on the stage'); await whole('three on the stage')
  await game.touch('pile'); await game.touch('pile'); await game.touch('pile'); for (const s of ['star-frog', 'star-goat']) await game.touch(s); await game.go(2000); await look(game, 'all on the stage'); await whole('all on the stage')
  await game.touch('booth'); await game.go(300); await look(game, 'dressing room'); await whole('in the mirror'); await game.touch('wear-crown'); await game.touch('wear-cape'); await game.go(400); await look(game, 'dressed'); await game.touch('back')
  // The phone is turned in the middle of the show, and everybody finds a place.
  // A very low screen is a phone on its side with the browser's bar: upright it is 360 wide. A window that is almost square and lies down is no phone:
  // there the places may be narrower than 96, but never thinner than a finger, and everybody is still there.
  const turned = { width: Math.max(h, w > h ? 360 : 0), height: w }, square = turned.width > turned.height && turned.width < 640
  await game.page.setViewportSize(turned); await game.go(600); await whole('turned'); expect((await is(game)).on.split(' ')).toHaveLength(5)
  if (!square) await look(game, 'turned')
  else for (const b of await game.page.locator('.show .tap').all()) { const r = (await b.boundingBox())!, n = await b.getAttribute('data-id'); expect(Math.min(r.width, r.height), `${n} turned`).toBeGreaterThanOrEqual(48); expect(r.x >= 0 && r.y >= 0 && r.x + r.width <= turned.width + 1 && r.y + r.height <= turned.height + 1, `${n} on the screen`).toBe(true) }
  await game.page.setViewportSize({ width: w, height: h }); await game.go(600)
  await game.touch('leave'); await game.go(1500); await look(game, 'question'); await game.go(11_000); await look(game, 'idea'); expect((await is(game)).on.split(' ')).toHaveLength(5); expect((await game.saved()).players.duck!.lastSeen).toBeGreaterThan(NOW); game.clean()
})

for (const [w, h] of [[500, 360], [600, 390], [560, 420]] as const) test(`the end fits in a small window that is almost square: ${w} x ${h}`, async ({ game }) => {
  await game.page.setViewportSize({ width: w, height: h }); await show(game); await party(game); await game.touch('leave'); await game.go(1500); await look(game, 'question')
  const note = (await game.page.locator('.aside').boundingBox())!; expect(note.width, 'the note is wide enough to read').toBeGreaterThan(200); const row = (await game.page.locator('.bows').boundingBox())!; expect(row.height, 'the friends can be seen').toBeGreaterThan(60)
  await game.go(11_000); await look(game, 'idea'); game.clean()
})
