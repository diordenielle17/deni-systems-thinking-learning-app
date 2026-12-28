// The guards. Each test breaks something on purpose, like real life does, and checks that the app repairs it by itself.
import { STEPS } from '../src/flow/run'
import { drawn, expect, look, NOW, player, runAt, save, test, three, type Game } from './kit'

const old = { done: ['3B'], ideas: [{ level: '3B', key: '1-1-0', own: true }], results: [{ level: '3B', at: NOW - 86400_000, grade: 'alone' as const, first: {}, story: 'eggs', seed: 4 }] }
const repairs = async (g: Game) => (await g.saved()).reports.filter((r) => r.fixed).map((r) => r.message)
/** How high the duck swims in the drum: 0 is the bottom, 1 the top. The same at every size and in every position. */
const water = async (g: Game) => { const d = await g.page.evaluate(() => { const b = (q: string) => document.querySelector(q)!.getBoundingClientRect(); const w = document.querySelector('#win *') as SVGGraphicsElement, m = (document.querySelector('[data-p=water]')!.parentElement as unknown as SVGGraphicsElement).getScreenCTM()!, v = w.getBBox(); return { top: m.d * v.y + m.f, h: m.d * v.height, duck: b('[data-p=water]').top } }); return 1 - (d.duck - d.top) / d.h }

test.describe('both ways up', () => {
  for (const [width, height] of [[360, 780], [390, 600], [800, 240]] as const) test(`she plays the whole level at ${width} x ${height}`, async ({ game }) => {
    await game.page.setViewportSize({ width, height }); await game.open(); await look(game, 'log in'); await game.login(); await look(game, 'name'); await game.touch('name-ok'); await look(game, 'clothes'); await game.touch('wear-farmer'); await look(game, 'face'); await game.touch('no-photo'); await look(game, 'map'); await game.touch('place-2')
    for (const s of STEPS.slice(0, -1)) { expect(await game.step()).toBe(s); await game.playStep(s === 'reason' || s === 'change' ? 1 : 0); await game.go(500) }
    await look(game, 'end'); expect((await game.saved()).players.duck!.done).toEqual(['3B']); expect(await repairs(game), 'everything fits without a repair').toEqual([]); game.clean()
  })
  test('she turns the phone while the water runs: the water stays', async ({ game }) => {
    await game.open(save({ duck: player({ run: runAt('yours') }) })); await game.login(); await game.until('play'); await game.touch('left'); await game.touch('right'); await game.go(2500)
    const before = await water(game), who = Object.keys(await drawn(game)).sort(), open = await game.page.locator('svg.play').getAttribute('class')
    for (const [width, height] of [[360, 780], [780, 360], [390, 600], [800, 240]] as const) { await game.page.setViewportSize({ width, height }); await game.go(60); expect(Math.abs((await water(game)) - before), `${width} x ${height}`).toBeLessThan(0.08); expect(Object.keys(await drawn(game)).sort()).toEqual(who); expect(await game.page.locator('svg.play').getAttribute('class')).toBe(open); await look(game, `turned to ${width} x ${height}`) }
    expect(await game.step()).toBe('yours'); expect(await repairs(game)).toEqual([]); game.clean()
  })
  test('the sign for turning is small, sits above the picture, and is only there upright', async ({ game }) => {
    await game.page.setViewportSize({ width: 360, height: 780 }); await game.open(save({ duck: player({ run: runAt('try') }) })); await game.login(); await game.until('play')
    const sign = await game.page.locator('.turn svg').boundingBox(), shapes = Object.values(await drawn(game)).flat(); expect(sign!.width).toBeLessThanOrEqual(24); expect(sign!.height).toBeLessThanOrEqual(24)
    expect(Math.min(...shapes.map((s) => s[1])) - (sign!.y + sign!.height), 'far above the picture').toBeGreaterThan(20)
    await game.page.setViewportSize({ width: 780, height: 360 }); await game.go(300); expect(await game.page.locator('.turn').count()).toBe(0); game.clean()
  })
  test('a phone that says nothing when it turns is still noticed', async ({ game }) => {
    await game.page.addInitScript(() => { Object.defineProperty(window, 'ResizeObserver', { value: class { observe() { /* silent */ } unobserve() { /* silent */ } disconnect() { /* silent */ } } }); const add = window.addEventListener.bind(window); window.addEventListener = ((n: string, ...a: [EventListener]) => { if (n !== 'resize' && n !== 'orientationchange') add(n, ...a) }) as typeof window.addEventListener })
    await game.open(save({ duck: player({ run: runAt('try') }) })); await game.login(); await game.until('play'); await game.page.setViewportSize({ width: 360, height: 780 }); await game.go(1500); await look(game, 'turned in silence'); game.clean()
  })
})

