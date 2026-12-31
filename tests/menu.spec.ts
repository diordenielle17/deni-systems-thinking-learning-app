// The grown-up tried it on a phone and said: "There's no back button and menu, there's no input of name of the player,
// and there is no selfie option, the photo only takes from gallery." Each test here is one of those problems.
// The names in these tests are made up.
import { ch4 } from '../src/levels/ch4'
import type { Step } from '../src/flow/run'
import { covered, expect, look, noBuiltInVoice, NOW, player, runAt, save, test, type Game } from './kit'

const played = { done: ['3B'], plays: 1, stories: ['eggs'], ideas: [{ level: '3B', key: '1-1-0', own: true }], results: [{ level: '3B', at: NOW, grade: 'alone' as const, first: {}, story: 'eggs', seed: 4 }] }
const enter = async (g: Game, step: Step, more = {}) => { await g.open(save({ duck: player({ run: runAt(step), ...more }) })); await g.login() }
const cover = (g: Game) => g.page.locator('.cover').evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.cover))
const screen = (g: Game) => g.page.evaluate(() => { const has = (id: string) => !!document.querySelector(`[data-id="${id}"]`); return has('pic-duck') ? 'login' : has('name-ok') ? 'name' : has('wear-frog') ? 'clothes' : has('no-photo') || has('snap') || has('keep') ? 'photo' : document.querySelector('[data-step]')?.getAttribute('data-step') ?? '?' })
const phoneBack = async (g: Game) => { await g.page.evaluate(() => history.back()); await g.page.waitForTimeout(120); await g.go(450) }
const type = async (g: Game, name: string) => { await g.page.locator('[data-id=name-input]').fill(name); await g.touch('name-ok'); await g.go(3500) }
const grown = async (g: Game) => { await g.touch('grown'); const [a, b] = (await g.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number); for (const d of String(a! * b!)) await g.touch(`digit-${d}`) }

test.describe('Back', () => {
  test('a new player goes back one screen at a time, with the button and with the phone', async ({ game }) => {
    await game.open(); for (const [id, back] of [['duck', () => game.touch('back')], ['carabao', () => phoneBack(game)]] as const) {
      await game.login(id); expect(await screen(game)).toBe('name'); await game.touch('name-ok'); await game.go(1500); expect(await screen(game)).toBe('clothes'); await game.touch('wear-frog'); expect(await screen(game)).toBe('photo')
      await back(); expect(await screen(game)).toBe('clothes'); await back(); expect(await screen(game)).toBe('name'); await back(); expect(await screen(game), 'and never out of the app').toBe('login')
    }
    game.clean()
  })
  test('from the photo and the reminder', async ({ game }) => {
    await game.open(save({ duck: player({ ...played, lastSeen: NOW - 5 * 3600_000 }) })); await game.login(); expect(await screen(game)).toBe('photo'); await game.touch('back'); expect(await screen(game)).toBe('login')
    await game.login(); await game.touch('no-photo'); expect(await screen(game)).toBe('reminder'); await game.until('ask'); await game.touch('back'); expect(await screen(game)).toBe('photo'); await game.touch('no-photo'); expect(await screen(game)).toBe('reminder'); await game.until('ask'); game.clean()
  })
  test('the camera screens go back to the choice first', async ({ game }) => {
    await camera(game); await game.open(save({ duck: player() })); await game.login(); await game.touch('camera'); expect(await game.has('snap')).toBe(true); await game.touch('back'); expect(await game.has('camera')).toBe(true); expect(await live(game), 'the camera is off').toBe(0); game.clean()
  })
  test('a word stands on both buttons, in every step of both places', async ({ game }) => {
    for (const run of [runAt('why'), runAt('guess0'), runAt('yours'), runAt('see', 77, ch4), runAt('yours', 77, ch4)]) {
      await game.page.evaluate(() => sessionStorage.clear()).catch(() => null)
      if (!(await game.page.url()).includes('http')) await game.open(save({ duck: player({ run }) })); else { await game.page.evaluate((d) => localStorage.setItem('kislap', d), JSON.stringify(save({ duck: player({ run }) }))); await game.page.reload(); await game.go(3000) }
      await game.login(); await expect(game.page.locator('[data-id=leave]')).toContainText('Back'); await expect(game.page.locator('[data-id=menu]')).toContainText('Menu')
    }
    game.clean()
  })
})

