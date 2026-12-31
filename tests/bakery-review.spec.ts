// What a fresh look at the bakery found (28 Dec 2026): pictures that said something else than the words. Each test failed first.
import { ch1 } from '../src/levels/ch1'
import { crews } from '../src/levels/crews'
import { solves, stopped } from '../src/flow/team'
import * as bakery from '../src/art/bakery'
import * as crew from '../src/art/crew'
import { en } from '../src/words/en'
import { covered, expect, look, player, save, test, type Game } from './kit'
import { dark, enter, gone, right, seedFor } from './bakery-kit'

/** Which of these small pictures stand beside the words now, in order. */
const shown = (game: Game, pics: Record<string, string>) => game.page.evaluate((all) => {
  const plain = (h: string) => { const e = document.createElement('div'); e.innerHTML = h; return e.firstElementChild!.outerHTML }
  const names = Object.fromEntries(Object.entries(all).map(([n, h]) => [plain(h), n])); return [...document.querySelectorAll('.say .pics>svg')].map((e) => names[e.outerHTML] ?? 'something else')
}, pics)
const parts: Record<string, string> = { ...Object.fromEntries([...ch1.parts, ...ch1.made].map((id) => [id, bakery.partPic(id)])), ...Object.fromEntries(ch1.made.map((id) => [`no ${id}`, bakery.stoppedPic(id)])), then: bakery.thenPic, stops: bakery.stopsPic, 'stops there': crew.crewStops, gap: crew.crewGap }

