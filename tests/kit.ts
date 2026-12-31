// Helpers that play the built app with real touches. Time is simulated, so a ten-minute game takes seconds.
import { expect, test as base, type Page } from '@playwright/test'
import { ch3b } from '../src/levels/ch3b'
import { levelOf } from '../src/levels'
import type { AnyLevel, LoopLevel, TeamLevel } from '../src/levels/types'
import { loopPlanOf, move, planOf, question, start, teamPlanOf, type Run, type Step } from '../src/flow/run'
import { solves } from '../src/flow/team'
import { wayOf } from '../src/levels/types'
import { bare } from '../src/engine/show'
import type { Player, Save } from '../src/app/save'

export const NOW = new Date('2027-01-10T09:00:00Z').getTime()
/** Somebody who has seen the music show already, so the map points at the next place to learn. */
export const player = (p: Partial<Player> = {}): Player => ({ name: '', costume: 'firefly', lastSeen: NOW - 60_000, plays: 0, done: [], ideas: [], results: [], reminders: [], stories: [], stickers: [], closet: bare(), ...p })
export const save = (players: Save['players'], more: Partial<Save> = {}): Save => ({ v: 2, sound: true, players, reports: [], ...more })
/** A game that has reached this step, played through the real rules. */
/** Three ways are found: now the go button, the What if cards and the friends are there. `but`: a way that the test finds itself. */
export const three = (level: AnyLevel = ch3b, ...but: string[]) => ({ ways: level.help.filter((k) => !but.includes(k)).slice(0, 3) })
export function runAt(step: Step, seed = 77, level: AnyLevel = ch3b): Run {
  let r = start(level, seed, [])
  for (let i = 0; i < 60 && r.step !== step; i++) {
    const q = question(level, r)
    if (r.step === 'try' && level.kind === 'loop') r = move(level, r, { do: 'did' })
    else if (r.step === 'try' && level.kind === 'team') r = move(level, r, { do: 'did', took: solves(level, teamPlanOf(level, r).mission)[0]! })
    else if (r.step === 'try') { const m = planOf(ch3b, r).mission; r = move(ch3b, r, { do: 'did', flows: m.way === 'up' ? { in: m.rain, out: 0 } : m.way === 'down' ? { in: m.rain, out: 2 } : { in: m.rain, out: m.rain }, trace: [m.start, (m.start + m.star) / 2, m.star] }) }
    else { if (q) r = move(level, r, { do: 'answer', card: q.right }); if (r.step === 'yours') for (const key of level.help.slice(0, level.waysToFind)) r = move(level, r, { do: 'way', key }); r = move(level, r, { do: 'next' }) }
  }
  return r
}

