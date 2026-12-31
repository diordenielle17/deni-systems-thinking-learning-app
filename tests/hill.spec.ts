// Goat hill, the second place, on every screen: nothing is cut, small, covered or too tight.
import { covered, expect, look, test, tight } from './kit'
import { en } from '../src/words/en'
import { enter, PLAY, right } from './hill-kit'

// The same 13 screens as the water drum: phones, tablets, and what is left when the browser's own bars take a part.
const sizes = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280], [800, 240], [660, 200], [740, 280], [390, 600], [360, 500], [600, 620]] as const
for (const [width, height] of sizes) test.describe(`${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  for (const s of PLAY.filter((x) => x !== 'know')) test(`nothing lies on the picture: ${s}, ${width} x ${height}`, async ({ game }) => {
    await enter(game, s)
    const check = async (when: string) => { expect(await covered(game), `${s}, ${when}`).toEqual([]); expect(await tight(game, Math.min(width, height) / 100), `air between everyone: ${s}, ${when}`).toEqual([]); await look(game, `${s}, ${when}`) }
    await game.go(700); await check('first line'); await game.until('ask', 'done', 'tell', 'play'); await game.go(1500); await check('ready')
    if ((await game.phase()) === 'ask') { const r = await right(game); await game.touch(`card-${(r + 1) % 3}`); await game.go(1500); await look(game, `${s}, she sees what happens`); await game.until('ask'); await check('not yet'); await game.touch(`card-${r}`); await game.until('done'); await check('right') }
    if (s === 'see') { await game.touch('join-end'); await look(game, 'one end held'); await game.touch('join-start'); await game.until('done'); await check('joined') }
    if (s === 'yours') { await game.touch('gate'); await game.day(); await game.day(); await check('the gate is closed'); await game.findWay(); await game.go(900); await check('no rain'); await game.findWay(); await game.untilLine(en.allWays[0]!); await game.go(900); await check('three ways'); await game.touch('what'); await look(game, 'what if') }
    expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
  })
  test(`what she knows, the map and the idea book fit: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'know', 77, {}, { ideas: [{ level: '3B', key: '1-1-0', own: true }, ...['1', '2', '0'].map((key) => ({ level: '4', key, own: true }))] }); await game.go(900); await look(game, 'know, first'); await game.until('done'); await look(game, 'know')
    await game.leave(); await look(game, 'map')
    // Only the glow may run over the edge. A whole place, awake or sleeping, stands on the screen.
    expect(await game.page.evaluate(() => [...document.querySelectorAll<SVGGElement>('[data-p^="place-"]')].flatMap((g) => [...g.children].filter((e) => !/url\(#h-/.test(e.getAttribute('fill') ?? '')).flatMap((e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 ? [`${g.dataset.p}: ${[b.left, b.top, b.right, b.bottom].map(Math.round)}`] : [] }))), 'every place is whole on the map').toEqual([])
    await game.touch('levels'); await look(game, 'levels'); await game.touch('stay'); await game.touch('book'); await look(game, 'book'); expect(await game.page.locator('.idea:not(.none)').count()).toBe(3); await game.touch('page'); await look(game, 'next page'); expect(await game.page.locator('.idea:not(.none)').count()).toBe(1); game.clean()
  })
})

// Found by random touches: the longest sentence with its two pictures hung over the edge of the phone.
sizes.forEach(([width, height]) => test(`what Kislap says about each way fits: ${width} x ${height}`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await enter(game, 'yours'); await game.until('play'); await game.go(1200)
  for (const n of [1, 2, 3, 4]) { await game.findWay(); const key = (await game.run())!.ways.at(-1); for (let i = 0; i < 14; i++) { await look(game, `way ${key}, ${await game.line()}`); await game.go(700) } expect((await game.run())!.ways).toHaveLength(n) }
  expect((await game.saved()).reports, 'no repair was needed').toEqual([]); game.clean()
}))