test.describe('Menu', () => {
  test('it opens in a level, the game waits, and "go on" puts her back', async ({ game }) => {
    await enter(game, 'guess0'); await game.until('ask'); const run = await game.run(), line = await game.page.locator('.say').innerText()
    await game.touch('menu'); expect(await cover(game)).toEqual(['menu']); await game.go(20_000); expect(await game.run()).toEqual(run); await game.touch('stay'); expect(await cover(game)).toEqual([]); expect(await game.page.locator('.say').innerText()).toBe(line)
    await game.touch('menu'); await phoneBack(game); expect(await cover(game), "the phone's Back closes it").toEqual([]); await game.playStep(); expect(await game.step()).toBe('guess1'); expect((await game.saved()).reports).toEqual([]); game.clean()
  })
  for (const [id, where, back] of [['do-book', 'book', 'leave'], ['do-clothes', 'clothes', 'back'], ['do-face', 'photo', 'back'], ['do-name', 'name', 'back']] as const) test(`${id} opens at once, and Back brings her to the same question`, async ({ game }) => {
    await enter(game, 'change', played); await game.until('ask'); const run = await game.run(); await game.touch('menu'); await game.touch(id); expect(await screen(game)).toBe(where)
    await game.touch(back); expect(await screen(game)).toBe('change'); expect(await game.run(), 'nothing is lost').toEqual(run); await game.until('ask'); game.clean()
  })
  test('new clothes, then straight back to the game', async ({ game }) => {
    await enter(game, 'change'); await game.until('ask'); await game.touch('menu'); await game.touch('do-clothes'); await game.touch('wear-frog'); expect(await screen(game)).toBe('change'); expect((await game.saved()).players.duck!.costume).toBe('frog'); await game.touch('menu'); await game.touch('do-face'); await game.touch('no-photo'); expect(await screen(game)).toBe('change'); game.clean()
  })
  test('the island and another player ask "Are you sure?" first', async ({ game }) => {
    await enter(game, 'change'); await game.until('ask'); const run = await game.run()
    await game.touch('menu'); await game.touch('do-island'); await expect(game.page.locator('.ask')).toHaveText('Go to the island?Are you sure?'); await game.go(1300); await game.touch('no'); expect(await screen(game)).toBe('change')
    await game.touch('menu'); await game.touch('do-players'); await expect(game.page.locator('.ask')).toHaveText('Change the player?Are you sure?'); await game.go(1300); await game.touch('yes'); expect(await screen(game)).toBe('login'); expect(await game.run()).toEqual(run)
    await game.login(); await game.touch('menu'); await game.touch('do-levels'); expect(await cover(game)).toEqual(['list']); await game.touch('stay'); await game.touch('menu'); await game.touch('do-island'); await game.go(1300); await game.touch('yes'); expect(await screen(game)).toBe('map')
    await game.touch('menu'); expect(await game.has('do-island'), 'she is there already').toBe(false); await game.touch('do-book'); expect(await screen(game)).toBe('book'); await game.touch('leave'); expect(await screen(game)).toBe('map'); game.clean()
  })
  test('the sound goes off and on, and the app remembers it', async ({ game }) => {
    await enter(game, 'guess0'); await game.until('ask'); await game.touch('menu'); await expect(game.page.locator('[data-id=do-sound]')).toContainText('Sound is on'); await game.touch('do-sound'); await expect(game.page.locator('[data-id=do-sound]')).toContainText('Sound is off'); expect((await game.saved()).sound).toBe(false)
    await game.touch('do-sound'); expect((await game.saved()).sound).toBe(true); expect(await cover(game)).toEqual(['menu']); await game.touch('stay'); game.clean()
  })
  for (const [width, height] of [[780, 360], [390, 700], [1280, 800], [780, 240]] as const) test(`quick fingers open one thing, never two: ${width} x ${height}`, async ({ game }) => {
    await game.page.setViewportSize({ width, height }); await enter(game, 'change'); await game.until('ask'); const run = await game.run(), hit = async (id: string) => { const b = (await game.page.locator(`[data-id=${id}]`).boundingBox())!; await game.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await game.go(170); await game.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await game.go(700) }
    await hit('menu'); expect(await cover(game)).toEqual(['menu']); await hit('do-players'); expect(await cover(game)).toEqual(['sure']); await hit('no'); expect(await cover(game)).toEqual([]); expect(await game.run()).toEqual(run); await hit('menu'); await hit('do-clothes'); expect(await screen(game)).toBe('clothes'); expect((await game.saved()).players.duck!.costume).toBe('firefly'); game.clean()
  })
})

