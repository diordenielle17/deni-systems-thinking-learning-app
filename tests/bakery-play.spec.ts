// The bakery, the third place: things need each other. One is gone, and what needs it stops too, one after another.
import { levels } from '../src/levels'
import { ch1 } from '../src/levels/ch1'
import { crews } from '../src/levels/crews'
import { askGone, solves, stopped } from '../src/flow/team'
import { teamPlanOf } from '../src/flow/run'
import { partPic } from '../src/art/bakery'
import { besideHer, en } from '../src/words/en'
import { covered, expect, look, NOW, player, runAt, save, test, three } from './kit'
import { heard, listen, mid, PLAY } from './hill-kit'
import { dark, enter, gone, plan, right, seedFor, trails } from './bakery-kit'

const all = (id: string) => stopped(ch1, id).sort().join()

test('the whole bakery, from the map to the green check', async ({ game }) => {
  await game.open(save({ duck: player({ done: ['3B', '4'] }) })); await game.login(); await game.touch('no-photo'); expect(await game.page.locator('.say').innerText()).toBe(en.mapTo['1']); expect(await game.page.locator('.awake').count()).toBe(levels.length)
  await game.touch('place-0'); for (const s of PLAY) { expect(await game.step()).toBe(s); expect(await game.page.locator('.level').getAttribute('data-level')).toBe('1'); await game.playStep() }
  expect(await game.step()).toBe('end'); await game.go(1500); await look(game, 'end'); expect(await game.page.locator('.say').innerText()).toBe(en.homeTo['1'])
  const p = (await game.saved()).players.duck!; expect(p.done).toEqual(['3B', '4', '1']); expect(p.results).toHaveLength(1); expect(p.results[0]).toMatchObject({ level: '1', grade: 'alone', first: { happen: true, change: true } }); expect(p.run).toBeUndefined()
  await game.touch('go'); expect(await game.page.locator('.say').innerText()).toBe(en.mapAll); expect(await game.page.locator('.way .stop.done').count()).toBe(5); game.clean()
})
test('with two misses at every question it still ends well', async ({ game }) => {
  await enter(game, 'why'); for (const s of PLAY) { expect(await game.step()).toBe(s); await game.playStep(2) }
  expect(await game.step()).toBe('end'); expect((await game.saved()).players.duck!.results[0]!.grade).toBe('notyet'); expect((await game.saved()).reports).toEqual([]); game.clean()
})
test('it all works without a sound', async ({ game }) => { await game.open(save({ duck: player({ done: ['3B', '4'], run: runAt('why', 5, ch1) }) }, { sound: false })); await game.login(); for (const s of PLAY) { expect(await game.step()).toBe(s); await game.playStep() } expect(await game.step()).toBe('end'); game.clean() })

