// The bakery, the third place, on every screen: nothing is cut, small, covered or too tight.
import { ch1 } from '../src/levels/ch1'
import { crews } from '../src/levels/crews'
import * as bakery from '../src/art/bakery'
import * as crew from '../src/art/crew'
import { en } from '../src/words/en'
import { covered, expect, look, NOW, player, save, test, tight } from './kit'
import { PLAY } from './hill-kit'
import { solves } from '../src/flow/team'
import { enter, right, seedFor } from './bakery-kit'

// The same 13 screens as the other places: phones, tablets, and what is left when the browser's own bars take a part.
const sizes = [[780, 360], [915, 412], [640, 320], [1024, 768], [1280, 800], [360, 780], [800, 1280], [800, 240], [660, 200], [740, 280], [390, 600], [360, 500], [600, 620]] as const
for (const [width, height] of sizes) test.describe(`${width} x ${height}`, () => {
  test.use({ viewport: { width, height } })
  for (const s of PLAY.filter((x) => x !== 'know')) test(`nothing lies on the picture: ${s}, ${width} x ${height}`, async ({ game }) => {
    await enter(game, s)
    const check = async (when: string) => { expect(await covered(game), `${s}, ${when}`).toEqual([]); expect(await tight(game, Math.min(width, height) / 100), `air between everyone: ${s}, ${when}`).toEqual([]); await look(game, `${s}, ${when}`) }
    await game.go(700); await check('first line'); await game.until('ask', 'done', 'tell', 'play'); await game.go(1500); await check('ready')
    if ((await game.phase()) === 'ask') { const r = await right(game); await game.touch(`card-${(r + 1) % 3}`); await game.go(1500); await look(game, `${s}, she sees what happens`); await game.until('ask'); await check('not yet'); await game.touch(`card-${r}`); await game.until('done'); await check('right') }
    if (s === 'look') { await game.touch('lamp'); await game.until('watch'); await game.until('play'); await check('the lamp is gone') }
    if (s === 'yours') { await game.touch('hen'); await game.go(900); await check('the eggs stop'); await game.go(5000); await check('the hen is gone'); await game.touch('wood'); await game.go(6000); await check('the secret'); await game.findWay(); await game.untilLine(en.allWays[0]!); await check('three ways'); await game.touch('what'); await look(game, 'what if') }
    expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
  })
  test(`what she knows, the map, the list and the idea book fit: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'know', 77, {}, { ideas: ch1.parts.concat('wood').map((key) => ({ level: '1', key, own: true })) }); await game.go(900); await look(game, 'know, first'); await game.until('done'); await look(game, 'know')
    await game.leave(); await look(game, 'map'); await game.touch('levels'); await look(game, 'levels'); await game.touch('stay'); await game.touch('book'); await look(game, 'book'); expect(await game.page.locator('.idea:not(.none)').count()).toBeGreaterThanOrEqual(3); game.clean()
  })
  for (const id of ch1.parts) test(`why it stopped fits, also when she took the ${id}: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'lesson', seedFor((p) => solves(ch1, p.mission).includes(id)), { took: id }); await game.go(600); expect(await game.line()).toBe(ch1.was[id]); await look(game, 'why'); expect(await covered(game)).toEqual([]); await game.until('done'); await look(game, 'what it teaches')
    expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
  })
  test(`she comes back, and the question fits: ${width} x ${height}`, async ({ game }) => {
    await game.open(save({ duck: player({ done: ['3B', '4', '1'], stories: ch1.stories.filter((x) => x !== 'show'), lastSeen: NOW - 9 * 86400_000, results: [{ level: '1', at: NOW - 9 * 86400_000, grade: 'alone', first: {}, story: 'ride', seed: 4 }] }) })); await game.login(); await game.touch('no-photo')
    const check = async (when: string) => { expect(await covered(game), when).toEqual([]); expect(await tight(game, Math.min(width, height) / 100), when).toEqual([]); await look(game, when) }
    await game.until('ask'); await game.untilLine(crews.show!.away); await check('who is gone'); await game.untilLine(en.team.stops); await check('the question'); await game.touch('card-0'); for (let i = 0; i < 12 && (await game.line()) !== crews.show!.so; i++) await game.go(400); await check('what stopped'); await game.until('offer'); await check('again?'); game.clean()
  })
  test(`what Kislap says about each way fits: ${width} x ${height}`, async ({ game }) => {
    await enter(game, 'yours'); await game.until('play'); await game.go(1200)
    for (const id of ['wood', ...ch1.parts]) { await game.touch(id); for (let i = 0; i < 13; i++) { await look(game, `${id}: ${await game.line()}`); await game.go(700) } }
    expect((await game.run())!.ways).toHaveLength(5); expect((await game.saved()).reports, 'no repair was needed').toEqual([]); game.clean()
  })
})
for (const [width, height] of [[780, 360], [360, 780], [640, 320]] as const) for (const id of ch1.stories) test(`every new place fits: ${id}, ${width} x ${height}`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await enter(game, 'place', 77, { used: ch1.stories.filter((x) => x !== id) }); await game.playStep(); expect(await game.step()).toBe('happen')
  for (const s of ['happen', 'change']) {
    await game.until('ask'); await game.go(1500); expect(await covered(game), s).toEqual([]); expect(await tight(game, 3.2), s).toEqual([]); await look(game, s)
    for (const wrong of [1, 2]) { const r = await right(game); await game.touch(`card-${(r + wrong) % 3}`); await game.go(900); expect(await covered(game), `${s}, she tries it`).toEqual([]); await look(game, `${s}, she tries it`); await game.until('ask') }
    await game.touch(`card-${await right(game)}`); await game.until('done'); expect(await covered(game), `${s}, right`).toEqual([]); await look(game, `${s}, right`); if (s === 'happen') await game.touch('go')
  }
  game.clean()
})

