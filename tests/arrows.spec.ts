// The arrows that explain: whole, plain, and never on top of the water they are about.
import { expect, player, runAt, save, test, type Game } from './kit'

const arrows = (game: Game) => game.page.evaluate(() => [...document.querySelectorAll<SVGGElement>('.play .trail.on')].map((g) => {
  const p = g.querySelector<SVGPathElement>('.body')!, len = p.getTotalLength(), end = p.getPointAtLength(len), drawn = p.style.strokeDasharray ? parseFloat(p.style.strokeDasharray) - parseFloat(p.style.strokeDashoffset || '0') : len
  const [x, y] = g.querySelector('.tip')!.getAttribute('transform')!.match(/-?[\d.]+/g)!.map(Number); return { id: g.dataset.p!, short: Math.round(Math.max(0, len - drawn)), off: Math.round(Math.hypot(end.x - x!, end.y - y!)) }
}))
const seen = (game: Game, css: string) => game.page.evaluate((c) => { const e = document.querySelector(c)!; return +getComputedStyle(e).opacity > 0.05 }, css)
const lesson = (up: 0 | 1 | 2, out: 0 | 1 | 2) => save({ duck: player({ run: { ...runAt('lesson'), did: { in: up, out } } }) })

for (const [w, h] of [[780, 360], [820, 330], [390, 700], [360, 780], [1280, 800]] as const) test(`every arrow is whole at ${w} x ${h}`, async ({ game }) => {
  await game.page.setViewportSize({ width: w, height: h }); await game.open(lesson(2, 2)); await game.login(); await game.until('done')
  expect(await arrows(game)).toEqual(['t-rain1', 't-rain2', 't-left', 't-right'].map((id) => ({ id, short: 0, off: 0 }))); game.clean()
})
for (const ms of [300, 1300, 2900, 3700]) test(`the phone turns while an arrow grows (${ms} ms): it is still whole`, async ({ game }) => {
  await game.open(lesson(2, 2)); await game.login(); await game.go(ms); await game.page.setViewportSize({ width: 390, height: 700 }); await game.until('done')
  expect((await arrows(game)).map((a) => [a.id, a.short, a.off])).toEqual(['t-rain1', 't-rain2', 't-left', 't-right'].map((id) => [id, 0, 0])); game.clean()
})
test('an arrow takes the place of the drops and the stream, and gives it back', async ({ game }) => {
  await game.open(save({ duck: player({ run: { ...runAt('see'), did: { in: 1, out: 1 } } }) })); await game.login(); await game.until('done'); await game.go(400)
  expect((await arrows(game)).map((a) => a.id)).toEqual(['t-rain1', 't-left']); expect([await seen(game, '[data-p=rain-1]'), await seen(game, '.streamL')], 'the arrow alone').toEqual([false, false])
  await game.touch('again'); await game.until('watch'); await expect.poll(async () => [await arrows(game), await seen(game, '[data-p=rain-1]'), await seen(game, '.streamL')], 'she looks again: the water is back').toEqual([[], true, true]); game.clean()
})