test.describe('Her name', () => {
  test('the app asks a new player, greets her, and shows it under her picture', async ({ game }) => {
    await game.open(); await game.login('carabao'); await expect(game.page.locator('.title')).toHaveText('What is your name?'); await look(game, 'name'); await game.page.locator('[data-id=name-input]').fill('  Lila  '); await game.touch('name-ok'); await expect(game.page.locator('.title')).toHaveText('Hi, Lila!'); await game.go(3500)
    expect(await screen(game)).toBe('clothes'); expect((await game.saved()).players.carabao!.name).toBe('Lila'); await game.touch('wear-frog'); await game.touch('no-photo'); await game.leave(); await expect(game.page.locator('[data-id=pic-carabao]')).toContainText('Lila'); await look(game, 'log in with a name')
    await game.touch('pic-carabao'); await expect(game.page.locator('.title')).toHaveText('Hi, Lila!'); await game.go(3500); expect(await screen(game), 'it is asked only once').toBe('photo'); game.clean()
  })
  test('a player from before is asked once, also in the middle of a game, and may say no', async ({ game }) => {
    const old = player({ run: runAt('guess0') }); delete old.name; await game.open(save({ duck: old })); await game.login(); expect(await screen(game)).toBe('name'); await game.touch('name-ok'); await game.go(500); expect(await screen(game)).toBe('guess0')
    await game.leave(); await game.leave(); await game.login(); expect(await screen(game)).toBe('guess0'); game.clean()
  })
  test('it can be changed from the menu and on the page for grown-ups, and erased with the player', async ({ game }) => {
    await enter(game, 'change', { name: 'Lila' }); await game.go(3500); await game.touch('menu'); await expect(game.page.locator('[data-id=do-name]')).toContainText('Lila'); await game.touch('do-name'); expect(await game.page.locator('[data-id=name-input]').inputValue()).toBe('Lila'); await type(game, 'Mia'); expect(await screen(game)).toBe('change'); expect((await game.saved()).players.duck!.name).toBe('Mia')
    await game.leave(); await game.leave(); await grown(game); const box = game.page.locator('[data-id=grown-name]'); expect(await box.inputValue()).toBe('Mia'); await box.fill('Ana Maria'); await game.page.locator('[data-id=grown-name-save]').click(); expect((await game.saved()).players.duck!.name).toBe('Ana Maria'); await expect(game.page.locator('.paper')).toContainText('Erase Ana Maria')
    await game.page.locator('[data-id=erase-duck]').click(); await game.page.locator('[data-id=erase-duck]').click(); expect(await game.page.evaluate(() => Object.values(localStorage).join() + Object.values(sessionStorage).join())).not.toContain('Ana Maria'); game.clean()
  })
  test('the keyboard of the phone takes half of the screen: nothing shrinks, and the box stays in sight', async ({ game }) => {
    for (const [who, width, height, keys] of [['duck', 390, 700, 300], ['carabao', 780, 360, 190]] as const) {
      await game.page.setViewportSize({ width, height }); await game.open(); await game.login(who); const field = game.page.locator('[data-id=name-input]'), at = async () => (await field.boundingBox())!, was = await at()
      await field.tap(); await game.go(200); await game.page.setViewportSize({ width, height: height - keys }); await game.go(2500); const now = await at(); expect(Math.abs(now.width - was.width), 'the same size').toBeLessThan(2); expect(now.y, 'in sight').toBeGreaterThanOrEqual(0); expect(now.y + now.height, 'above the keyboard').toBeLessThanOrEqual(height - keys)
      await field.fill('Lila'); await field.press('Enter'); await game.page.setViewportSize({ width, height }); await game.go(3500); expect(await screen(game)).toBe('clothes'); await look(game, 'after the keyboard'); expect((await game.saved()).reports, 'no repair was needed').toEqual([])
    }
    game.clean()
  })
  test('odd names never break anything, and a long one is cut short', async ({ game }) => {
    await game.open(); await game.login(); await game.page.locator('[data-id=name-input]').fill('<b>"x"</b>'); await game.touch('name-ok'); await game.go(3500); await game.touch('wear-frog'); await game.touch('no-photo'); await game.touch('menu'); await expect(game.page.locator('[data-id=do-name]')).toContainText('<b>"x"</b>'); await game.touch('do-name')
    await type(game, 'Wwwwwwwwwwwwwwwwwwwwwwwwwwwww'); expect((await game.saved()).players.duck!.name!.length).toBeLessThanOrEqual(14); await look(game, 'map'); await game.touch('menu'); await look(game, 'menu, long name'); await game.touch('stay'); await game.leave(); await look(game, 'log in, long name'); game.clean()
  })
  test('it stays on the device: not in a problem report, not in a copy for repair', async ({ game }) => {
    await enter(game, 'guess0', { name: 'Lila' }); await game.go(3500); await game.page.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { error: new Error('broken') })) }); await game.go(500); const d = await game.saved(); expect(d.reports).toHaveLength(1); expect(JSON.stringify(d.reports)).not.toContain('Lila')
    await game.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('kislap')!); s.players.duck.ideas.push(null); localStorage.setItem('kislap', JSON.stringify(s)) }); await game.page.reload(); await game.go(2500); const copy = await game.page.evaluate(() => localStorage.getItem('kislap.damaged')); expect(copy).toBeTruthy(); expect(copy).not.toContain('Lila'); expect((await game.saved()).players.duck!.name).toBe('Lila')
  })
  /** The phone's own voice, written down instead of spoken. `local` is false for a voice that would send the words away. */
  const phoneVoice = (g: Game, local = true) => g.page.addInitScript((localService) => { const w = window as unknown as { spoken: string[] }; w.spoken = []; const s = window.speechSynthesis; Object.defineProperty(s, 'getVoices', { value: () => [{ lang: 'en-US', localService, default: true, name: 'x', voiceURI: 'x' }] }); Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { voice = null; onend: null | (() => void) = null; constructor(public text: string) {} } }); s.speak = (u) => { w.spoken.push(u.text); setTimeout(() => (u.onend as (() => void) | null)?.(), 500) } }, local)
  const spoken = (g: Game) => g.page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)
  test('Kislap calls her with the voice of the phone, at log-in and with the big praise, never during a question', async ({ game }) => {
    await phoneVoice(game); await enter(game, 'reason', { name: 'Lila' }); await game.go(2500); expect(await spoken(game)).toEqual(['Lila!']); await game.until('ask'); await game.go(15_000); expect(await spoken(game)).toEqual(['Lila!']); await game.playStep(); expect(await spoken(game)).toEqual(['Lila!', 'Lila!']); game.clean()
  })
  test('a voice that needs the internet never gets her name', async ({ game }) => { await phoneVoice(game, false); await enter(game, 'reason', { name: 'Lila' }); await game.go(3000); await game.playStep(); expect(await spoken(game)).toEqual([]); game.clean() })
  test('with no voice at all the greeting is still there to read', async ({ game }) => { await noBuiltInVoice(game); await game.open(save({ duck: player({ name: 'Lila', run: runAt('why') }) }, { sound: false })); await game.touch('pic-duck'); await expect(game.page.locator('.title')).toHaveText('Hi, Lila!'); await game.go(2500); expect(await screen(game)).toBe('why'); game.clean() })
})