export class Game {
  errors: string[] = []
  outside: string[] = []
  constructor(readonly page: Page) {
    page.on('pageerror', (e) => this.errors.push(e.message))
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('Service Worker registration blocked')) this.errors.push(m.text()) })
    page.on('request', (r) => { const u = new URL(r.url()); if (!['data:', 'blob:'].includes(u.protocol) && u.origin !== (process.env.KISLAP_HOME ?? 'http://127.0.0.1:4173')) this.outside.push(r.url()) })
  }
  async open(data?: Save | string, { at = NOW, voice = true } = {}) {
    await this.page.clock.install({ time: at })
    if (data) await this.page.addInitScript((d) => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('kislap', d); sessionStorage.setItem('seeded', '1') } } catch { /* storage may be blocked in this test */ } }, typeof data === 'string' ? data : JSON.stringify(data))
    // Time is simulated but loading is not, so wait here until the voice has really arrived.
    const arrived = voice ? this.page.waitForEvent('requestfinished', { predicate: (r) => r.url().includes('_voice-'), timeout: 4000 }).catch(() => null) : null
    await this.page.goto('/'); await this.page.clock.pauseAt(at + 1000); if (arrived) { await arrived; await this.page.waitForTimeout(40) } await this.go(2800)
  }
  go(ms: number) { return this.page.clock.runFor(ms) }
  async saved(): Promise<Save> { return JSON.parse((await this.page.evaluate(() => localStorage.getItem('kislap'))) ?? '{}') as Save }
  run = async (id = 'duck') => (await this.saved()).players[id as 'duck']?.run
  has = (id: string) => this.page.locator(`[data-id="${id}"]`).count().then((n) => n > 0)
  /** Touches the middle with a real finger. Fails if something else lies on top. */
  async touch(id: string) {
    const spot = await this.page.evaluate((x) => {
      const e = document.querySelector(`[data-id="${x}"]`); if (!e) return null
      const b = e.getBoundingClientRect(), cx = Math.min(innerWidth - 2, Math.max(2, b.x + b.width / 2)), cy = Math.min(innerHeight - 2, Math.max(2, b.y + b.height / 2))
      const top = document.elementFromPoint(cx, cy)?.closest('[data-id]')?.getAttribute('data-id')
      return { x: cx, y: cy, top }
    }, id)
    expect(spot, `"${id}" is on the screen`).not.toBeNull(); expect(spot!.top, `nothing lies on top of "${id}"`).toBe(id)
    await this.page.touchscreen.tap(spot!.x, spot!.y); await this.go(450)
  }
  step = () => this.page.locator('[data-step]').first().getAttribute('data-step')
  phase = () => this.page.locator('.level').getAttribute('data-phase', { timeout: 3000 }).catch(() => null)
  async until(...want: string[]) {
    for (let i = 0; i < 160; i++) { const p = await this.phase(); if (p && want.includes(p)) return p; await this.go(300) }
    throw new Error(`still ${await this.phase()} in ${await this.step()}, wanted ${want.join(' or ')}`)
  }
  /** Back, and then yes. */
  async leave() { await this.touch('leave'); await this.touch('yes') }
  async login(id = 'duck') { await this.touch(`pic-${id}`) }
  /** A new player: the name comes first, and may stay empty. */
  async fresh(id = 'duck') { await this.login(id); await this.touch('name-ok') }
  async begin(costume = 'raincoat') { await this.fresh(); await this.touch(`wear-${costume}`); await this.touch('no-photo'); await this.touch('place-2') }
  /** The grass and the goat, as the picture shows them now. */
  moment = async () => Number(await this.page.locator('svg.play').getAttribute('data-moment'))
  /** Lets one day pass on the hill, and waits until it is over. */
  async day() { await this.touch('sun'); await this.go(2600) }
  /** Closes the gate, sees the circle stop, and repairs it. */
  async tryHill(level: LoopLevel) {
    await this.until('play'); const m = loopPlanOf(level, (await this.run())!).mission
    await this.touch('gate'); await this.go(600)
    for (let i = 0; i < 6 && (await this.line()) !== m.stopped; i++) await this.day()
    expect(await this.line(), 'she sees that the circle stopped').toBe(m.stopped); await this.until('play'); await this.touch('gate'); await this.go(300)
    for (let i = 0; i < 6 && (await this.step()) === 'try' && (await this.phase()) === 'play'; i++) await this.day()
    for (let i = 0; i < 30 && (await this.step()) === 'try'; i++) await this.go(300)
    expect(await this.step()).not.toBe('try')
  }
  /** Takes the right part away in the bakery, sees what stops, and brings it back. */
  async tryBakery(level: TeamLevel, id = '') {
    await this.until('play'); const part = id || solves(level, teamPlanOf(level, (await this.run())!).mission)[0]!, gone = () => this.page.locator('svg.play').getAttribute('data-gone')
    await this.touch(part); expect(await gone()).toBe(part); await this.go(900); await this.until('watch'); await this.until('play'); expect(await gone(), 'it stays away until she brings it back').toBe(part)
    await this.touch(part); expect(await gone()).toBe(''); for (let i = 0; i < 40 && (await this.step()) === 'try'; i++) await this.go(300)
    expect(await this.step()).not.toBe('try')
  }
  /** Turns faucets like a child who has got the idea, until the drum does what the mission asks. */
  async tryIt() {
    await this.until('play')
    const run = (await this.run())!, m = planOf(ch3b, run).mission
    for (let i = 0; i < 60 && (await this.step()) === 'try'; i++) {
      const c = (await this.page.locator('svg.play').getAttribute('class')) ?? '', o = (/oL/.test(c) ? 1 : 0) + (/oR/.test(c) ? 1 : 0)
      const now = wayOf({ in: m.rain, out: o })
      if (now !== m.way) { const more = m.way === 'down' || (m.way === 'same' && o < m.rain); await this.touch(more ? (/oL/.test(c) ? 'right' : 'left') : /oL/.test(c) ? 'left' : 'right') }
      await this.go(900)
    }
    expect(await this.step()).not.toBe('try')
  }
  /** Finds one more way in level 5, with real touches: the first one of the list that she does not know yet. */
  async findWay() {
    await this.until('play'); const run = (await this.run())!, level = levelOf(run.level)!, key = level.help.find((k) => !run.ways.includes(k))!, n = run.ways.length
    if (level.kind === 'team') await this.touch(key)
    else if (level.kind === 'loop') {
      // From the start of the circle: what she changes, and when.
      if (key === '1') await this.touch('gate'); if (key === '2') { await this.touch('cloud'); await this.touch('cloud') } if (key === '0') await this.touch('cloud')
      if (key === '3') { await this.day(); await this.day(); await this.touch('gate') }
      for (let i = 0; i < 5 && (await this.run())!.ways.length === n; i++) await this.day()
    } else {
      const [rain, left, right] = key.split('-').map(Number), has = async (c: string) => new RegExp(`\\b${c}\\b`).test((await this.page.locator('svg.play').getAttribute('class')) ?? ''), wet = async () => ((await has('rain2')) ? 2 : (await has('rain1')) ? 1 : 0)
      for (let i = 0; i < 3 && (await wet()) !== rain; i++) await this.touch('rain')
      if ((await has('oL')) !== !!left) await this.touch('left'); if ((await has('oR')) !== !!right) await this.touch('right')
    }
    for (let i = 0; i < 30 && (await this.run())!.ways.length === n; i++) await this.go(300)
    expect((await this.run())!.ways, `the way ${key}`).toHaveLength(n + 1)
  }
  line = () => this.page.locator('.say span').last().innerText({ timeout: 3000 })
  /** Waits until this line is on the screen: Kislap says what is there first, and the question or goal comes last. */
  async untilLine(want: string | RegExp) {
    for (let i = 0; i < 120; i++) { const l = await this.line().catch(() => ''); if (typeof want === 'string' ? l === want : want.test(l)) return l; await this.go(250) }
    throw new Error(`"${await this.line()}" is still there, wanted ${want}`)
  }
  /** The question of this step, once Kislap has said it. */
  async asked() { await this.until('ask'); return this.untilLine(/^(What will|What is missing|Which picture|.*Which one)/) }
  /** Plays one step. `misses` wrong cards come first. */
  async playStep(misses = 0) {
    const s = await this.step(), level = levelOf((await this.run())!.level)!, loop = level.kind === 'loop', team = level.kind === 'team'
    if (s === 'try') return loop ? this.tryHill(level) : team ? this.tryBakery(level) : this.tryIt()
    if (team && s === 'look' && (await this.until('play', 'done')) === 'play') { await this.touch(level.extra); await this.until('watch'); await this.until('play'); await this.touch(level.extra) } else
    if (s === 'look' && (await this.until('play', 'done')) === 'play') await this.touch(loop ? 'sun' : 'left')
    if (s === 'see' && loop && (await this.until('play', 'done')) === 'play') { await this.touch('join-end'); await this.touch('join-start') }
    if (s === 'place' && loop && (await this.until('play', 'done')) === 'play') for (const i of [0, 1, 2, 3]) { await this.touch(`l${i}`); await this.go(300) }
    if (s === 'place' && team && (await this.until('play', 'done')) === 'play') for (const i of [0, 1, 2]) { await this.touch(`l${i}`); await this.go(800) }
    if (s === 'tell') { await this.until('tell'); await this.touch('go'); for (let i = 0; i < 30 && (await this.step()) === 'tell'; i++) await this.go(300); return expect(await this.step(), 'after the thank-you the next question comes').toBe('reason') }
    if (s === 'yours') { for (let i = 0; i < 3 && !(await this.has('go')) && (await this.run())!.ways.length < level.waysToFind; i++) await this.findWay(); await this.untilLine(/^You found (three|four|five) ways!$/); await this.touch('go'); await this.go(3000); return this.touch('go') }
    const q = question(level, (await this.run())!)
    if (q) {
      await this.until('ask', 'done')
      if ((await this.phase()) === 'ask') { for (const w of [0, 1, 2].filter((i) => i !== q.right).slice(0, misses)) { await this.touch(`card-${w}`); await this.until('ask') } await this.touch(`card-${q.right}`) }
    }
    await this.until('done'); await this.touch('go')
  }
  clean() { expect(this.errors).toEqual([]); expect(this.outside).toEqual([]) }
}
export const test = base.extend<{ game: Game }>({ game: async ({ page }, use) => { const g = new Game(page); await use(g) } })
export { expect }