test.describe('"What is missing?"', () => {
  const shapes = (h: string) => new Set([...h.matchAll(/ d="([^"]{8,})"/g)].map((x) => x[1]!))
  for (const c of Object.values(crews)) test(`the picture really lacks it: ${c.id}`, async ({ game }) => {
    const id = c.chain[1].id, lack = crew.stillArt(c.id, id, 'firefly', undefined, true), thing = shapes(crew.HELP[c.help]!('firefly')); expect([...shapes(lack)].filter((d) => thing.has(d))).toEqual([])
    if (c.id === 'ride') expect([crew.crewArt('ride', 'jeepney'), lack].map((h) => h.split('M-17 0A17').length - 1), 'one wheel is gone').toEqual([2, 1])
    await enter(game, 'change', 77, { used: ch1.stories.filter((x) => x !== c.id) }); await game.until('ask'); await game.go(700)
    const see = () => game.page.evaluate(() => ['.who', '.still', '.lack'].map((x) => Number(getComputedStyle(document.querySelector(`[data-p=l1] ${x}`)!).opacity)))
    const she = () => game.page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-g=kid]')!).opacity))
    await expect.poll(see).toEqual([0, 0, 1]); await expect.poll(she, 'the gymnast is not beside the question').toBe(c.help === 'gymnast' ? 0 : 1)
    await game.touch(`card-${await right(game)}`); await game.until('done'); await expect.poll(see, 'and now it works').toEqual([1, 0, 0]); await expect.poll(she).toBe(1); game.clean()
  })
})
for (const c of Object.values(crews)) test(`what has stopped looks stopped, on the lanterns and on her card: ${c.id}`, async ({ game }) => {
  for (const m of c.chain.slice(1)) expect(crew.stillArt(c.id, m.id)).not.toBe(crew.crewArt(c.id, m.id))
  await enter(game, 'happen', 77, { used: ch1.stories.filter((x) => x !== c.id) }); await game.until('ask'); const r = await right(game), pic = () => game.page.locator(`[data-id=card-${r}] svg`).first().innerHTML(), before = await pic()
  await game.touch(`card-${r}`); await game.go(500); expect(await pic(), 'her card is not changed before she has seen it').toBe(before); await game.until('done'); expect(await pic(), 'and then it shows what is true now').not.toBe(before)
  await expect.poll(() => game.page.evaluate(() => ['l1', 'l2'].map((l) => ['.who', '.still'].map((x) => Number(getComputedStyle(document.querySelector(`[data-p=${l}] ${x}`)!).opacity))))).toEqual([[0, 1], [0, 1]]); expect(await game.page.locator('.say .pics>svg:not(.chain)').count(), 'all three steps are there').toBe(3); game.clean()
})
test('a right guess in the bakery is shown empty and dark, with the check on it', async ({ game }) => {
  await enter(game, 'guess0'); await game.until('ask'); const r = await right(game); await game.touch(`card-${r}`); await game.until('done')
  const html = await game.page.locator(`[data-id=card-${r}] svg`).first().evaluate((e) => e.outerHTML), all = await game.page.evaluate((x) => x.map((h) => { const e = document.createElement('div'); e.innerHTML = h; return e.firstElementChild!.outerHTML }), ch1.made.map(bakery.stoppedPic)); expect(all).toContain(html); game.clean()
})
for (const m of ch1.missions) test(`TRY: the pictures alone say the whole goal: ${m.id}`, async ({ game }) => {
  const keep = ch1.made.filter((x) => !m.stop.includes(x)).at(-1)
  await enter(game, 'try', seedFor((p) => p.mission.id === m.id)); await game.until('play'); await game.untilLine(m.task); expect(await shown(game, parts)).toEqual(keep ? [`no ${m.stop[0]}`, keep] : m.stop.map((x) => `no ${x}`))
  // After another part Kislap points at the thing that is not as it should be.
  for (const id of ch1.parts.filter((p) => !solves(ch1, m).includes(p))) {
    await game.touch(id); await game.untilLine(ch1.so[id]!); await game.untilLine(m.task); await game.go(200); const off = stopped(ch1, id), wrong = keep && off.includes(keep) ? keep : m.stop.find((x) => !off.includes(x))!
    expect(await game.page.evaluate((w) => { const at = (x: string) => document.querySelector(`[data-g=${x}]`)!.getAttribute('transform') ?? (document.querySelector(`[data-g=${x}]`) as SVGGElement).style.transform; return document.querySelector('.point')!.classList.contains('on') && at('point') === at(w) }, wrong), `${id}: look at the ${wrong}`).toBe(true)
  }
  expect(await gone(game)).not.toBe(''); expect(await dark(game)).not.toBe(''); game.clean()
})
for (const [step, line, want] of [['guess0', en.team.stops, 'stops'], ['happen', en.team.stops, 'stops there'], ['change', en.team.missing, 'gap']] as const) test(`"What will stop too?" and "What is missing?" do not have the same picture: ${step}`, async ({ game }) => {
  await enter(game, step); await game.until('ask'); await game.untilLine(line); expect(await shown(game, parts)).toEqual(['something else', want]); game.clean()
})
for (const [width, height] of [[780, 360], [915, 412], [640, 320], [1024, 768], [360, 780], [390, 600], [800, 1280]] as const) {
  test(`the island: nothing lies on a place that is awake, and the level box says whose levels they are: ${width} x ${height}`, async ({ game }) => {
    await game.page.setViewportSize({ width, height }); await game.open(save({ duck: player({ done: ['3B', '4'] }) })); await game.login(); await game.touch('no-photo'); await game.go(900)
    expect(await game.page.evaluate(() => { const out: string[] = [], box = (e: Element) => e.getBoundingClientRect(); for (const p of document.querySelectorAll('.awake,.fun')) for (const h of document.querySelectorAll('.way,[data-id=leave],[data-id=menu],.hear,.say>div,[data-id=book],[data-id=grown]')) { let a = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }; for (const s of p.querySelectorAll('path,circle,ellipse')) { if ((s.getAttribute('fill') ?? '').startsWith('url(#h-')) continue; const q = box(s); if (!q.width || q.width > innerWidth / 2.5) continue; a = { l: Math.min(a.l, q.left), t: Math.min(a.t, q.top), r: Math.max(a.r, q.right), b: Math.max(a.b, q.bottom) } } const b = box(h); if (a.l < b.right - 1 && a.r > b.left + 1 && a.t < b.bottom - 1 && a.b > b.top + 1) out.push(`${p.getAttribute('data-p')} and ${h.className || h.getAttribute('data-id')}`) } return out })).toEqual([])
    expect(await game.page.locator('.way .bar b svg').count()).toBe(1); await look(game, 'map'); game.clean()
  })
  test(`she stands whole on the screen with her wings, beside what she knows: ${width} x ${height}`, async ({ game }) => {
    await game.page.setViewportSize({ width, height }); await enter(game, 'know', 77, {}, { costume: 'firefly' }); await game.until('done'); await game.go(900); expect(await covered(game)).toEqual([])
    const b = await game.page.evaluate(() => { const r = document.querySelector('[data-p=kid]')!.getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom] }); expect(Math.min(...b), `room at the four sides: ${b.map(Math.round)}`).toBeGreaterThan(0); await look(game, 'know'); game.clean()
  })
}
test('a sentence breaks only between its steps', async ({ game }) => {
  await game.page.setViewportSize({ width: 360, height: 780 }); await enter(game, 'happen', 77, { used: ch1.stories.filter((x) => x !== 'ride') }); await game.until('ask'); await game.touch(`card-${await right(game)}`); await game.until('done')
  expect(await game.line()).toBe(crews.ride!.so); expect(await game.page.locator('.say .step').evaluateAll((e) => e.map((x) => x.getClientRects().length + Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight))))).toEqual([2, 2, 2]); game.clean()
})
