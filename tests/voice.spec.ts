import index from '../voice/en/lines.json' with { type: 'json' }
import { expect, player, runAt, save, test, type Game } from './kit'
const lines = index as Record<string, { ms: number } | undefined>
/** Writes down how long each sound file is that the app really starts, so we know which line was spoken. */
const listen = (g: Game) => g.page.addInitScript(() => { const w = window as unknown as { played: number[]; cut: number }; w.played = []; w.cut = 0; const p = AudioBufferSourceNode.prototype, go = p.start, end = p.stop; p.start = function (...a) { if (!this.loop) w.played.push(Math.round(this.buffer!.duration * 1000)); return go.apply(this, a as []) }; p.stop = function (...a) { if (!this.loop) w.cut++; return end.apply(this, a as []) } })
const played = async (g: Game) => { await g.page.waitForTimeout(150); return g.page.evaluate(() => (window as unknown as { played: number[] }).played) }
const line = (g: Game) => g.page.locator('.say span:not(.pics)').first().innerText()
const near = (ms: number, text: string) => Math.abs(ms - lines[text]!.ms) < 90

test('every line on the way is spoken by the voice in the app', async ({ game }) => {
  await listen(game); await game.open(save({ duck: player({ run: runAt('why') }) })); await game.login(); const missing: string[] = [], heard = new Set<string>()
  for (let i = 0; i < 90 && (await game.phase()) !== 'done'; i++) { const l = await line(game).catch(() => ''); if (l && !heard.has(l)) { heard.add(l); if (!(await played(game)).some((ms) => near(ms, l))) missing.push(l) } await game.go(200) }
  expect(heard.size).toBeGreaterThanOrEqual(3); expect(missing).toEqual([]); game.clean()
})
test('on the first screen, hear it again speaks', async ({ game }) => { await listen(game); await game.open(); await game.go(3000); await game.touch('hear'); expect((await played(game)).some((ms) => near(ms, 'Hello! Touch your picture.'))).toBe(true); game.clean() })
test('every line stays until it has been spoken to its end', async ({ game }) => {
  await game.open(save({ duck: player({ run: runAt('why') }) })); await game.login(); const seen: [string, number][] = [], now = () => game.page.evaluate(() => Date.now())
  for (let i = 0; i < 200 && (await game.phase()) !== 'done'; i++) { const l = await line(game).catch(() => ''); if (l && l !== seen.at(-1)?.[0]) seen.push([l, await now()]); await game.go(50) }
  // The first line began before the watching started, so it is left out.
  expect(seen.length).toBeGreaterThanOrEqual(3); for (let i = 1; i < seen.length - 1; i++) expect(seen[i + 1]![1] - seen[i]![1], seen[i]![0]).toBeGreaterThanOrEqual(lines[seen[i]![0]]!.ms)
})
test('with the sound off nothing is spoken', async ({ game }) => { await listen(game); await game.open(save({ duck: player({ run: runAt('why') }) }, { sound: false })); await game.login(); await game.until('done'); expect(await played(game)).toEqual([]); game.clean() })
test('a slow connection: the first line waits for the voice and is then spoken', async ({ game }) => {
  await game.page.route('**/_voice-*.js', async (r) => { await new Promise((f) => setTimeout(f, 1200)); await r.continue() }); await listen(game); await game.open(save({ duck: player({ run: runAt('why') }) }), { voice: false }); await game.login()
  const first = await line(game); expect(await played(game)).toEqual([]); await game.page.waitForTimeout(1600); expect(await line(game)).toBe(first); expect((await played(game)).some((ms) => near(ms, first))).toBe(true); game.clean()
})
test('the voice never arrives: the story goes on without it', async ({ game }) => { await game.page.route('**/_voice-*.js', () => undefined); await game.open(save({ duck: player({ run: runAt('why') }) }), { voice: false }); await game.login(); await game.until('done'); await game.touch('go'); expect(await game.step()).toBe('look') })