test('WHY: the bakery is built up in front of her, one thing after the other', async ({ game }) => {
  await enter(game, 'why'); await listen(game); expect(await trails(game, false)).toEqual([]); await game.untilLine(ch1.why[1]!.line); await game.go(1400); expect(await trails(game, false)).toEqual(['hen-eggs'])
  await game.untilLine(ch1.why[2]!.line); await game.go(1400); expect(await trails(game, false)).toEqual(['baker-dough', 'eggs-dough', 'hen-eggs', 'water-dough']); await game.untilLine(ch1.why[3]!.line); await game.go(1400); expect(await trails(game, false)).toEqual(['baker-dough', 'dough-cookies', 'eggs-dough', 'hen-eggs', 'oven-cookies', 'water-dough'])
  await game.until('done'); await game.go(3000); expect((await heard(game)).slice(-5)).toEqual(ch1.why.map((w) => w.line)); expect(await game.page.locator('[data-g=wood]').evaluate((e) => getComputedStyle(e).opacity), 'the secret stays a secret').toBe('0'); game.clean()
})
test('LOOK: she takes the lamp away, nothing stops, and she brings it back', async ({ game }) => {
  await enter(game, 'look'); await game.until('play'); await game.go(40_000); expect(await gone(game), 'nothing happens without her').toBe(''); expect(await game.page.locator('.point.on').count()).toBe(1); await game.touch('hen'); expect(await gone(game), 'only the lamp').toBe('')
  await listen(game); await game.touch('lamp'); expect(await gone(game)).toBe('lamp'); await game.until('watch'); await game.until('play'); expect(await dark(game)).toBe(''); expect(await trails(game, true)).toEqual([]); await game.go(30_000); expect(await gone(game)).toBe('lamp')
  await game.touch('lamp'); expect(await gone(game)).toBe(''); await game.until('done'); await game.go(3000); const h = await heard(game); expect(h).toContain(ch1.look.still); expect(h).toContain(ch1.look.back); expect(h.at(-1)).toBe(ch1.look.job); game.clean()
})
for (const away of ch1.parts.filter((p) => stopped(ch1, p).length > 1)) test(`GUESS: words, picture and answer agree when this one is away: ${away}`, async ({ game }) => {
  await enter(game, 'guess0', seedFor((p) => p.guesses[0].away === away)); await listen(game); await game.until('ask'); await game.untilLine(en.team.stops); expect((await heard(game)).slice(-2)).toEqual([ch1.away[away], en.team.stops])
  expect(await gone(game)).toBe(away); expect(await dark(game), 'nothing gives the answer away').toBe(''); expect(await trails(game, true)).toEqual([])
  const r = await right(game), bad = (r + 1) % 3; await game.touch(`card-${bad}`); await game.go(700); expect(await game.page.locator(`[data-id=card-${bad}] .mark`).count(), 'no mark before she has seen it').toBe(0)
  for (let i = 0; i < 30 && (await dark(game)) !== all(away); i++) await game.go(200); expect(await dark(game), 'she sees what really stops').toBe(all(away)); await game.until('ask'); expect(await dark(game), 'back to the question').toBe(''); await game.untilLine(en.team.stops)
  await listen(game); await game.touch(`card-${r}`); await game.until('done'); expect(await heard(game)).toContain(ch1.so[away]); expect(await dark(game)).toBe(all(away)); expect(await gone(game)).toBe(away); game.clean()
})
test('GUESS: things stop one after another, along the arrows', async ({ game }) => {
  await enter(game, 'guess0', seedFor((p) => p.guesses[0].away === 'hen')); await game.until('ask'); const seen: string[] = []; await game.touch(`card-${await right(game)}`); for (let i = 0; i < 60; i++) { const d = (await dark(game))!; if (seen.at(-1) !== d) seen.push(d); await game.go(100) }
  expect(seen.filter(Boolean)).toEqual(['eggs', 'dough,eggs', 'cookies,dough,eggs']); expect(await trails(game, true)).toEqual(['dough-cookies', 'eggs-dough', 'hen-eggs']); expect(await trails(game, false), 'the others still give').toEqual(['baker-dough', 'oven-cookies', 'water-dough']); game.clean()
})
for (const m of ch1.missions) for (const part of solves(ch1, m)) test(`TRY: ${m.id}, with the ${part}`, async ({ game }) => {
  await enter(game, 'try', seedFor((p) => p.mission.id === m.id)); await listen(game); await game.until('play'); await game.go(8000); expect((await heard(game)).join()).toContain(m.task)
  await game.tryBakery(ch1, part); expect(await game.step()).toBe('see'); expect((await game.run())!.took).toBe(part); const h = await heard(game); for (const [a, b] of [[m.need, m.task], [m.task, m.got], [m.got, ch1.look.back], [ch1.look.back, en.team.works]]) expect(h.indexOf(a!), `${a} before ${b}`).toBeLessThan(h.lastIndexOf(b!))
  await game.go(400); await game.until('done'); expect(await gone(game), 'the replay shows her own part').toBe(part); expect(await dark(game)).toBe(all(part)); await game.touch('again'); await game.until('done'); expect(await dark(game)).toBe(all(part)); game.clean()
})
test('TRY: another part shows what that one stops, and the goal comes back', async ({ game }) => {
  await enter(game, 'try', seedFor((p) => p.mission.id === 'bake')); await game.until('play'); await game.go(1200); await listen(game); await game.touch('hen'); await game.go(5200); expect(await dark(game)).toBe(all('hen')); expect(await heard(game)).toContain(ch1.so.hen); await game.untilLine(ch1.missions[0]!.task)
  await game.touch('water'); expect(await gone(game), 'one at a time: the hen is back').toBe('water'); await game.go(5000); expect(await dark(game)).toBe(all('water')); await game.touch('water'); expect(await gone(game), 'she may bring it back herself').toBe(''); await game.go(3500); expect(await dark(game)).toBe('')
  expect(await game.step()).toBe('try'); await listen(game); await game.go(40_000); expect((await heard(game)).join(), 'help comes by itself').toContain(en.team.take); expect(await gone(game), 'but never does it for her').toBe(''); await game.touch('eggs'); await game.touch('lamp'); expect(await gone(game), 'only what is asked about can go away').toBe(''); await game.tryBakery(ch1, 'oven'); game.clean()
})
for (const m of ch1.missions) test(`TRY: "how to take one away" never shows the answer: ${m.id}`, async ({ game }) => {
  await enter(game, 'try', seedFor((p) => p.mission.id === m.id)); await game.until('play')
  const shown = (part: string) => game.page.evaluate((html) => { const e = document.createElement('div'); e.innerHTML = html; return document.querySelector('.say .pics')!.innerHTML === e.innerHTML }, partPic(part))
  // Once in the first words, and once as the first help.
  for (let i = 0; i < 2; i++) { await game.untilLine(en.team.take); const seen = []; for (const p of ch1.parts) if (await shown(p)) seen.push(p); expect(seen).toHaveLength(1); expect(solves(ch1, m)).not.toContain(seen[0]); await game.untilLine(m.task) }
  game.clean()
})
for (const m of ch1.missions) test(`TELL and REASON: ${m.id}`, async ({ game }) => {
  await enter(game, 'tell', seedFor((p) => p.mission.id === m.id)); await game.until('tell'); expect(await game.line()).toBe(m.tell); await expect(game.page.locator('.beside')).toContainText(besideHer.team.tell); await game.playStep()
  const run = (await game.run())!, q = askGone(ch1, m, run.took!, run.seed); await game.asked(); await expect.poll(() => game.page.locator('.trail.there').evaluateAll((l) => l.filter((e) => +getComputedStyle(e).opacity > 0.05).length), 'no arrow gives it away').toBe(0); expect(await game.page.locator('.part.cover').count()).toBe(4)
  const bad = (q.right + 1) % 3; await game.touch(`card-${bad}`); for (let i = 0; i < 40 && !((await gone(game)) === q.choices[bad] && (await dark(game)) === all(q.choices[bad]!)); i++) await game.go(200)
  expect(await gone(game), 'her picture comes to life').toBe(q.choices[bad]); expect(await dark(game), 'and stops other things').toBe(all(q.choices[bad]!)); expect(all(q.choices[bad]!)).not.toBe(all(run.took!)); await game.until('ask'); expect(await dark(game)).toBe(all(run.took!)); expect(await game.page.locator('.part.cover').count()).toBe(4)
  await game.touch(`card-${q.right}`); await game.until('done'); expect(await dark(game)).toBe(all(run.took!)); expect(await game.page.locator('.part.cover').count()).toBe(0); game.clean()
})
for (const took of ch1.parts) test(`LESSON: what happened, the idea, and the phrase: ${took}`, async ({ game }) => {
  const m = ch1.missions.find((x) => solves(ch1, x).includes(took))!; await enter(game, 'lesson', seedFor((p) => p.mission.id === m.id), { took }); await listen(game); await game.until('done'); await game.go(5000)
  expect((await heard(game)).slice(-4)).toEqual([ch1.was[took], en.team.works, en.team.all, ch1.phrase]); expect(await gone(game)).toBe('hen'); expect(await dark(game)).toBe(all('hen')); await expect(game.page.locator('.beside')).toContainText(besideHer.team.lesson); game.clean()
})
for (const id of ch1.stories) test(`NEW PLACE: who carries whom, what stops, and what is missing: ${id}`, async ({ game }) => {
  const c = crews[id]!; await enter(game, 'place', 77, { used: ch1.stories.filter((x) => x !== id) }); const p = await plan(game); expect(p.story).toBe(id); await listen(game); await game.until('play'); await game.touch('l2'); expect(await game.page.locator('.lant.open').count(), 'one after the other').toBe(0)
  await game.playStep(); expect((await heard(game)).filter((l) => [...c.chain, ...c.free].some((m) => m.line === l)), 'the three, then the two others').toEqual([...c.chain, ...c.free].map((m) => m.line))
  expect(await game.step()).toBe('happen'); await game.until('ask'); await game.untilLine(en.team.stops); expect(await gone(game)).toBe('l0'); expect(await dark(game)).toBe(''); expect(await trails(game, false)).toEqual(['l0-l1', 'l1-l2']); const r = await right(game); await game.touch(`card-${r}`); await game.until('done'); expect(await game.line()).toBe(c.so); expect(await dark(game)).toBe('l1,l2')
  await game.touch('go'); await game.until('ask'); await game.untilLine(en.team.missing); expect(await gone(game)).toBe(''); expect(await dark(game), 'the first is back, the others still wait').toBe('l1,l2'); const q = await right(game), bad = (q + 1) % 3
  expect(await game.page.locator(`[data-id=card-${q}]`).getAttribute('aria-label')).toBe(en.team.things[c.help]); await game.touch(`card-${bad}`); await game.go(700); expect(await game.page.locator('.stopper [data-now]').getAttribute('data-now'), 'she sees it on the arrow').toBe(p.change.choices[bad]); expect(await dark(game)).toBe('l1,l2'); await game.until('ask'); expect(await game.page.locator('.stopper [data-now]').getAttribute('data-now')).toBe('gap')
  await game.touch(`card-${q}`); await game.until('done'); expect(await dark(game)).toBe(''); expect(await trails(game, false)).toEqual(['l0-l1', 'l1-l2']); expect(await game.page.locator('.stopper.on').count()).toBe(0); game.clean()
})
test('KNOW: three pictures, one after the other', async ({ game }) => { await enter(game, 'know'); await listen(game); await game.until('done'); expect((await heard(game)).slice(-4)).toEqual([en.team.like, ...en.team.know]); expect(await game.page.locator('.word').count()).toBe(3); expect(await game.page.locator('.lant').evaluateAll((l) => l.filter((e) => +getComputedStyle(e).opacity > 0.05).length)).toBe(0); game.clean() })

