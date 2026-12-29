// A wild child: 1,000 random touches, drags and rests on every screen. It must never crash, freeze or lose her place.
import { random } from '../src/engine/sim'
import { STEPS } from '../src/flow/run'
import { ch1 } from '../src/levels/ch1'
import { ch4 } from '../src/levels/ch4'
import { expect, NOW, player, runAt, save, test, type Game } from './kit'

const TOUCHES = 1000
async function wild(g: Game, seed: number) {
  const r = random(seed), size = g.page.viewportSize()!, cdp = await g.page.context().newCDPSession(g.page)
  const send = (type: string, pts: [number, number, number][]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) })
  const xy = (): [number, number] => [Math.floor(r() * size.width), Math.floor(r() * size.height)]
  // Touches are sent in small groups without waiting in between, like many quick fingers. The order is kept.
  let group: Promise<unknown>[] = []
  for (let i = 0; i < TOUCHES; i++) {
    const [x, y] = xy(), kind = r()
    group.push(send('touchStart', [[x, y, 0]]))
    if (kind < 0.2) { const [a, b] = xy(); group.push(send('touchMove', [[a, b, 0]])) }
    else if (kind < 0.27) { const [a, b] = xy(); group.push(send('touchStart', [[x, y, 0], [a, b, 1]])) }
    group.push(send(kind > 0.97 ? 'touchCancel' : 'touchEnd', []))
    if (i % 4 === 3) { await Promise.all(group); group = []; await g.go(kind > 0.9 ? 2200 : 130) }
  }
  await Promise.all(group)
}
/** After the storm she can still get home and play. */
async function calm(g: Game) {
  await g.go(1000)
  for (let i = 0; i < 14 && !(await g.has('pic-duck')); i++) {
    const out = (await g.has('yes')) ? 'yes' : (await g.has('stay')) ? 'stay' : (await g.has('island')) ? 'island' : (await g.has('close')) ? 'close' : (await g.page.locator('.what .tap').count()) ? (await g.page.locator('.what .tap').first().getAttribute('data-id'))! : (await g.has('leave')) ? 'leave' : (await g.has('back')) ? 'back' : 'go'
    if (out === 'go' && !(await g.has('go'))) { await g.go(3000); continue }
    if (out === 'close') await g.page.locator('[data-id=close]').click(); else await g.touch(out)
    await g.go(600)
  }
  expect(await g.has('pic-duck'), 'she can get back to the pictures').toBe(true)
  expect((await g.saved()).reports, 'nothing broke').toEqual([]); g.clean()
  const p = (await g.saved()).players.duck; if (p?.run) expect(STEPS).toContain(p.run.step)
}
const done = { done: ['3B'], stories: ['eggs'], ideas: [{ level: '3B', key: '1-1-0', own: true }], results: [{ level: '3B', at: NOW, grade: 'alone' as const, first: {}, story: 'eggs', seed: 4 }] }
const screens: [string, (g: Game) => Promise<void>][] = [
  ['log in', async (g) => g.open()],
  ['name', async (g) => { await g.open(); await g.login() }],
  ['clothes', async (g) => { await g.open(); await g.fresh() }],
  ['menu', async (g) => { await g.open(save({ duck: player({ ...done, run: runAt('guess0') }) })); await g.login(); await g.touch('menu') }],
  ['face', async (g) => { await g.open(save({ duck: player() })); await g.login() }],
  ['map', async (g) => { await g.open(save({ duck: player(done) })); await g.login(); await g.touch('no-photo') }],
  ['the music show', async (g) => { await g.open(save({ duck: player(done) })); await g.login(); await g.touch('no-photo'); await g.touch('place-show') }],
  ['the dressing room', async (g) => { await g.open(save({ duck: player(done) })); await g.login(); await g.touch('no-photo'); await g.touch('place-show'); await g.touch('star-duck'); await g.touch('booth') }],
  ['the end of the show', async (g) => { await g.open(save({ duck: player(done) })); await g.login(); await g.touch('no-photo'); await g.touch('place-show'); for (const w of ['duck', 'kid', 'cara']) await g.touch(`star-${w}`); await g.go(9000); await g.touch('star-frog'); await g.go(6000); await g.touch('leave'); await g.go(600); await expect(g.page.locator('[data-mode=end]')).toHaveCount(1) }],
  ['idea book', async (g) => { await g.open(save({ duck: player(done) })); await g.login(); await g.touch('no-photo'); await g.touch('book') }],
  ['reminder', async (g) => { await g.open(save({ duck: player({ ...done, lastSeen: NOW - 9 * 86400_000 }) })); await g.login(); await g.touch('no-photo') }],
  ['grown-up sum', async (g) => { await g.open(save({ duck: player(done) })); await g.touch('grown') }],
  ...STEPS.slice(0, -1).map((s): [string, (g: Game) => Promise<void>] => [s, async (g) => { await g.open(save({ duck: player({ ...done, run: runAt(s) }) })); await g.login() }]),
  ...STEPS.slice(0, -1).map((s): [string, (g: Game) => Promise<void>] => [`Goat hill, ${s}`, async (g) => { await g.open(save({ duck: player({ ...done, run: runAt(s, 77, ch4) }) })); await g.login() }]),
  ...STEPS.slice(0, -1).map((s): [string, (g: Game) => Promise<void>] => [`The bakery, ${s}`, async (g) => { await g.open(save({ duck: player({ ...done, run: runAt(s, 77, ch1) }) })); await g.login() }]),
]
screens.forEach(([name, go], i) => test(`${TOUCHES} wild touches: ${name}`, async ({ game }) => { await go(game); await wild(game, 100 + i); await calm(game) }))