/** Looks at the screen as a careful art director: cut words, small or hidden buttons, buttons on top of each other. */
export async function look(g: Game, where: string) {
  // Styles move in real time, not in the simulated time: a picture that pops in is measured when it stands still.
  await g.page.evaluate(() => Promise.all(document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'pop').map((a) => a.finished.catch(() => null))))
  const bad = await g.page.evaluate(() => {
    const out: string[] = [], W = innerWidth, H = innerHeight, up = H > W, small = Math.min(H < 330 ? 86 : 96, up ? H * 0.165 - 1 : (H - 30) / 2 - 1)
    const all = [...document.querySelectorAll<HTMLElement>('.tap')].filter((e) => !e.closest('.sheet'))
    const cover = document.querySelector('.what,.cover'), taps = cover ? all.filter((e) => cover.contains(e)) : all
    const boxes = taps.map((e) => ({ id: e.dataset.id!, w: e.offsetWidth, h: e.offsetHeight, b: e.getBoundingClientRect(), card: e.classList.contains('card') }))
    for (const { id, b, w, h, card } of boxes) {
      const need = id === 'grown' ? 44 : ['leave', 'menu', 'back'].includes(id) ? (small >= 86 ? 72 : 52) : small
      if (w < need || (h < need && !(card && h >= 84))) out.push(`${id} is small: ${w} x ${h}`)
      if (b.left < -1 || b.top < -1 || b.right > W + 1 || b.bottom > H + 1) out.push(`${id} leaves the screen`)
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i]!.b, b = boxes[j]!.b; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) out.push(`${boxes[i]!.id} covers ${boxes[j]!.id}`) }
    for (const e of document.querySelectorAll<HTMLElement>('.say>div,.title,.note,.txt')) { if (getComputedStyle(e).visibility === 'hidden') continue; const b = e.getBoundingClientRect(); if (b.left < 0 || b.right > W + 1 || b.bottom > H + 1 || b.top < 0) out.push(`words leave the screen: ${e.textContent}`); if (e.scrollWidth > e.clientWidth + 2) out.push(`words are cut: ${e.textContent}`); for (const { id, b: t } of boxes) if (!cover && !e.closest('.tap') && Math.min(b.right, t.right) - Math.max(b.left, t.left) > 3 && Math.min(b.bottom, t.bottom) - Math.max(b.top, t.top) > 3) out.push(`words under ${id}: ${e.textContent}`) }
    for (const s of document.querySelectorAll('.tap svg')) { if (s.closest('.mark')) continue // it pops in from nothing
      const b = s.getBoundingClientRect(); if (b.width < 14 || b.height < 14) out.push(`picture is too small in ${s.closest('.tap')!.getAttribute('data-id')}`) }
    // Pictures and signs that are not buttons must be whole too.
    for (const e of document.querySelectorAll<HTMLElement>('.word,.result,.slot,.pick,.stop')) { const b = e.getBoundingClientRect(); if (b.width && !e.closest('.sheet') && (b.left < -1 || b.top < -1 || b.right > W + 1 || b.bottom > H + 1)) out.push(`a picture leaves the screen: ${e.className}`) }
    for (const e of document.querySelectorAll<HTMLElement>('.say>div')) { const b = e.getBoundingClientRect(), t = e.querySelector('span:last-child') ?? e; if (getComputedStyle(e).visibility === 'hidden') continue; const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(); if (q.right > b.right + 1 || q.bottom > b.bottom + 1) out.push(`words leave the bubble: ${t.textContent}`); const size = parseFloat(getComputedStyle(e).fontSize), lines = [...r.getClientRects()].filter((x) => x.width > 1).map((x) => x.top).sort((x, y) => x - y).filter((x, i, a) => !i || x - a[i - 1]! > size * 0.6).length; if (lines > 3) out.push(`words are squeezed: ${t.textContent}`) }
    // A narrow phone may leave out the second picture, but never the only one.
    for (const e of document.querySelectorAll('.say .pics:has(svg)')) if (![...e.querySelectorAll('svg')].some((x) => x.getBoundingClientRect().width >= 14)) out.push('a bubble without its picture')
    for (const e of document.querySelectorAll('.say .pics svg')) { if (getComputedStyle(e).display === 'none') continue; const b = e.getBoundingClientRect(), t = e.closest('.say>div')!.getBoundingClientRect(); if (b.right > t.right || b.left < t.left || b.bottom > t.bottom || b.top < t.top) out.push('a picture leaves the bubble') }
    const say = document.querySelector('.say>div')?.getBoundingClientRect(); if (say) for (const e of document.querySelectorAll('.hello .pick,.hello .slot')) { const b = e.getBoundingClientRect(); if (Math.min(b.right, say.right) - Math.max(b.left, say.left) > 2 && Math.min(b.bottom, say.bottom) - Math.max(b.top, say.top) > 2) out.push('words cover her picture') }
    for (const s of document.querySelectorAll<SVGSVGElement>('.card svg,.idea svg,.word svg,.pics svg,.slot>svg')) { if (s.closest('.mark') || s.querySelector('[clip-path="url(#pic280)"]')) continue; const v = s.viewBox.baseVal, b = s.getBBox(); if (v && (b.x < v.x - 1 || b.x + b.width > v.x + v.width + 1 || b.y + b.height > v.y + v.height + 1)) out.push('a picture word is cut') }
    const me = document.querySelector('[data-p=kid] image, [data-p=kid] circle[cy="-98"]')?.getBoundingClientRect(); if (me) for (const e of document.querySelectorAll('.word,.result')) { const b = e.getBoundingClientRect(); if (Math.min(me.right, b.right) - Math.max(me.left, b.left) > 4 && Math.min(me.bottom, b.bottom) - Math.max(me.top, b.top) > 4) out.push('a picture word hides her face') }
    // The note for the grown-up, her places for the ways, and the words lie beside each other, never on each other.
    if (!cover) { const on = (a: DOMRect, b: DOMRect) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2, note = document.querySelector('.beside')?.getBoundingClientRect(), line = document.querySelector<HTMLElement>('.level .say>div'), slots = [...document.querySelectorAll('.slots:not(.still) .slot')].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => e.getBoundingClientRect())
      if (note && (note.left < 0 || note.top < 0 || note.right > W || note.bottom > H)) out.push('the note leaves the screen')
      if (note && slots.some((b) => on(b, note))) out.push('the note lies on her ways')
      for (const [i, b] of slots.entries()) { if (line && getComputedStyle(line).visibility !== 'hidden' && on(b, line.getBoundingClientRect())) out.push(`the words lie on way ${i + 1}`); for (const { id, b: t } of boxes) if (on(b, t)) out.push(`${id} lies on way ${i + 1}`) } }
    // On the free play screen the buttons must not lie on the flower or its faucet, or on the goat and the sun.
    const tools = document.querySelector('.tools'); if (tools) for (const p of document.querySelector('[data-p=goat]') ? ['[data-p=goat-head]', '[data-p=sun]', '[data-p=gate]'] : document.querySelector('[data-p=oven]') ? ['[data-p=oven]', '[data-p=wood]', '[data-p=lamp]', '[data-p=hen]'] : ['.flor .bloom', '[data-p=wheel-right]']) { const f = document.querySelector(p)!.getBoundingClientRect(); for (const { id, b } of boxes) if (['what', 'friends', 'go'].includes(id) && Math.min(f.right, b.right) - Math.max(f.left, b.left) > 24 && Math.min(f.bottom, b.bottom) - Math.max(f.top, b.top) > 24) out.push(`${id} covers ${p}`) }
    return [...new Set(out)]
  })
  expect(bad, where).toEqual([])
}
type Box = [left: number, top: number, right: number, bottom: number]
const round = (b: Box[]): Box => [Math.min(...b.map((x) => x[0])), Math.min(...b.map((x) => x[1])), Math.max(...b.map((x) => x[2])), Math.max(...b.map((x) => x[3]))]
/** Measures every character and shape along its real outline, without its glow. Each one is a list of its parts. */
export const drawn = (g: Game) => g.page.evaluate(() => {
  const play = document.querySelector<SVGSVGElement>('svg.play')!, out: Record<string, Box[]> = {}
  // The outline of a shape never changes, so each one is walked along only once.
  const known = ((window as unknown as { outlines?: Map<string, [number, number][]> }).outlines ??= new Map())
  const outline = (e: SVGGeometryElement) => { const key = e.tagName + [...e.attributes].filter((a) => /^(d|c?x|c?y|r[xy]?|width|height)$/.test(a.name)).map((a) => a.name + a.value).join(); let o = known.get(key); if (!o) { const n = e.getTotalLength(); known.set(key, o = Array.from({ length: 25 }, (_, i) => { const p = e.getPointAtLength((n * i) / 24); return [p.x, p.y] as [number, number] })) } return o }
  const hidden = new Map<Element, boolean>(), gone = (e: Element | null): boolean => { if (!e || e === play) return false; let h = hidden.get(e); if (h === undefined) hidden.set(e, h = +getComputedStyle(e).opacity < 0.05 || gone(e.parentElement)); return h }
  const measure = (name: string, q: string) => {
    for (const e of play.querySelectorAll<SVGGeometryElement>(['path', 'circle', 'ellipse', 'rect', 'image'].map((t) => `${q} ${t}`).join(','))) {
      const fill = e.getAttribute('fill') ?? ''
      // What is behind the glass of a lantern or below the ground cannot be seen.
      if (e.closest('[clip-path="url(#glass)"]') || (e.closest('[data-p=blades]') && !play.classList.contains('tallG'))) continue
      if (fill.startsWith('url(#h-') || e.closest('clipPath,.point,.trail') || (name === 'her picture line' && (!fill || fill === 'none')) || gone(e)) continue // a glow, a hint, or the ropes of the sign
      let b: Box
      if (e.tagName === 'image') { const r = e.getBoundingClientRect(); b = [r.left, r.top, r.right, r.bottom] }
      else { const m = e.getScreenCTM()!; b = [1e9, 1e9, -1e9, -1e9]; for (const [u, v] of outline(e)) { const x = m.a * u + m.c * v + m.e, y = m.b * u + m.d * v + m.f; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)] } }
      (out[name] ??= []).push(b)
    }
  }
  const tale = !!play.querySelector('[data-p=source]'), hill = !!play.querySelector('[data-p=goat]'), ring = !!play.querySelector('[data-p=l0]'), bakery = !!play.querySelector('[data-p=oven]'), five = !!play.querySelector('[data-p=l4]')
  for (const [n, q] of Object.entries<string>(hill ? { goat: '[data-p=goat]', grass: '[data-g=grass]', her: '[data-p=kid]', gate: '[data-p=gate]', sun: '[data-p=sun]', cloud: '[data-p=cloud-1]' }
    : bakery ? { ...Object.fromEntries(['hen', 'eggs', 'water', 'dough', 'baker', 'cookies', 'oven', 'lamp', 'wood'].map((x) => [x, `[data-p=${x}]`])), her: '[data-p=kid]' }
    : ring ? { ...(five ? { 'lantern 5': '[data-p=l4]' } : {}), 'lantern 1': '[data-p=l0]', 'lantern 2': '[data-p=l1]', 'lantern 3': '[data-p=l2]', 'lantern 4': '[data-p=l3]', her: '[data-p=kid]', 'sign on the arrow': '[data-p=stopper]' } : tale ? { 'who brings them': '[data-p=source]', box: '[data-p=drum]', her: '[data-p=kid]', 'sign for in': '[data-p=cue-in]', 'sign for out': '[data-p=cue-out]' }
    : { cloud: '[data-p=cloud-1]', 'second cloud': '[data-p=cloud-2]', her: '[data-p=kid]', drum: '[data-p=drum]', 'left star': '[data-p=wheel-left]', 'right star': '[data-p=wheel-right]', 'left faucet': '[data-p=faucet-left]', 'right faucet': '[data-p=faucet-right]', 'left water': '.streamL', 'right water': '.streamR', carabao: '[data-p=cara]', flower: '[data-p=flor]', 'her picture line': '.board' })) measure(n, q)
  return out
})
/** Nothing may lie on the picture, and nothing of it may leave the screen. */
export async function covered(g: Game) {
  const parts = Object.fromEntries(Object.entries(await drawn(g)).map(([n, b]) => [n, round(b)]))
  return g.page.evaluate((parts) => {
    const out: string[] = [], things = [...document.querySelectorAll<HTMLElement>('.tap,.say>div,.beside,.stop,.slot,.word,.turn svg')].filter((e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden')
    for (const [name, s] of Object.entries(parts)) {
      if (s[0] < -1 || s[1] < -1 || s[2] > innerWidth + 1 || s[3] > innerHeight + 1) out.push(`${name} leaves the screen`)
      for (const e of things) { const r = e.getBoundingClientRect(); if (Math.min(s[2], r.right) - Math.max(s[0], r.left) > 3 && Math.min(s[3], r.bottom) - Math.max(s[1], r.top) > 3) out.push(`${e.dataset.id ?? (e.className || 'the words')} covers: ${name}`) }
    }
    return [...new Set(out)]
  }, parts)
}
/** Everyone has air around them. She may stand on the drum, the faucets grow out of it, and the water falls where it should. */
export async function tight(g: Game, air: number) {
  const s = Object.entries(await drawn(g)).filter(([n]) => !/faucet|water/.test(n)), out: string[] = []
  s.forEach(([n, a], i) => s.slice(i + 1).forEach(([m, b]) => { if (n === 'her' && m === 'drum') return; const gap = Math.min(...a.flatMap((p) => b.map((q) => Math.max(q[0] - p[2], p[0] - q[2], q[1] - p[3], p[1] - q[3])))); if (gap < air) out.push(`${n} and ${m}: ${gap.toFixed(1)} px`) }))
  return out
}
/** A phone on which the voice in the app did not load, so the phone's own voice (or none) must do. */
export const noBuiltInVoice = (g: Game) => g.page.route('**/_voice-*.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'export default {}' }))