/** A drawn picture in place of the camera. */
const camera = (g: Game) => g.page.addInitScript(() => { const w = window as unknown as { cams: MediaStream[]; asked: number }; w.cams = []; w.asked = 0; navigator.mediaDevices.getUserMedia = () => { w.asked++; const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d')!, t = () => { x.fillStyle = '#ffd0a3'; x.fillRect(0, 0, 640, 480); x.fillStyle = '#222'; x.fillRect(260, 200, 20, 30); x.fillRect(360, 200, 20, 30) }; t(); setInterval(t, 50); const s = c.captureStream(10); w.cams.push(s); return Promise.resolve(s) } })
const live = (g: Game) => g.page.evaluate(() => (window as unknown as { cams: MediaStream[] }).cams.flatMap((s) => s.getTracks()).filter((t) => t.readyState === 'live').length)
const refuse = (g: Game) => g.page.addInitScript(() => { const w = window as unknown as { asked: number }; w.asked = 0; navigator.mediaDevices.getUserMedia = () => { w.asked++; return Promise.reject(new DOMException('no', 'NotAllowedError')) } })
const asked = (g: Game) => g.page.evaluate(() => (window as unknown as { asked: number }).asked)
/** The page around the app says "no camera" until somebody has asked for it. */
const strict = (g: Game) => g.page.addInitScript(() => { Object.defineProperty(document, 'featurePolicy', { value: { allowsFeature: (f: string) => f !== 'camera' } }) })

test.describe('Selfie', () => {
  test('the front camera opens, also when the page has not allowed it yet', async ({ game }) => {
    await camera(game); await strict(game); await game.open(save({ duck: player() })); await game.login(); let files = 0; game.page.on('filechooser', () => { files++ })
    await expect(game.page.locator('[data-id=camera]')).toContainText('Selfie'); await game.touch('camera'); expect(await asked(game)).toBe(1); expect(files, 'no gallery').toBe(0); await game.page.waitForFunction(() => (document.querySelector('video')?.videoWidth ?? 0) > 0); await game.touch('snap'); await game.touch('keep'); expect((await game.saved()).players.duck!.face).toMatch(/^data:image\/jpeg/); expect(await live(game)).toBe(0); expect(await screen(game)).toBe('map'); game.clean()
  })
  test('the gallery is its own button', async ({ game }) => {
    await camera(game); await game.open(save({ duck: player() })); await game.login(); await expect(game.page.locator('[data-id=gallery]')).toContainText('Gallery'); const f = game.page.waitForEvent('filechooser'); await game.touch('gallery'); expect(await (await f).element().getAttribute('capture'), 'the gallery, not the camera').toBeNull(); expect(await asked(game)).toBe(0); game.clean()
  })
  test('a blocked camera: she hears it, the grown-up reads why, and nothing else opens by itself', async ({ game }) => {
    await refuse(game); await game.open(save({ duck: player() })); await game.login(); let files = 0; game.page.on('filechooser', () => { files++ }); expect(await game.page.locator('.note').count()).toBe(0); await game.touch('camera'); await game.go(600)
    await expect(game.page.locator('.note')).toContainText('Chrome'); await expect(game.page.locator('.title')).toHaveText('The camera is sleeping. Pick a picture!'); expect(files).toBe(0); await look(game, 'blocked camera'); await game.touch('no-photo'); expect(await screen(game)).toBe('map'); game.clean()
  })
  test('the page starts again after the camera was allowed: she is back at her photo', async ({ game }) => {
    await refuse(game); await game.open(save({ duck: player({ name: 'Lila' }), carabao: player() })); await game.touch('pic-duck'); await game.go(3500); await game.touch('camera'); await game.page.reload(); await game.go(2500); expect(await screen(game), 'not at the first screen').toBe('photo')
    await game.touch('no-photo'); expect(await screen(game)).toBe('map'); await game.page.reload(); await game.go(2500); expect(await screen(game), 'but only that once').toBe('login'); expect((await game.saved()).reports).toEqual([]); game.clean()
  })
  test('an old question about the camera is forgotten', async ({ game }) => {
    await refuse(game); await game.open(save({ duck: player() })); await game.login(); await game.touch('camera'); await game.page.clock.fastForward(20 * 60_000); await game.page.reload(); await game.go(2500); expect(await screen(game)).toBe('login'); game.clean()
  })
})

// The last six are what is left of a phone's screen when the browser's own bars, or a page around the app, take a part.
const sizes = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280], [780, 240], [660, 200], [740, 280], [390, 600], [360, 500], [600, 620]] as const
for (const [width, height] of sizes) test.describe(`${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  test(`Back, the menu, the name and the photo are there and fit: ${width} x ${height}`, async ({ game }) => {
    await refuse(game); await game.open(); await game.login(); await look(game, 'name'); await expect(game.page.locator('[data-id=back]')).toBeInViewport({ ratio: 1 }); const field = (await game.page.locator('[data-id=name-input]').boundingBox())!; expect(field.y + field.height, 'above the keyboard of the phone').toBeLessThanOrEqual(Math.max(height * 0.62, 150)); expect(field.height).toBeGreaterThanOrEqual(48)
    await type(game, 'Lila'); await look(game, 'clothes'); await game.touch('wear-frog'); await look(game, 'photo'); await game.touch('camera'); await game.go(600); await look(game, 'blocked camera'); await game.touch('no-photo')
    await look(game, 'map'); await expect(game.page.locator('[data-id=leave]')).toBeInViewport({ ratio: 1 }); await expect(game.page.locator('[data-id=menu]')).toBeInViewport({ ratio: 1 }); await game.touch('menu'); await look(game, 'menu on the map'); await game.touch('do-book'); await look(game, 'ideas'); await game.touch('leave'); await game.touch('place-2')
    await expect(game.page.locator('[data-id=leave]'), 'Back is there in a level').toBeInViewport({ ratio: 1 }); await expect(game.page.locator('[data-id=menu]')).toBeInViewport({ ratio: 1 }); await look(game, 'level'); expect(await covered(game)).toEqual([]); await game.touch('menu'); await look(game, 'menu in a level'); await game.touch('do-players'); await look(game, 'question'); await game.go(1300); await game.touch('yes'); await look(game, 'log in')
    expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
  })
})
