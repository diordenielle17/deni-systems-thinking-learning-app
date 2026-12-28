// Level 5: "Find 3 ways". The go button waits for the three ways, the goal is shown before it is asked, and nobody gets stuck.
import { ch1 } from '../src/levels/ch1'
import { ch3b } from '../src/levels/ch3b'
import { ch4 } from '../src/levels/ch4'
import type { AnyLevel } from '../src/levels/types'
import { besideHer, en } from '../src/words/en'
import { heard, listen } from './hill-kit'
import { covered, expect, look, player, runAt, save, test, tight, type Game } from './kit'

const GAMES = [['the water drum', ch3b, en.yours], ['Goat hill', ch4, en.loop.yours], ['the bakery', ch1, en.team.yours]] as const
const enter = async (g: Game, level: AnyLevel, ways: string[] = []) => { await g.open(save({ duck: player({ run: { ...runAt('yours', 77, level), ways } }) })); await g.login() }
const filled = (g: Game) => g.page.locator('.slot.lit').count()
/** What Kislap points at now. */
const pointed = (g: Game) => g.page.locator('svg.play').getAttribute('data-hint')

for (const [name, level, goal] of GAMES) {
  test(`${name}: she cannot go on before she has found three ways`, async ({ game }) => {
    await enter(game, level); await game.until('play')
    for (let n = 0; n < 3; n++) {
      expect((await game.run())!.ways).toHaveLength(n); expect(await filled(game)).toBe(n); expect(await game.page.locator('.slot').count()).toBe(3)
      for (const id of ['go', 'what', 'friends']) expect(await game.has(id), `"${id}" waits until she has three ways (${n})`).toBe(false)
      if (n) await game.untilLine(en.more[2 - n]!); else await game.untilLine(goal)
      await game.findWay()
    }
    await game.untilLine(en.allWays[0]!); expect(await filled(game)).toBe(3); expect(await game.has('go')).toBe(true); expect(await game.has('what')).toBe(true)
    await game.touch('go'); expect(await game.step()).toBe('yours'); expect(await game.line()).toBe(en.story); await game.go(2500); await game.touch('go'); await game.go(400); expect(await game.page.locator('.level').count(), 'the play is over').toBe(0)
    expect((await game.saved()).players.duck!.done).toEqual([level.id]); game.clean()
  })
  test(`${name}: she only does what Kislap points at, and finds all three`, async ({ game }) => {
    await enter(game, level); await game.until('play'); let n = 0
    for (; n < 40 && (await filled(game)) < 3; n++) {
      for (let i = 0; i < 100 && !((await game.phase()) === 'play' && (await pointed(game))); i++) await game.go(300)
      const id = (await pointed(game))!; expect(id, 'Kislap shows her what to do').toBeTruthy(); if ((await game.phase()) === 'play' && (await filled(game)) < 3) await game.touch(id); await game.go(3000)
    }
    expect(await filled(game)).toBe(3); expect(n, 'and it does not take long').toBeLessThan(22); game.clean()
  })
  test(`${name}: she closes the app in the middle, and her ways are still there`, async ({ game }) => {
    await enter(game, level, level.help.slice(0, 2)); await listen(game); await game.until('play'); await game.go(6000)
    const said = await heard(game); expect(said, 'what is left to find').toContain(en.more[0]); for (const l of [goal, en.loop.goes, en.loop.can]) expect(said, 'and no long start again').not.toContain(l); expect(await filled(game)).toBe(2); expect(await game.has('go')).toBe(false)
    await game.findWay(); await game.untilLine(en.allWays[0]!); expect(await game.has('go')).toBe(true); game.clean()
  })
  test(`${name}: an older play with three ways can go on at once`, async ({ game }) => { await enter(game, level, level.help.slice(0, 3)); await game.until('play'); await game.go(1500); expect(await game.has('go')).toBe(true); expect(await game.has('what')).toBe(true); game.clean() })
  test(`${name}: every place shows the way that she found, and the empty ones ask`, async ({ game }) => {
    await enter(game, level); await game.until('play'); const art = () => game.page.locator('.slot').evaluateAll((l) => l.map((e) => e.innerHTML)), empty = await art(); expect(new Set(empty).size).toBe(1)
    await game.findWay(); await game.go(6000); await game.until('play'); await game.findWay(); await game.go(6000); const now = await art(); expect(new Set(now).size, 'two different pictures and one empty place').toBe(3); expect(now[2]).toBe(empty[0])
    expect(await game.page.locator('.slot.lit .tick').count(), 'a check on each').toBe(2); game.clean()
  })
  test(`${name}: the grown-up can read what the goal is, until the button comes`, async ({ game }) => {
    await enter(game, level, level.help.slice(0, 2)); await game.until('play'); const note = game.page.locator('.beside'), text = level.kind === 'drum' ? besideHer.yours : level.kind === 'loop' ? besideHer.loop.yours : besideHer.team.yours
    expect(await note.innerText()).toContain(text); await game.findWay(); await game.untilLine(en.allWays[0]!); expect(await note.count()).toBe(0); expect((await game.saved()).reports).toEqual([]); game.clean()
  })
}

