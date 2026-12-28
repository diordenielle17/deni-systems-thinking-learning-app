// Words, pictures, water and marks must always tell the same truth, and nothing may give an answer away.
// Every test here began as a problem that a reviewer or the grown-up found.
import { ch3b } from '../src/levels/ch3b'
import { planOf, STEPS, type Run, type Step } from '../src/flow/run'
import { wayOf } from '../src/levels/types'
import { goesIn, goesOut, svg } from '../src/art/words'
import { CARD } from '../src/art/paint'
import voiceLines from '../voice/en/lines.json' with { type: 'json' }
import { expect, look, NOW, player, runAt, save, test, three, type Game, noBuiltInVoice } from './kit'

const line = (g: Game) => g.page.locator('.say span').last().innerText()
const enter = async (g: Game, step: Step, seed = 77, more: Partial<Run> = {}) => { await g.open(save({ duck: player({ run: { ...runAt(step, seed), ...more } }) })); await g.login() }
/** Keeps every line that was ever on the screen. */
const listen = (g: Game) => g.page.evaluate(() => { const w = window as unknown as { lines: string[] }; w.lines = []; const add = () => { const t = document.querySelector('.say>div')?.textContent; if (t && w.lines.at(-1) !== t) w.lines.push(t) }; add(); new MutationObserver(add).observe(document.body, { subtree: true, childList: true, characterData: true }) })
const heard = (g: Game) => g.page.evaluate(() => (window as unknown as { lines: string[] }).lines)
const seedFor = (ok: (p: ReturnType<typeof planOf>) => boolean) => { for (let s = 1; s < 500; s++) if (ok(planOf(ch3b, { ...runAt('why', s) }))) return s; throw new Error('no seed') }

for (const [from, to] of [['guess0', 'guess1'], ['tell', 'reason'], ['place', 'happen'], ['happen', 'change']] as const) test(`a new question never shows its answer first: ${to}`, async ({ game }) => {
  await enter(game, from)
  await game.page.evaluate((step) => { const w = window as unknown as { seen: string[] }; w.seen = []; new MutationObserver(() => { const l = document.querySelector('.level'); if (l?.getAttribute('data-step') === step) w.seen.push([...l.querySelectorAll('.card')].map((c) => (/\b(off|hint|picked)\b/.test(c.className) || c.querySelector('.mark') ? 'x' : '-')).join('')) }).observe(document.body, { subtree: true, childList: true, attributes: true }) }, to)
  await game.playStep(); await game.until('ask'); expect(await game.step()).toBe(to)
  expect([...new Set(await game.page.evaluate(() => (window as unknown as { seen: string[] }).seen))]).toEqual(['---'])
})

for (const way of ['up', 'down', 'same'] as const) test(`the replay shows the true cause: ${way}`, async ({ game }) => {
  await enter(game, 'try', seedFor((p) => p.mission.way === way)); await game.until('play'); await game.go(5000)
  const c = (await game.page.locator('svg.play').getAttribute('class')) ?? ''
  if (way === 'same' && !/oL|oR/.test(c)) await game.touch('right') // she may use the flower's faucet
  await game.tryIt(); expect(await game.step()).toBe('see'); const run = (await game.run())!
  const now = () => game.page.evaluate(() => { const c = document.querySelector('svg.play')!.getAttribute('class') ?? '', n = (r: RegExp) => (r.test(c) ? 1 : 0); return { y: +document.querySelector('[data-p=water]')!.getAttribute('transform')!.match(/ ([\d.-]+)\)/)![1]!, net: n(/rain1/) + n(/rain2/) - n(/oL/) - n(/oR/), left: n(/oL/), right: n(/oR/), phase: document.querySelector('.level')!.getAttribute('data-phase') } })
  let a = await now()
  for (let i = 0; i < 70 && a.phase !== 'done'; i++) { await game.go(150); const b = await now(); if (Math.abs(b.y - a.y) > 1.5 && b.net === a.net) expect(Math.sign(a.y - b.y), `water moves the way the faucets say (${JSON.stringify([a, b])})`).toBe(Math.sign(b.net)); a = b }
  expect(a.phase).toBe('done'); expect(Math.sign(a.net)).toBe(way === 'up' ? 1 : way === 'down' ? -1 : 0); expect(a.left + a.right).toBe(run.did!.out)
  if (way === 'same') expect([a.left, a.right], 'the same faucets she used').toEqual(run.did!.out === 2 ? [1, 1] : [0, 1])
  const ys = (await game.page.locator('[data-p=line]').getAttribute('d'))!.match(/[\d.]+(?=[LM]|$)/g)!.map(Number), rise = ys[0]! - ys.at(-1)!
  if (way === 'same') expect(Math.max(...ys) - Math.min(...ys), 'a flat line').toBeLessThan(6); else expect(way === 'up' ? rise : -rise, 'the line agrees').toBeGreaterThan(6)
})
test('the replay does not show the answer of the next question', async ({ game }) => { await enter(game, 'see'); await listen(game); await game.until('done'); expect((await heard(game)).join(' ')).not.toMatch(/\bin,|\bout\b/) })