const whole = (svgs: [string, string][]) => svgs.map(([n, h]) => `<div data-n="${n}">${h}</div>`).join('')
// The pictures of the new places are cut off by their own frame, like photos. These have no frame.
test('small pictures are whole', async ({ page }) => {
  const parts = [...ch1.parts, 'eggs', 'dough', 'cookies', 'lamp', 'wood']
  const all: [string, string][] = [...parts.flatMap((id): [string, string][] => [[id, bakery.partPic(id)], [`no ${id}`, bakery.gonePic(id)]]), ...['eggs', 'dough', 'cookies', 'oven'].map((id): [string, string] => [`${id} stopped`, bakery.stoppedPic(id)]), ...(['raincoat', 'farmer', 'firefly', 'frog'] as const).map((c): [string, string] => [`hands ${c}`, crew.handsPic(c)])]
  await page.setContent(whole(all))
  expect(await page.evaluate(() => [...document.querySelectorAll<SVGSVGElement>('svg')].flatMap((s) => { const v = s.viewBox.baseVal, b = s.getBBox(); return b.x < v.x - 1 || b.x + b.width > v.x + v.width + 1 || b.y < v.y - 1 || b.y + b.height > v.y + v.height + 1 ? [`${s.closest('div')!.dataset.n}: ${[b.x, b.y, b.x + b.width, b.y + b.height].map(Math.round)}`] : [] }))).toEqual([])
})
test('no picture of a new place shows the thing that is the answer: she has to think of it', () => {
  // Flips cannot be drawn without somebody who flips, so there she may read it from the dark picture.
  for (const c of Object.values(crews).filter((x) => x.id !== 'gym')) {
    const parts = (h: string) => new Set([...h.matchAll(/ d="([^"]{24,})"/g)].map((x) => x[1]!)), thing = parts(crew.HELP[c.help]!("raincoat"))
    for (const m of [...c.chain, ...c.free]) expect([...thing].filter((d) => parts(crew.crewPic(c.id, m.id)).has(d)), `${c.id}, ${m.id}: ${c.help}`).toEqual([])
  }
})