test('Goat hill: first she sees the circle go around, then she hears what to do', async ({ game }) => {
  await enter(game, ch4); const seen: number[] = [], heard: string[] = []
  for (let i = 0; i < 200 && (await game.line().catch(() => '')) !== en.loop.change; i++) { const m = await game.moment(), l = await game.line().catch(() => ''); if (seen.at(-1) !== m) seen.push(m); if (l && heard.at(-1) !== l) heard.push(l); await game.go(150) }
  expect(seen, 'one whole time around').toEqual([0, 1, 2, 3, 0]); expect(heard).toEqual([en.loop.goes, en.loop.can, en.loop.yours]); expect(await game.phase()).toBe('play'); game.clean()
})
test('Goat hill: a change is named, and then comes the sun', async ({ game }) => {
  await enter(game, ch4); await game.until('play'); await game.go(6000)
  // Back to how it always is: then there is something to change first.
  for (const [id, says, now, who] of [['gate', en.loop.shut, en.loop.sun, 'sun'], ['gate', en.loop.open, en.loop.change, 'gate'], ['cloud', en.loop.rains[2]!, en.loop.sun, 'sun'], ['cloud', en.loop.rains[0]!, en.loop.sun, 'sun'], ['cloud', en.loop.rains[1]!, en.loop.change, 'gate']] as const) { await game.touch(id); expect(await game.line()).toBe(says); await game.untilLine(now); expect(await pointed(game)).toBe(who) }
  game.clean()
})
test('Goat hill: after a way everything is as before, so each try is a fresh one', async ({ game }) => {
  await enter(game, ch4); await game.until('play'); await game.touch('gate'); await game.day(); await game.day(); expect((await game.run())!.ways).toEqual(['1']); expect(await game.phase(), 'first she sees why it stopped').toBe('show'); expect(await game.line()).toBe(en.loop.stops['1'])
  await game.until('play'); expect(await game.moment()).toBe(0); const c = (await game.page.locator('svg.play').getAttribute('class'))!; expect(c).toContain('gateO'); expect(c).toContain('rain1'); expect(c).not.toContain('rain2')
  await game.touch('gate'); await game.day(); await game.day(); expect((await game.run())!.ways, 'the same way does not count twice').toEqual(['1']); await game.untilLine(en.oldWay); await game.until('play'); expect(await game.moment()).toBe(0); await game.untilLine(en.more[1]!); game.clean()
})
test('Goat hill: only the sun, again and again, changes nothing, and Kislap says what to try', async ({ game }) => {
  await enter(game, ch4); await game.until('play'); for (let i = 0; i < 4; i++) await game.day(); expect((await game.run())!.ways).toEqual([]); await game.untilLine(en.loop.change); game.clean()
})
test('the water drum: while she plays along, the next hint comes soon. While she does nothing, Kislap does not nag', async ({ game }) => {
  await enter(game, ch3b); await game.until('play'); const wait = async () => { let ms = 0; for (; ms < 40_000 && !(await pointed(game)); ms += 500) await game.go(500); return ms }
  await wait(); for (let i = 0; i < 4 && (await filled(game)) < 3; i++) { await game.touch((await pointed(game))!); expect(await wait(), `hint ${i + 2}`).toBeLessThan(19_000) }
  const before = await game.page.locator('.say').innerText(); let said = 0, last = before; for (let i = 0; i < 120; i++) { await game.go(500); const l = await game.page.locator('.say').innerText(); if (l !== last) said++; last = l } expect(said, 'a minute without a touch').toBeLessThan(9); game.clean()
})
for (const [ways, who, says] of [[['1'], 'cloud', en.loop.cloud], [['0'], 'gate', en.loop.gate], [['1', '2'], 'sun', en.loop.sun]] as const) test(`Goat hill: Kislap points only at what brings something new, when she knows ${ways.join(' and ')}`, async ({ game }) => {
  await enter(game, ch4, [...ways]); await game.until('play'); await game.untilLine(says); expect(await pointed(game)).toBe(who); game.clean()
})
// Found by the reviewer that plays like a child.
test('Goat hill: a child who always takes the ringed gate still finds three ways', async ({ game }) => {
  await enter(game, ch4); await game.until('play'); const ringed = () => game.page.evaluate(() => ['gate', 'cloud', 'sun'].filter((id) => document.querySelector(`[data-p=point-${id}]`)!.classList.contains('on')))
  for (let n = 0; n < 40 && (await filled(game)) < 3; n++) { for (let i = 0; i < 100 && !((await game.phase()) === 'play' && (await ringed()).length); i++) await game.go(300); if ((await filled(game)) < 3) await game.touch((await ringed())[0]!); await game.go(2500) }
  expect(await filled(game)).toBe(3); game.clean()
})
test('the water drum: after the first way the next hints lead straight to the second one', async ({ game }) => {
  await enter(game, ch3b); await game.until('play'); const next = async () => { for (let i = 0; i < 80 && !(await pointed(game)); i++) await game.go(300); return (await pointed(game))! }
  const went: string[] = []; for (let i = 0; i < 3; i++) { went.push(await next()); await game.touch(went.at(-1)!) } expect(went, 'she opens the other faucet first, then closes this one').toEqual(['left', 'right', 'left'])
  await game.untilLine(en.newWay); expect((await game.run())!.ways).toEqual(['1-1-0', '1-0-1']); game.clean()
})
for (const [id, maker] of [['cookies', 'oven'], ['dough', 'baker'], ['eggs', 'hen']] as const) test(`the bakery: she touches the ${id}, and Kislap shows who makes them`, async ({ game }) => {
  await enter(game, ch1); await game.until('play'); await game.go(7000); await game.touch(id); expect(await game.line()).toBe(en.team.from[id]); expect(await pointed(game)).toBe(maker); await look(game, `touched the ${id}`); expect((await game.run())!.ways).toEqual([])
  await game.touch(maker); await game.go(5000); expect((await game.run())!.ways).toEqual([maker]); game.clean()
})
for (const [name, level] of GAMES) test(`${name}: the ways look different from each other, and each picture is whole`, async ({ game }) => {
  await enter(game, level, [...level.help]); await game.until('play'); await game.go(1500); await look(game, name); expect(new Set(await game.page.locator('.slot>svg').evaluateAll((l) => l.map((e) => e.outerHTML))).size).toBe(level.help.length); game.clean()
})
// Found on a wide tablet: the note for the grown-up hid the goat on its hill, and at another size the gate.
for (const [width, height] of [[1180, 820], [1200, 620], [1366, 768], [1366, 1024], [1920, 1080]] as const) for (const [name, level] of GAMES) test(`${name}: on a tablet of ${width} x ${height} the note hides nobody`, async ({ game }) => {
  await game.page.setViewportSize({ width, height }); await enter(game, level); await game.until('play'); await game.go(1500)
  const check = async (when: string) => { expect(await covered(game), when).toEqual([]); expect(await tight(game, Math.min(width, height) / 100), when).toEqual([]); await look(game, when) }
  await check('the start'); if (level.kind === 'loop') { await game.day(); await game.day(); await check('the goat is on the hill') }
  await game.findWay(); await game.go(900); await check('one way'); await game.findWay(); await game.go(900); await check('two ways'); expect((await game.saved()).reports, 'it fits without a repair').toEqual([]); game.clean()
})