for (const s of ['guess0', 'reason', 'happen', 'change'] as const) test(`after a miss the question comes back: ${s}`, async ({ game }) => {
  await enter(game, s); const q = await game.asked(), pics = await game.page.locator('.say .pics').count()
  const right = (await import('../src/flow/run')).question(ch3b, (await game.run())!)!.right, bad = [0, 1, 2].filter((i) => i !== right)
  await game.touch(`card-${bad[0]}`); await game.go(900)
  const card = game.page.locator(`[data-id=card-${bad[0]}]`); expect(await card.getAttribute('class'), 'no sign before the scene has played').not.toMatch(/\boff\b/); expect(await card.locator('.mark').count()).toBe(0)
  await game.until('ask'); expect(await card.locator('.mark.notyet').count()).toBe(1); expect(await card.evaluate((e) => getComputedStyle(e).opacity), 'the mark is bright').toBe('1')
  // Kislap says the question and then every card again, and the question is what stays.
  await game.go(11_000); expect(await line(game)).toBe(q); expect(await game.page.locator('.say .pics').count()).toBe(pics)
  await listen(game); await game.touch(`card-${bad[1]}`); await game.until('ask'); await game.go(1200)
  const help = await game.page.evaluate(() => document.querySelector('.say .pics')?.innerHTML ?? ''); if ((await line(game)).startsWith('How many')) expect(help.replace(/"/g, ''), 'the help never shows a false number').toBe((svg(goesIn()) + svg(goesOut())).replace(/"/g, '').replace(/\/>/g, '/>').replace(/<(path|circle|rect)([^>]*)\/>/g, '<$1$2></$1>'))
  await game.go(14_000); expect(await line(game)).toBe(q)
})
test('the goal comes back after a hint in the faucet game', async ({ game }) => { await enter(game, 'try', seedFor((p) => p.mission.way === 'same')); await game.until('play'); const goal = await game.untilLine('Make the duck stay still!'); await listen(game); await game.go(20_000); expect((await heard(game)).join()).toContain('Touch a faucet'); await game.go(4000); expect(await line(game)).toBe(goal) })
test('a full drum is explained', async ({ game }) => { await enter(game, 'try', seedFor((p) => p.mission.way === 'same')); await game.until('play'); await game.untilLine('Make the duck stay still!'); await listen(game); await game.go(14_000); expect((await heard(game)).join()).toContain('It spills') })

