// Problems found in the design check. Each test showed the problem before it was fixed.
import { expect, player, save, test, type Game } from './kit'

const openGrown = async (game: Game) => {
  await game.touch('grown')
  const [a, b] = (await game.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number)
  for (const d of String(a! * b!)) await game.touch(`digit-${d}`)
}

test('a fast double touch on erase never erases', async ({ game }) => {
  await game.open(save({ duck: player(), carabao: player() })); await openGrown(game)
  for (const id of ['erase-duck', 'erase-carabao', 'erase-all']) {
    const e = game.page.locator(`[data-id=${id}]`); await e.scrollIntoViewIfNeeded(); const b = (await e.boundingBox())!
    for (const at of [0.15, 0.5, 0.85]) { const spot = [b.x + b.width * at, b.y + b.height / 2] as const; await game.page.touchscreen.tap(...spot); await game.page.touchscreen.tap(...spot) }
    await game.go(400); expect(Object.keys((await game.saved()).players).sort(), id).toEqual(['carabao', 'duck'])
  }
  await game.page.locator('[data-id=erase-duck]').click(); await game.page.locator('[data-id=keep]').click()
  await expect(game.page.locator('[data-id=keep]')).toHaveCount(0); expect((await game.saved()).players.duck, 'keep keeps').toBeTruthy(); game.clean()
})

for (const [width, height] of [[780, 360], [740, 320], [667, 375], [844, 390], [1024, 768], [1280, 800]] as const) test(`no two buttons touch each other at ${width} by ${height}`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await game.open(save({ gumamela: player(), duck: player() }))
  const close = () => game.page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLElement>('button[data-id]')].map((e) => ({ id: e.dataset.id, b: e.getBoundingClientRect() })), bad: string[] = []
    all.forEach((p, i) => all.slice(i + 1).forEach((q) => { const gap = Math.max(Math.max(p.b.left, q.b.left) - Math.min(p.b.right, q.b.right), Math.max(p.b.top, q.b.top) - Math.min(p.b.bottom, q.b.bottom)); if (gap < 7.5) bad.push(`${p.id} and ${q.id}: ${Math.round(gap)} px`) }))
    return bad
  })
  expect(await close(), 'log-in').toEqual([]); await game.touch('pic-carabao'); expect(await close(), 'name').toEqual([]); await game.touch('name-ok'); expect(await close(), 'clothes').toEqual([]); await game.touch('wear-frog'); expect(await close(), 'photo').toEqual([]); game.clean()
})

test('the camera hole of a phone never sits on a button', async ({ game }) => {
  await game.open(save({ duck: player() })); const cdp = await game.page.context().newCDPSession(game.page)
  await cdp.send('Emulation.setSafeAreaInsetsOverride' as never, { insets: { left: 36, right: 36 } } as never); await game.go(200)
  for (const step of ['log-in', 'map']) {
    const [left, right] = await game.page.evaluate(() => { const b = [...document.querySelectorAll('button[data-id]')].map((e) => e.getBoundingClientRect()); return [Math.min(...b.map((x) => x.left)), innerWidth - Math.max(...b.map((x) => x.right))] })
    expect(left, step).toBeGreaterThanOrEqual(36); expect(right, step).toBeGreaterThanOrEqual(36); if (step === 'log-in') await game.login()
  }
})

test('with less motion on, a hint glows without blinking', async ({ game }) => {
  await game.page.emulateMedia({ reducedMotion: 'reduce' }); await game.open()
  const moving = await game.page.evaluate(() => ['pick hint', 'card hint', 'go', 'bob'].filter((c) => { const e = document.createElement('i'); e.className = c; document.querySelector('.app')!.append(e); const on = getComputedStyle(e).animationName !== 'none'; e.remove(); return on }))
  expect(moving).toEqual([])
})