test.describe('things that do not fit', () => {
  test('a phone with very big letters: the words get smaller until they fit', async ({ game }) => {
    await game.page.addInitScript(() => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.app .say>div{font-size:calc(46px*var(--fit))}'; document.head.append(s) }))
    await game.open(save({ duck: player({ run: runAt('guess0') }) })); await game.login(); await game.asked(); await game.go(3000)
    const [w, screen] = await game.page.evaluate(() => [document.querySelector('.say>div')!.getBoundingClientRect(), [innerWidth, innerHeight]] as const)
    expect(w.left).toBeGreaterThanOrEqual(0); expect(w.top).toBeGreaterThanOrEqual(0); expect(w.right).toBeLessThanOrEqual(screen[0]! + 1); expect(w.bottom).toBeLessThanOrEqual(screen[1]! + 1)
    const told = await repairs(game); expect(told.length).toBeGreaterThan(0); expect(told.join()).toContain('words'); await game.playStep(); expect(await game.step(), 'she plays on').toBe('guess1'); game.clean()
  })
  test('inside a page that is taller than the phone, everything stays in the part she can see', async ({ game }) => {
    await game.open(save({ duck: player({ run: runAt('guess0') }) }))
    await game.page.route('**/around.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta name=viewport content="width=device-width"><body style="margin:0"><iframe src="/" style="border:0;width:100%;height:560px;display:block"></iframe>' }))
    await game.page.goto('/around.html'); const f = game.page.frameLocator('iframe'); await f.locator('[data-id=pic-duck]').waitFor(); await game.go(2500)
    const H = game.page.viewportSize()!.height
    await expect.poll(async () => { await game.go(300); return f.locator('.app').evaluate((e) => Math.round(e.getBoundingClientRect().height)) }).toBeLessThanOrEqual(H)
    for (const b of await f.locator('.tap').all()) { const r = (await b.boundingBox())!; expect(r.y).toBeGreaterThanOrEqual(-1); expect(r.y + r.height, (await b.getAttribute('data-id'))!).toBeLessThanOrEqual(H + 1) }
  })
})

test.describe('things that stop', () => {
  test('a moving picture that never ends: the step starts again, and the second time she goes to the map', async ({ game }) => {
    await game.open(save({ duck: player({ ...old, run: runAt('see') }) })); await game.login(); await game.go(200)
    // From now on nothing on the screen moves any more, as when a phone runs out of memory.
    await game.page.evaluate(() => { const w = window as unknown as { real: typeof requestAnimationFrame }; w.real = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = () => 0 })
    await game.go(24_000); expect(await game.step()).toBe('see'); await game.go(24_000); expect(await game.step(), 'she is never stuck').toBe('map')
    await game.page.evaluate(() => { window.requestAnimationFrame = (window as unknown as { real: typeof requestAnimationFrame }).real })
    const d = await game.saved(); expect(d.players.duck!.run!.step, 'her place is kept').toBe('see'); expect(d.players.duck!.ideas).toHaveLength(1); expect((await repairs(game)).join()).toContain('see')
    await game.touch('place-2'); expect(await game.step()).toBe('see'); await game.until('done'); game.clean()
  })
  test('waiting for her is not trouble: nobody hurries her', async ({ game }) => {
    await game.open(save({ duck: player({ run: runAt('guess0') }) })); await game.login(); await game.until('ask'); await game.go(120_000); expect(await game.step()).toBe('guess0'); expect(await game.phase()).toBe('ask'); expect(await repairs(game)).toEqual([]); game.clean()
  })
})