test('the reminder and the next play use three different places', async ({ game }) => {
  await game.open(save({ duck: player({ lastSeen: NOW - 26 * 3600_000, run: runAt('place') }) })); const mine = planOf(ch3b, runAt('place')).story
  await game.login(); await game.touch('no-photo'); await game.until('ask'); await game.touch('card-0'); await game.until('done', 'offer'); const d = (await game.saved()).players.duck!
  expect(d.reminders[0]!.story).not.toBe(mine); expect(d.stories.at(-1)).toBe(d.reminders[0]!.story)
})
for (const id of ['dry', 'wet', 'bath']) test(`a What if card gives a problem, not an answer: ${id}`, async ({ game }) => { await enter(game, 'yours', 77, three()); await game.until('play'); await game.touch('what'); await game.touch(`if-${id}`); await game.go(6000); expect((await game.run())!.ways).toEqual(three().ways) })
test('What if closes when she touches beside it', async ({ game }) => { await enter(game, 'yours', 77, three()); await game.until('play'); await game.touch('what'); await game.go(500); await game.page.touchscreen.tap(4, 180); await game.go(300); expect(await game.page.locator('.what').count()).toBe(0) })
test('every way in the idea book has its own picture', async ({ game }) => {
  const ideas = ['1-1-0', '1-0-1', '2-1-1', '0-0-0'].map((key) => ({ level: '3B', key, own: true })); await game.open(save({ duck: player({ ideas }) })); await game.login(); await game.touch('no-photo'); await game.touch('book')
  const html = await game.page.locator('.idea:not(.none)').evaluateAll((l) => l.map((e) => e.innerHTML)); expect(new Set(html).size).toBe(4)
})
test('Find 3 ways invites her, shows the cloud, and keeps its goal', async ({ game }) => { await enter(game, 'yours'); await game.until('play'); const goal = 'Find 3 ways to keep it the same.'; await listen(game); await game.go(30_000); expect((await heard(game)).join()).toContain('cloud'); await game.go(6000); expect(await line(game)).toBe(goal); await game.touch('left'); await game.go(9000); expect((await game.run())!.ways).toEqual(['1-1-0']); expect(await line(game), 'one is found: the goal is what is left').toBe('Find 2 more ways!') })
test('a new friend is always in sight and in reach', async ({ game }) => { await enter(game, 'yours', 77, three()); await game.until('play'); await game.go(3000); for (let i = 0; i < 8; i++) { await game.touch('friends'); await game.touch(`add-${['frog', 'ducks', 'parol', 'boat', 'crab'][i % 5]}`); await game.go(400); const top = await game.page.evaluate((n) => { const b = document.querySelector(`[data-id="sticker-${n}"]`)!.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, say = document.querySelector('.say>div')?.getBoundingClientRect(); const art = document.querySelector(`[data-id="sticker-${n}"] .always`)!.getBoundingClientRect(), area = document.querySelector('.say>div')!.getBoundingClientRect(), hid = Math.max(0, Math.min(art.right, area.right) - Math.max(art.left, area.left)) * Math.max(0, Math.min(art.bottom, area.bottom) - Math.max(art.top, area.top)); if (hid > art.width * art.height * 0.05) return ['words hide part of the friend', false]; return [document.elementFromPoint(x, y)?.closest('[data-id]')?.getAttribute('data-id'), !!say && x > say.left && x < say.right && y > say.top && y < say.bottom] }, i); expect(top).toEqual([`sticker-${i}`, false]) } await game.touch('rain') })
test('what she knows: each picture says more in, same, more out', async ({ game }) => { await enter(game, 'know'); await game.until('done'); expect(await game.page.locator('.word').evaluateAll((l) => l.map((e) => e.querySelectorAll('svg').length))).toEqual([4, 4, 4]); const n = (col: string) => game.page.locator('.word').evaluateAll((l, c) => l.map((e) => e.querySelectorAll(`path[fill="${c}"]`).length), col); expect([await n(CARD.in), await n(CARD.out)], 'green arrows in, orange arrows out').toEqual([[2, 1, 1], [1, 1, 2]]) })
test('old signs are gone before the next question', async ({ game }) => { await enter(game, 'happen'); await game.playStep(); await game.until('ask'); expect(await game.step()).toBe('change'); expect(await game.page.locator('[data-p=cue-in]').innerHTML()).toBe('') })

test('hear it again repeats the whole line and never skips ahead', async ({ game }) => {
  await noBuiltInVoice(game)
  // A pretend voice: a line takes 1.6 seconds, and stopping it ends it at once, as phones do.
  await game.page.addInitScript(() => { const w = window as unknown as { said: string[] }; w.said = []; let end: (() => void) | null = null, t = 0; const s = window.speechSynthesis; Object.defineProperty(s, 'getVoices', { value: () => [{ lang: 'en-PH', localService: true, default: true, name: 'x', voiceURI: 'x' }] }); s.cancel = () => { clearTimeout(t); const e = end; end = null; if (e) setTimeout(e, 0) }; s.speak = (u) => { w.said.push(u.text); end = () => (u.onend as (() => void) | null)?.(); t = window.setTimeout(() => { const e = end; end = null; e?.() }, 1600) }; Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { voice = null; constructor(public text: string) {} } }) })
  await enter(game, 'why'); const said = () => game.page.evaluate(() => (window as unknown as { said: string[] }).said); const first = (await said()).at(-1)!
  for (let i = 0; i < 4; i++) { await game.page.locator('[data-id=hear]').tap({ force: true }); await game.go(500) }
  expect((await said()).at(-1), 'still the same line').toBe(first); await game.go(1700); expect(new Set(await said()).size, 'then the next one').toBe(2 + ((await said()).includes('Pick your clothes.') ? 1 : 0)); await game.until('done')
})
test('hear it again is seen even when there is no voice', async ({ game }) => { await enter(game, 'guess0'); await game.until('ask'); await game.touch('hear'); expect(await game.page.evaluate(() => document.querySelector('.say>div')!.getAnimations().length)).toBeGreaterThan(0) })