test('YOURS: three ways to stop the cookies, the secret one too, and the same way does not count twice', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.go(1500); expect(await trails(game, false), 'the wood has no arrow yet').not.toContain('wood-oven')
  await game.touch('hen'); await game.go(5000); expect((await game.run())!.ways).toEqual(['hen']); await game.touch('hen'); await game.go(3500); expect(await dark(game)).toBe(''); await game.touch('hen'); await game.go(5000); expect((await game.run())!.ways).toEqual(['hen'])
  await game.touch('lamp'); await game.go(3500); expect(await dark(game), 'no lamp, and everything goes on').toBe(''); expect((await game.run())!.ways).toEqual(['hen'])
  await listen(game); await game.touch('wood'); await game.go(5500); expect(await dark(game)).toBe('cookies,oven'); expect(await trails(game, true)).toContain('wood-oven'); expect((await game.run())!.ways).toEqual(['hen', 'wood']); await game.untilLine(en.team.secret); expect(await heard(game)).toContain(ch1.so.wood)
  await game.touch('water'); await game.go(5000); expect((await game.run())!.ways).toEqual(['hen', 'wood', 'water']); expect(await game.page.locator('.slot.lit').count()).toBe(3); expect(await game.page.locator('.slot.secret.lit').count()).toBe(1); expect((await game.saved()).players.duck!.ideas.map((i) => i.level + i.key)).toEqual(['1hen', '1wood', '1water']); await game.go(12_000); expect(await game.line()).toBe(en.allWays[0])
  await game.touch('baker'); await game.go(12_000); expect(await game.line()).toBe(en.allWays[1]); await game.touch('oven'); await game.go(12_000); expect(await game.line()).toBe(en.allWays[2]); expect((await game.run())!.ways).toHaveLength(5); game.clean()
})
for (const w of ch1.whatIfs) test(`WHAT IF gives a problem, not an answer, and the idea is the card's: ${w.id}`, async ({ game }) => {
  const known = three(ch1, w.lock, 'baker'); await enter(game, 'yours', 77, known); await game.until('play'); await game.touch('lamp'); await game.go(300); await game.touch('what'); await listen(game); await game.touch(`if-${w.id}`); await game.go(8000); expect((await game.run())!.ways).toEqual(known.ways); expect(await gone(game), 'she does it herself').toBe(''); expect(await heard(game)).toContain(w.line); expect(await game.page.locator('.point.on').count()).toBe(1)
  await game.go(20_000); await game.touch(w.lock); await game.go(6000); const ideas = async () => (await game.saved()).players.duck!.ideas; expect(await ideas()).toMatchObject([{ level: '1', key: w.lock, own: false }]); await game.touch('baker'); await game.go(5000); expect((await ideas()).at(-1)).toMatchObject({ key: 'baker', own: true }); game.clean()
})
test('YOURS: she waits, and Kislap shows what she can touch', async ({ game }) => { await enter(game, 'yours'); await game.until('play'); await listen(game); await game.go(60_000); const h = (await heard(game)).join(); expect(h).toContain(en.team.take); expect(h).toContain(en.team.yours); expect((await game.run())!.ways).toEqual([]); expect(await gone(game)).toBe('') })