test.describe('the app itself breaks', () => {
  /** The app's own code fails this many times while it draws the screen. */
  const fail = (g: Game, times: number, where: 'login' | 'level') => g.page.addInitScript(([n, w]) => {
    let left = n as number; const map = Array.prototype.map, min = Math.min
    if (w === 'login') Array.prototype.map = function (this: unknown[], ...a: Parameters<typeof map>) { if (this[0] === 'gumamela' && left-- > 0) throw new Error('broken on purpose data:image/jpeg;base64,AAAA'); return map.apply(this, a) } as typeof map
    else Math.min = (...a) => { if (a[0] === 0.42 && left-- > 0) throw new Error('broken on purpose'); return min(...a) }
  }, [times, where] as const)
  const kept = async (g: Game) => { const d = await g.saved(); expect(d.players.duck!.ideas).toHaveLength(1); expect(d.players.duck!.results).toHaveLength(1); expect(JSON.stringify(d.reports)).not.toContain('base64'); return d }
  test('once at the start: it starts again, and nothing is lost', async ({ game }) => {
    await fail(game, 2, 'login'); await game.open(save({ duck: player({ ...old, run: runAt('guess0') }) })); await game.go(1000); await game.login(); expect(await game.step()).toBe('guess0'); await kept(game)
  })
  test('again and again at the start: she can still play, and the save stays', async ({ game }) => {
    await fail(game, 14, 'login'); await game.open(save({ duck: player({ ...old, run: runAt('guess0') }) })); await game.go(3000); expect(await game.has('pic-duck'), 'never an empty screen').toBe(true); await kept(game)
    await game.login(); await game.go(1000); await game.touch('no-photo'); await game.touch('place-2'); expect(await game.step()).toBe('why'); await kept(game)
  })
  test('always: one big button instead of an empty screen', async ({ game }) => {
    await fail(game, 1e9, 'login'); await game.open(save({ duck: player({ ...old, run: runAt('guess0') }) })); await game.go(3000); const b = await game.page.locator('[data-id=again]').boundingBox(); expect(b!.width).toBeGreaterThanOrEqual(86); await kept(game)
  })
  test('in the middle of a game: back to the start, then on', async ({ game }) => {
    await game.open(save({ duck: player({ ...old, run: runAt('guess0') }) })); await fail(game, 1e9, 'level'); await game.page.reload(); await game.go(2500); await game.login(); await game.go(1500); expect(await game.has('pic-duck')).toBe(true)
    await game.login(); await game.go(1500); expect(await game.has('pic-duck')).toBe(true); const d = await kept(game); expect(d.players.duck!.run, 'the broken game is put away').toBeUndefined()
    await game.login(); await game.go(1500); expect(await game.has('pic-duck')).toBe(false)
  })
  test('the grown-up can read what the app repaired', async ({ game }) => {
    const d = save({ duck: player(old) }); d.reports = [{ at: NOW - 5000, version: '0.3.0', level: '3B', step: 'guard', actions: [], message: 'words were cut (780x360, guess0)', fixed: true }]
    await game.open(d); await game.touch('grown'); const [a, b] = (await game.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number); for (const n of String(a! * b!)) await game.touch(`digit-${n}`)
    await expect(game.page.locator('[data-id=repairs]')).toContainText('repaired itself once'); await expect(game.page.locator('[data-id=repairs]')).toContainText('words were cut'); game.clean()
  })
})

test('the rain falls into the drum, never beside it', async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('guess1'), seed: 77 } }) })); await game.login(); await game.until('ask')
  for (const [width, height] of [[780, 360], [360, 780], [800, 240]] as const) {
    await game.page.setViewportSize({ width, height }); await game.go(300)
    const beside = await game.page.evaluate(() => {
      const out = new Set<string>()
      // Each drop is looked at along its whole way down.
      for (const a of document.getAnimations().filter((x) => (x.effect as KeyframeEffect).target?.classList.contains('drop'))) { const e = (a.effect as KeyframeEffect).target as SVGGraphicsElement; if (+getComputedStyle(e.closest('.rain')!).opacity < 0.5) continue; a.pause()
        for (let t = 0; t < 1000; t += 50) { a.currentTime = 10_000 + t; const d = e.getBoundingClientRect(), hole = document.querySelector('#win path')!, m = (document.querySelector('[data-p=drum]') as SVGGraphicsElement).getScreenCTM()!, b = (hole as SVGGraphicsElement).getBBox(), top = m.d * b.y + m.f, l = m.a * b.x + m.e, r = l + m.a * b.width; if (d.top > top - 6 * m.d && (d.left < l - 2 || d.right > r + 2)) out.add(`${e.closest('.rain')!.getAttribute('data-p')}: ${Math.round(d.left)}-${Math.round(d.right)}, the drum: ${Math.round(l)}-${Math.round(r)}`) } a.play() }
      return [...out]
    })
    expect(beside, `${width} x ${height}`).toEqual([])
  }
  game.clean()
})
test('the new friends are big enough to touch at every size', async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('yours'), ...three() } }) })); await game.login(); await game.until('play'); await game.touch('friends')
  for (const [width, height] of [[780, 360], [740, 320], [667, 375], [640, 320], [800, 240], [360, 780], [390, 600], [1280, 800]] as const) { await game.page.setViewportSize({ width, height }); await game.go(400); expect(await game.page.locator('.tray .tap').count()).toBe(5); await look(game, `friends at ${width} x ${height}`) }
  await game.touch('add-crab'); expect((await game.saved()).players.duck!.stickers).toHaveLength(1); game.clean()
})