test('never more than 10 seconds of only watching', async ({ game }) => {
  await enter(game, 'why', seedFor((p) => p.mission.rain === 2 && p.mission.way === 'same')); const slow: string[] = [], now = () => game.page.evaluate(() => Date.now())
  const clock = async (what: string, f: () => Promise<unknown>) => { const a = await now(); await f(); const s = (await now() - a) / 1000; if (s > 10) slow.push(`${what}: ${s} s`) }
  for (const s of STEPS.slice(0, -1)) {
    expect(await game.step()).toBe(s); await clock(s, () => game.until('ask', 'done', 'play', 'tell'))
    if (s === 'look') { await game.touch('left'); await clock('look, after the faucet', () => game.until('done')) }
    if (s === 'tell') await clock('tell, thanks', () => game.playStep())
    else if ((await game.phase()) === 'ask') { const right = (await import('../src/flow/run')).question(ch3b, (await game.run())!)!.right; await clock(`${s}, not yet`, async () => { await game.touch(`card-${(right + 1) % 3}`); await game.until('ask') }); await clock(`${s}, right`, async () => { await game.touch(`card-${right}`); await game.until('done') }) }
    if (s !== 'tell') await game.playStep()
  }
  expect(slow).toEqual([])
})
test('the bath is empty until water comes', async ({ game }) => { await enter(game, 'why'); await game.go(1500); expect(await game.page.locator('.tubwater').evaluate((e) => getComputedStyle(e).opacity)).toBe('0'); expect(wayOf({ in: 1, out: 0 })).toBe('up') })