for (const s of PLAY) test(`the list opens, time stands still, and "No" puts her back: ${s}`, async ({ game }) => {
  await enter(game, s); await game.go(900); const run = await game.run(), line = await game.page.locator('.say').innerText()
  await game.touch('levels'); await game.go(25_000); expect(await game.step()).toBe(s); expect(await game.page.locator('.say').innerText()).toBe(line); await game.touch('level-1'); await game.go(2000); await game.touch('no'); expect(await game.run()).toEqual(run)
  await game.playStep(); expect(await game.step()).not.toBe(s); expect((await game.saved()).reports).toEqual([]); game.clean()
})
test('she goes back to a level of the bakery, and gets new questions', async ({ game }) => { await enter(game, 'happen'); const a = (await game.run())!; await game.touch('levels'); await game.touch('level-2'); await game.touch('yes'); expect(await game.step()).toBe('guess0'); const b = (await game.run())!; expect(b.level).toBe('1'); expect(b.seed).not.toBe(a.seed); expect(teamPlanOf(ch1, b).guesses[0].away).not.toBe(teamPlanOf(ch1, a).guesses[0].away); game.clean() })
test('three places: each one keeps its own play', async ({ game }) => {
  await enter(game, 'change'); await game.until('ask'); const mine = await game.run(); await game.leave(); expect(await game.page.locator('.say').innerText(), 'her unfinished play glows').toBe(en.mapTo['1'])
  await game.touch('place-3'); expect(await game.page.locator('.level').getAttribute('data-level')).toBe('4'); await game.playStep(); await game.leave(); await game.touch('place-2'); expect(await game.page.locator('.level').getAttribute('data-level')).toBe('3B'); await game.leave()
  await game.touch('place-0'); expect(await game.step()).toBe('change'); expect(await game.run()).toEqual(mine); await game.leave(); await game.touch('place-3'); expect(await game.step()).toBe('look'); game.clean()
})

