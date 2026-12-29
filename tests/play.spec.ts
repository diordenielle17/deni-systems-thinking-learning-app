import { STEPS } from '../src/flow/run'
import { wayOf } from '../src/levels/types'
import { en } from '../src/words/en'
import { expect, look, NOW, player, runAt, save, test } from './kit'

test('a whole first play, all right', async ({ game }) => {
  await game.open(); await look(game, 'login'); await game.login(); await look(game, 'name'); await game.touch('name-ok'); await look(game, 'clothes'); await game.touch('wear-frog'); await look(game, 'face'); await game.touch('no-photo'); await look(game, 'map'); await game.touch('place-2')
  for (const s of STEPS.slice(0, -1)) { expect(await game.step()).toBe(s); await game.playStep() }
  expect(await game.step()).toBe('end'); await game.go(4000); await look(game, 'end')
  const p = (await game.saved()).players.duck!
  expect(p.results).toHaveLength(1); expect(p.results[0]).toMatchObject({ grade: 'alone', first: { happen: true, change: true } }); expect(p.run).toBeUndefined(); expect(p.done).toEqual(['3B'])
  await game.touch('go'); expect(await game.step()).toBe('map'); game.clean()
})
test('a play with many misses still ends well', async ({ game }) => {
  await game.open(save({ duck: player() })); await game.login(); await game.touch('no-photo'); await game.touch('place-2')
  for (const s of STEPS.slice(0, -1)) { expect(await game.step()).toBe(s); await game.playStep(2) }
  expect(await game.step()).toBe('end'); expect((await game.saved()).players.duck!.results[0]!.grade).toBe('notyet'); game.clean()
})
for (const s of STEPS.slice(0, -1)) test(`nothing is cut, small or covered: ${s}`, async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt(s) }) })); await game.login(); await game.go(200); await look(game, `${s}, start`); await game.go(2500); await look(game, `${s}, middle`)
  if (s === 'yours') { for (let i = 0; i < 3; i++) { await game.findWay(); await look(game, `yours, way ${i + 1}`) } await game.untilLine('You found three ways!'); await look(game, 'yours, all found'); await game.touch('friends'); await look(game, 'friends tray'); await game.touch('add-crab'); expect((await game.saved()).players.duck!.stickers).toHaveLength(1); await game.touch('sticker-0'); await game.touch('what'); await look(game, 'what if'); await game.touch('if-dry'); await game.go(9000); await look(game, 'after what if') }
  else if (s !== 'try') { if (s === 'look') { await game.until('play'); await look(game, 'look, her turn'); await game.touch('left') } await game.until('ask', 'done', 'tell'); await look(game, `${s}, ready`); if ((await game.phase()) === 'ask') { await game.touch('card-0'); await game.go(1500); await look(game, `${s}, showing`); await game.until('ask', 'done'); await look(game, `${s}, marked`) } }
  game.clean()
})
test('finds three ways, and an old way does not count twice', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('yours') }) })); await game.login(); await game.until('play'); await game.go(2500)
  await game.touch('left'); await game.go(5000); expect((await game.run())!.ways).toEqual(['1-1-0'])
  await game.touch('right'); await game.go(1500); await game.touch('right'); await game.go(5000); expect((await game.run())!.ways).toEqual(['1-1-0'])
  await game.touch('rain'); await game.touch('right'); await game.go(5000); await game.touch('rain'); await game.touch('left'); await game.touch('right'); await game.go(5000)
  expect((await game.run())!.ways).toEqual(['1-1-0', '2-1-1', '0-0-0']); expect(await game.page.locator('.slot.lit').count()).toBe(3); expect(await game.page.locator('.slot.secret.lit').count()).toBe(1)
  await look(game, 'three ways'); await game.leave(); await game.touch('book'); expect(await game.page.locator('.idea:not(.none)').count()).toBe(3); game.clean()
})
test('comes back tomorrow: one question, then on from the same place', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('change'), lastSeen: NOW - 26 * 3600_000 }) })); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder')
  await game.until('ask'); await look(game, 'reminder'); await game.touch('card-0'); await game.until('done', 'offer'); await look(game, 'reminder marked'); await game.touch('go'); expect(await game.step()).toBe('change')
  expect((await game.saved()).players.duck!.reminders).toHaveLength(1); game.clean()
})
for (const good of [true, false]) test(`the reminder, answered ${good ? 'right: the answer stays big beside the go button' : 'not yet right: two big choices, and no small cards'}`, async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('change'), lastSeen: NOW - 26 * 3600_000 }) })); await game.login(); await game.touch('no-photo'); await game.until('ask')
  const n = (id: string) => game.page.locator(`[data-p=${id}]>g>g`).count(), w = en.option[wayOf({ in: await n('cue-in'), out: await n('cue-out') })], labels = await game.page.locator('.card').evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')))
  expect(labels).toContain(w); await game.touch(`card-${labels.findIndex((l) => (l === w) === good)}`); await game.until(good ? 'done' : 'offer'); await game.go(1500); await look(game, 'reminder, a moment later')
  expect(await game.page.locator('.card').count()).toBe(good ? 1 : 0); game.clean()
})
test('away for more than a week: offers one replay', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('know'), lastSeen: NOW - 9 * 86400_000 }) })); await game.login(); await game.touch('no-photo'); await game.until('ask'); await game.touch('card-1'); await game.until('offer'); await look(game, 'offer'); await game.touch('replay'); expect(await game.step()).toBe('why'); game.clean()
})
test('the grown-up area opens with a sum and shows her play', async ({ game }) => {
  await game.open(save({ duck: player({ done: ['3B'], ideas: [{ level: '3B', key: '0-0-0', own: true }], results: [{ level: '3B', at: NOW, grade: 'help', first: { guess0: true, guess1: false, reason: true, happen: true, change: false }, story: 'eggs', seed: 3 }] }) }))
  await game.touch('grown'); for (let i = 0; i < 3; i++) { await game.touch('digit-1'); await game.touch('digit-1') } expect(await game.has('pic-duck'), 'three wrong answers close it').toBe(true)
  await game.touch('grown'); const [a, b] = (await game.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number); for (const d of String(a! * b!)) await game.touch(`digit-${d}`)
  const sheet = game.page.locator('.sheet'); await expect(sheet).toContainText('She got it with help'); await expect(sheet).toContainText('The rice bag at home'); await expect(sheet).toContainText('Secret way')
  expect(await sheet.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
  await game.page.locator('[data-id=erase-duck]').click(); expect((await game.saved()).players.duck, 'one press only asks').toBeTruthy(); await game.page.locator('[data-id=erase-duck]').click(); expect((await game.saved()).players.duck).toBeUndefined()
  await game.page.locator('[data-id=close]').click(); expect(await game.has('pic-duck')).toBe(true); game.clean()
})

// Seen now and then in the long run: when Kislap waves, it grows, and then it lay on the level bar.
for (const [w, h] of [[360, 780], [390, 700], [360, 500], [800, 1280], [780, 360], [640, 320]] as const) test(`Kislap waves without lying on another button: ${w} x ${h}`, async ({ game }) => {
  await game.page.setViewportSize({ width: w, height: h }); await game.open(save({ duck: player({ run: runAt('guess0') }) })); await game.login(); await game.go(1500)
  const bad = await game.page.evaluate(() => {
    const me = document.querySelector<HTMLElement>('.level .hear')!; me.classList.add('call'); const a = me.getAnimations().find((x) => (x as CSSAnimation).animationName === 'call')!; a.pause(); a.currentTime = 500
    const b = me.getBoundingClientRect(), out = [...document.querySelectorAll<HTMLElement>('.tap')].filter((e) => e !== me).flatMap((e) => { const q = e.getBoundingClientRect(), dx = Math.min(b.right, q.right) - Math.max(b.left, q.left), dy = Math.min(b.bottom, q.bottom) - Math.max(b.top, q.top); return dx > 1 && dy > 1 ? [`${e.dataset.id} by ${dx.toFixed(1)} x ${dy.toFixed(1)}`] : [] })
    if (b.width < me.offsetWidth * 1.05) out.push('it does not wave any more'); if (b.right > innerWidth || b.left < 0 || b.top < 0 || b.bottom > innerHeight) out.push('it leaves the screen'); return out
  }); expect(bad).toEqual([])
})