// ---------- round 2 of the review ----------
const FOUND = 'You found three ways!'
const STORY = 'Tell me about your island.', buttonSays = (g: Game) => g.page.locator('[data-id=go] svg').innerHTML()
/** Unless the words ask for her story, go asks for it first and never ends the play. */
async function asksFirst(g: Game) { expect(await line(g)).not.toBe(STORY); const arrow = await buttonSays(g); await g.touch('go'); await g.go(400); expect(await g.step(), 'the play goes on').toBe('yours'); expect(await line(g)).toBe(STORY); expect(await buttonSays(g), 'the button changes with the words').not.toBe(arrow) }
test('she waits before she has three ways: the help goes on, and there is no go', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.go(4000); await listen(game); await game.go(50_000); const h = (await heard(game)).join(); expect(h).toContain('Find 3 ways to keep it the same.'); expect(h).toMatch(/Touch a faucet|cloud/); expect(await game.has('go')).toBe(false); expect((await game.run())!.ways).toEqual([])
})
test('one early touch of go does not end the play', async ({ game }) => {
  await enter(game, 'yours', 77, three()); await game.until('play'); await game.go(3000); await game.touch('go'); await game.go(1000); expect(await line(game)).toBe(STORY)
  await listen(game); await game.go(50_000); expect((await heard(game)).join()).toContain(FOUND)
  await asksFirst(game); await game.touch('left'); await game.go(400); await game.go(6000); expect(await line(game)).toBe(FOUND); await game.touch('go'); expect(await game.step(), 'she played on, so go asks for her story again').toBe('yours')
})
test('after three ways nobody tells her to go on touching faucets', async ({ game }) => {
  await enter(game, 'yours', 77, { ways: ['1-1-0', '2-1-1'] }); await game.until('play'); await game.touch('right'); await game.go(12_000); expect((await game.run())!.ways).toHaveLength(3); expect(await line(game)).toBe('You found three ways!')
  await listen(game); await game.go(60_000); expect(await heard(game)).toEqual(['You found three ways!'])
})
test('"it spills" goes away as soon as it stops spilling', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); for (let i = 0; i < 60 && (await line(game)) !== 'Too much! It spills.'; i++) await game.go(200)
  await game.touch('left'); await game.touch('right'); await game.go(400); expect(await line(game)).not.toContain('spills')
})
for (const s of ['tell', 'reason'] as const) test(`the happy flower stays in sight while she looks for the reason: ${s}`, async ({ game }) => {
  await enter(game, s, seedFor((p) => p.mission.way === 'down')); await game.go(2500); await game.page.waitForTimeout(1100)
  expect(await game.page.evaluate(() => { const f = document.querySelector('.flor .bloom')!.getBoundingClientRect(); return [...document.querySelectorAll('.result,.word,.say>div')].filter((e) => { const b = e.getBoundingClientRect(); return Math.min(f.right, b.right) - Math.max(f.left, b.left) > f.width * 0.2 && Math.min(f.bottom, b.bottom) - Math.max(f.top, b.top) > f.height * 0.2 }).map((e) => e.className || e.textContent) })).toEqual([])
})
test('hear it again between two lines: the next line waits', async ({ game }) => {
  await enter(game, 'look'); for (let i = 0; i < 20 && !(await game.page.locator('.say span').count()); i++) await game.go(100)
  const [one, two] = [ch3b.look.rain, ch3b.look.duck], ms = (voiceLines as Record<string, { ms: number }>)[one]!.ms
  await game.go(ms - 300); expect(await line(game)).toBe(one); await game.touch('hear'); await game.go(800); expect(await line(game), 'the repeat is not cut').toBe(one); await game.go(ms - 800); expect(await line(game)).toBe(two)
})
for (const story of ch3b.stories) test(`cards with three things are whole: ${story}`, async ({ game }) => {
  const used = ch3b.stories.filter((x) => x !== story), seed = (() => { for (let i = 1; i < 500; i++) { const p = planOf(ch3b, { ...runAt('why', i), used }); if (p.change.choices.filter((c) => Math.max(c.in, c.out) === 3).length > 1 && p.happen.flows.in === 3) return i } throw new Error('no seed') })()
  await enter(game, 'change', seed, { used }); await game.until('ask'); await look(game, story)
})
const FOUR = ['1-1-0', '1-0-1', '2-1-1', '0-0-0'].map((key) => ({ level: '3B', key, own: true }))
const sizes = [[360, 780], [800, 1280]] as const
for (const [width, height] of sizes) test.describe(`upright ${width}`, () => {
  test.use({ viewport: { width, height } })
  test(`every new way shows its whole picture, ${width}`, async ({ game }) => {
    await enter(game, 'yours'); await game.until('play'); await game.go(2500); await game.touch('rain'); await game.touch('left'); await game.touch('right'); for (let i = 0; i < 30 && (await line(game)) !== 'That is a new way!'; i++) await game.go(200)
    expect(await line(game)).toBe('That is a new way!'); await look(game, 'new way')
  })
  test(`hello does not cover her, ${width}`, async ({ game }) => {
    await game.open(save({ duck: player({ lastSeen: NOW - 26 * 3600_000, run: runAt('place'), ideas: ['1-1-0', '1-0-1', '2-1-1', '0-0-0'].map((key) => ({ level: '3B', key, own: true })) }) })); await game.login(); await game.touch('no-photo'); await game.go(300); expect(await game.phase()).toBe('hello'); await look(game, 'hello')
  })
})
test('four ideas all fit in the idea book', async ({ game }) => {
  await game.open(save({ duck: player({ ideas: FOUR }) })); await game.login(); await game.touch('no-photo'); await game.touch('book'); await game.page.waitForTimeout(400)
  expect(await game.page.evaluate(() => { const hear = document.querySelector('[data-id=hear]')!.getBoundingClientRect(); return [...document.querySelectorAll('.idea')].map((e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight && !(b.left < hear.right && b.bottom > hear.top && b.top < hear.bottom && b.right > hear.left) }) })).toEqual([true, true, true, true])
})