const away = (ms: number, more = {}) => save({ duck: player({ done: ['3B', '4', '1'], stories: ['ride'], lastSeen: NOW - ms, results: [{ level: '1', at: NOW - ms, grade: 'alone' as const, first: {}, story: 'ride', seed: 4 }], ...more }) })
for (const good of [true, false]) test(`she comes back: one thing is gone, answered ${good ? 'right' : 'not yet right'}`, async ({ game }) => {
  await game.open(away(26 * 3600_000)); await game.login(); await game.touch('no-photo'); expect(await game.step()).toBe('reminder'); await listen(game); await game.until('ask'); await game.untilLine(en.team.stops); await look(game, 'reminder')
  const said = (await heard(game)).at(-2)!, c = Object.values(crews).find((x) => x.away === said)!, labels = await game.page.locator('.card').evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')!)), ok = labels.findIndex((l) => c.chain.some((m) => m.name === l))
  expect(c.id).not.toBe('ride'); expect(await dark(game)).toBe(''); expect(await gone(game)).toBe('l0'); await game.touch(`card-${good ? ok : (ok + 1) % 3}`); await game.until('done', 'offer'); expect(await dark(game)).toBe('l1,l2'); await game.go(1500); await look(game, 'marked')
  expect((await game.saved()).players.duck!.reminders).toMatchObject([{ level: '1', right: good, story: c.id }]); if (good) { await game.touch('go'); expect(await game.step()).toBe('map') } else { await game.touch('replay'); expect(await game.step()).toBe('why'); expect((await game.run())!.level).toBe('1') } game.clean()
})
test('the grown-up reads about the bakery', async ({ game }) => {
  await game.open(away(60_000, { ideas: [{ level: '1', key: 'wood', own: true }, { level: '1', key: 'hen', own: false }], results: [{ level: '1', at: NOW, grade: 'help', first: { guess0: true, happen: true, change: false }, story: 'gym', seed: 3 }] }))
  await game.touch('grown'); const [a, b] = (await game.page.locator('[data-id=sum]').innerText()).match(/\d+/g)!.map(Number); for (const d of String(a! * b!)) await game.touch(`digit-${d}`)
  const sheet = game.page.locator('.sheet'); for (const l of [ch1.home.title, ch1.dinner, ch1.practised, 'Same place: the bakery, and a new place', 'New place: what is missing', 'She got it with help', 'Secret way', 'From a "What if" card']) await expect(sheet).toContainText(l); expect(await sheet.locator('.idea').count()).toBe(2); expect(await sheet.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true); game.clean()
})
test('never more than 10 seconds of only watching', async ({ game }) => {
  await enter(game, 'why'); const slow: string[] = [], now = () => game.page.evaluate(() => Date.now())
  const clock = async (what: string, f: () => Promise<unknown>) => { const a = await now(); await f(); const s = (await now() - a) / 1000; if (s > 10) slow.push(`${what}: ${s} s`) }
  for (const s of PLAY) {
    expect(await game.step()).toBe(s); if (s !== 'why') await clock(s, () => game.until('ask', 'done', 'play', 'tell')); else await game.until('done')
    if (s === 'look') { await game.touch('lamp'); await game.until('watch'); await clock('look, the lamp is gone', () => game.until('play')); await game.touch('lamp'); await clock('look, the lamp is back', () => game.until('done')) }
    if (s === 'try') { const id = solves(ch1, (await plan(game)).mission)[0]!; await game.touch(id); await clock('try, it stops', async () => { await game.go(900); await game.until('watch'); await game.until('play') }) }
    if ((await game.phase()) === 'ask') { const r = await right(game); await clock(`${s}, not yet`, async () => { await game.touch(`card-${(r + 1) % 3}`); await game.until('ask') }); await clock(`${s}, right`, async () => { await game.touch(`card-${r}`); await game.until('done') }) }
    if (s === 'try') { await game.touch(solves(ch1, (await plan(game)).mission)[0]!); await clock('try, it is back', async () => { for (let i = 0; i < 40 && (await game.step()) === 'try'; i++) await game.go(300) }) } else await game.playStep()
  }
  expect(slow).toEqual([])
})
test('the phone turns while things stop: they go on stopping', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); await game.touch('hen'); await game.go(700)
  for (const [width, height] of [[390, 700], [780, 360], [1280, 800], [360, 780]] as const) { await game.page.setViewportSize({ width, height }); await game.go(200) } await game.go(4500); expect(await dark(game)).toBe(all('hen')); expect(await covered(game)).toEqual([]); await game.touch('hen'); await game.go(3500); expect(await dark(game)).toBe(''); game.clean()
})
test('many quick touches never skip a step and never leave the bakery half dark', async ({ game }) => {
  await enter(game, 'yours'); await game.until('play'); const p = await Promise.all(['hen', 'water', 'oven', 'wood', 'lamp'].map((id) => mid(game, id))); for (let i = 0; i < 40; i++) { await game.page.touchscreen.tap(...p[i % 5]!); await game.go(110) }
  await game.go(9000); const g = (await gone(game))!; expect(await dark(game)).toBe(g ? all(g) : ''); expect(await game.page.locator('.play.flying').count()).toBe(0); expect((await game.saved()).reports).toEqual([]); game.clean()
})