// ---------- round 3 of the review ----------
test('go ends the play only while the words ask for her story: after waiting', async ({ game }) => {
  await enter(game, 'yours', 77, three()); await game.until('play'); await game.go(3000); await asksFirst(game); await game.go(25_000); await asksFirst(game); await game.go(500); await game.touch('go'); await game.go(300); expect(await game.step()).toBe('end')
})
test('go ends the play only while the words ask for her story: after a way counts by itself', async ({ game }) => {
  await enter(game, 'yours', 77, three(ch3b, '1-1-0')); await game.until('play'); await game.go(3000); await game.touch('left'); await game.go(1200); await asksFirst(game); await game.go(4000); expect((await game.run())!.ways).toHaveLength(4); await asksFirst(game)
})
test('go ends the play only while the words ask for her story: after a What if card', async ({ game }) => {
  await enter(game, 'yours', 77, three()); await game.until('play'); await game.go(3000); await asksFirst(game); await listen(game); await game.touch('what'); await game.touch('if-wet'); await game.go(14_000); expect((await heard(game)).join()).toContain('Too much! It spills.'); await asksFirst(game)
})
test('after go, a touch on a faucet brings the game back at once', async ({ game }) => { await enter(game, 'yours', 77, three()); await game.until('play'); await game.go(3000); await asksFirst(game); await game.touch('left'); await game.go(300); expect(await line(game)).toBe(FOUND) })
test('after three ways a What if card does not ask for three ways again', async ({ game }) => {
  await enter(game, 'yours', 77, { ways: ['1-1-0', '1-0-1', '2-1-1'] }); await game.until('play'); await game.go(1000); await listen(game); await asksFirst(game); await game.touch('what'); await game.touch('if-bath'); await game.go(30_000); const h = await heard(game); expect(h.join()).not.toMatch(/Find (3|2|1)/); expect(h.at(-1)).toBe('You found three ways!')
})
test('new friends do not hide the running water', async ({ game }) => {
  await enter(game, 'yours', 77, three()); await game.until('play'); await game.go(2500); for (const k of ['frog', 'crab', 'ducks', 'boat']) { await game.touch('friends'); await game.touch(`add-${k}`) }
  expect(await game.page.evaluate(() => { const boxes = ['.streamL', '.streamR'].map((q) => document.querySelector(q)!.getBoundingClientRect()); return [...document.querySelectorAll('[data-id^=sticker-] .always')].filter((e) => { const f = e.getBoundingClientRect(); return boxes.some((b) => Math.min(f.right, b.right) - Math.max(f.left, b.left) > b.width * 0.4 && Math.min(f.bottom, b.bottom) - Math.max(f.top, b.top) > b.height * 0.25) }).length })).toBe(0)
})
test('the mark never covers what a card shows', async ({ game }) => {
  const seed = seedFor((p) => Math.max(p.change.choices[p.change.right]!.in, p.change.choices[p.change.right]!.out) === 3)
  await enter(game, 'change', seed); await game.until('ask'); const right = (await import('../src/flow/run')).question(ch3b, (await game.run())!)!.right; await game.touch(`card-${right}`); await game.until('done'); await game.page.waitForTimeout(600)
  expect(await game.page.evaluate((i) => { const c = document.querySelector(`[data-id=card-${i}]`)!, m = c.querySelector('.mark')!.getBoundingClientRect(); return [...c.querySelectorAll('span:not(.mark) svg > *')].flatMap((e) => (e.children.length ? [...e.children] : [e])).filter((e) => { const b = e.getBoundingClientRect(); return b.width < 80 && Math.min(b.right, m.right) - Math.max(b.left, m.left) > 4 && Math.min(b.bottom, m.bottom) - Math.max(b.top, m.top) > 4 }).length }, right)).toBe(0)
})
test('the reminder shows the answer in its words box, not a question', async ({ game }) => {
  await game.open(save({ duck: player({ lastSeen: NOW - 26 * 3600_000, run: runAt('place'), ideas: FOUR }) })); await game.login(); await game.touch('no-photo'); await game.until('ask'); const before = await game.page.locator('.say .pics').innerHTML(); await game.touch('card-0'); for (let i = 0; i < 80 && !(await game.page.locator('.mark').count()); i++) await game.go(100)
  expect(await game.page.locator('.say .pics').innerHTML()).not.toBe(before)
})
test('after she explains out loud, Kislap thanks her and does not mark her', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('tell') }) })); await game.login(); await game.until('tell'); await game.touch('go')
  expect(await game.page.locator('.say').innerText()).toContain('Thank you for telling me!'); expect(await game.has('go'), 'one touch is enough').toBe(false); expect(await game.page.locator('.mark').count(), 'the app cannot hear her, so there is no check mark').toBe(0)
  await game.go(4000); expect(await game.step()).toBe('reason'); game.clean()
})
