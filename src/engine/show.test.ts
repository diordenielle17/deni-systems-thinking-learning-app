import { expect, it } from 'vitest'
import { build, CALM, crowdFor, dress, HEAR, hop, leftOf, loud, move, newShow, pole, REST, room, SHAKES, sound, spotOf, STARS, step, strength, unpole, WEAR, wearing, WHALE, type Show } from './show'

/** Lets the music play for a while. */
const play = (s: Show, n = 40) => { const seen: string[] = []; for (let i = 0; i < n; i++) { const r = step(s); s = r.show; seen.push(...r.news) } return { s, seen } }
const all = (s: Show, who = STARS) => who.reduce((x, y) => hop(x, y, true), s)
const full = (s: Show, who = STARS) => who.reduce((x, y) => (['crown', 'cape', 'mic'] as const).reduce((z, w) => dress(z, y, w), x), s)

it('nobody on the stage: no music, and nobody comes', () => { const { s } = play(newShow()); expect(sound(s)).toBe(0); expect(s.crowd).toBe(0); expect(loud(s)).toBe(0) })
it('more friends on the stage are louder, and more friends come', () => {
  let was = -1, crowd = -1
  for (let n = 1; n <= 4; n++) { const { s } = play(all({ ...newShow(), here: STARS }, STARS.slice(0, n))); expect(loud(s)).toBeGreaterThan(was); expect(s.crowd).toBeGreaterThan(crowd); was = loud(s); crowd = s.crowd }
})
it('goes around by itself: the friends who come make it louder, so even more come', () => {
  const s = all(newShow(), ['kid', 'duck', 'cara']), first = crowdFor(s)
  const { s: end } = play(s); expect(end.crowd).toBeGreaterThan(first)
  // Without the loop, it would have stopped at the friends whom the stage alone brings.
  let last = 0, now = s; for (let i = 0; i < 12; i++) { now = step(now).show; expect(now.crowd).toBeGreaterThanOrEqual(last); last = now.crowd }
})
it('clothes make a friend louder, one step for each thing', () => {
  const one = hop(newShow(), 'duck', true); let s = one
  for (const w of ['crown', 'tutu', 'boots'] as const) { const before = sound(s); s = dress(s, 'duck', w); expect(sound(s)).toBe(before + 1) }
  expect(play(s).s.crowd).toBeGreaterThan(play(one).s.crowd)
})
it('one thing in each place: a new hat takes the place of the old one, and the same hat comes off', () => {
  let s = dress(newShow(), 'frog', 'crown'); expect(wearing(s, 'frog')).toEqual(['crown'])
  s = dress(s, 'frog', 'party'); expect(wearing(s, 'frog')).toEqual(['party'])
  s = dress(s, 'frog', 'vest'); expect(wearing(s, 'frog').sort()).toEqual(['party', 'vest'])
  s = dress(s, 'frog', 'party'); expect(wearing(s, 'frog')).toEqual(['vest'])
  expect(WEAR).toHaveLength(9)
})
it('quiet again: when friends leave the stage, the others go home', () => {
  let { s } = play(all(newShow(), ['kid', 'duck', 'cara'])); const was = s.crowd; expect(was).toBeGreaterThan(2)
  s = hop(hop(s, 'kid', false), 'duck', false); s = play(s).s; expect(s.crowd).toBeLessThan(was); expect(s.crowd).toBeGreaterThan(0)
  s = play(hop(s, 'cara', false)).s; expect(s.crowd).toBe(0)
})
it('Frog and Goat hear the music and come, and then they stay', () => {
  let s = newShow(); expect(s.here).toEqual(['kid', 'duck', 'cara']); expect(hop(s, 'goat', true).on).toEqual([])
  const r = play(all(s, ['kid', 'duck', 'cara'])); expect(r.s.here).toEqual(STARS); expect(r.seen).toContain('frog'); expect(r.seen.indexOf('frog')).toBeLessThan(r.seen.indexOf('goat'))
  s = play(all(r.s, []).on.reduce((x, y) => hop(x, y, false), r.s)).s; expect(s.here).toEqual(STARS); expect(HEAR.frog).toBeLessThan(HEAR.goat)
})
it('too much for the stage: it shakes first, and then it falls', () => {
  let s = play(all(newShow(), ['kid', 'duck', 'cara'])).s; s = all(s)
  const seen: string[] = []; let shaking = 0
  for (let i = 0; i < 60 && !s.down; i++) { const r = step(s); s = r.show; seen.push(...r.news); if (s.shake) shaking++ }
  expect(s.down).toBe(true); expect(shaking, 'she has time to see it and to help').toBeGreaterThanOrEqual(SHAKES - 1)
  expect(seen.indexOf('shake')).toBeGreaterThanOrEqual(0); expect(seen.indexOf('shake')).toBeLessThan(seen.indexOf('fall'))
  expect(s.on, 'everybody lies in the sand').toEqual([])
})
it('she can save the stage while it shakes: with fewer friends, fewer clothes, or bamboo', () => {
  let s = play(all(newShow(), ['kid', 'duck', 'cara'])).s; s = dress(dress(all(s), 'kid', 'crown'), 'duck', 'crown')
  for (let i = 0; i < 60 && !s.shake; i++) s = step(s).show
  expect(s.shake).toBeGreaterThan(0); expect(play(s).s.down).toBe(true)
  expect(play(pole(s)).s.down, 'one bamboo').toBe(false)
  expect(play(hop(hop(s, 'goat', false), 'kid', false)).s.down, 'two friends less').toBe(false)
})
it('a fallen stage plays no music until she builds it again, and her bamboo stays', () => {
  let s: Show = { ...pole(newShow()), down: true }; expect(hop(s, 'kid', true).on, 'a friend cannot dance on a broken stage').toEqual([]); s = play({ ...s, crowd: 5 }).s; expect(s.crowd).toBe(0)
  s = build(s); expect(s.down).toBe(false); expect(s.on).toEqual([]); expect(s.poles).toBe(1); expect(hop(s, 'kid', true).on).toEqual(['kid'])
})
it('with all the bamboo the stage carries everybody in all their clothes, and the whale comes, rests, and comes again', () => {
  let s = play(all(newShow(), ['kid', 'duck', 'cara'])).s; s = pole(pole(pole(pole(s)))); expect(s.poles).toBe(3)
  const { s: end, seen } = play(full(all(s)), 80); expect(end.down).toBe(false); expect(end.shake).toBe(0); expect(end.crowd).toBe(room(end)); expect(loud(end)).toBeLessThanOrEqual(strength(end))
  expect(loud(end)).toBeGreaterThanOrEqual(WHALE); const n = seen.filter((x) => x === 'whale').length; expect(n).toBeGreaterThanOrEqual(2); expect(n, 'not all the time').toBeLessThanOrEqual(Math.ceil(80 / REST))
})
it('after the hammer everybody who fell hops back up, so she does not have to carry them all again', () => {
  let s = play(all(newShow(), ['kid', 'duck', 'cara'])).s; s = full(all(s)); for (let i = 0; i < 60 && !s.down; i++) s = step(s).show
  expect(s.down).toBe(true); expect(s.on).toEqual([]); expect(leftOf(s).on, 'also when she goes away while it is broken').toEqual(STARS); s = build(s); expect(s.on).toEqual(STARS); expect(s.fell).toEqual([]); expect(build(s).on, 'a second touch changes nothing').toEqual(STARS)
})
it('after building there is a moment of calm, so Kislap can say what helps', () => {
  let s = play(all(newShow(), ['kid', 'duck', 'cara'])).s; s = full(all(s)); for (let i = 0; i < 60 && !s.down; i++) s = step(s).show
  s = build(s); expect(loud(s), 'it is too much again at once').toBeGreaterThan(strength(s)); for (let i = 0; i < CALM; i++) { const r = step(s); s = r.show; expect(r.news).not.toContain('shake'); expect(r.news).not.toContain('safe') } expect(step(s).news).toContain('shake')
})
it('the crab takes the bamboo away, and then the stage can fall again', () => {
  let s = play(all(newShow(), ['kid', 'duck', 'cara'])).s; s = full(all(pole(pole(pole(s))))); s = play(s).s; expect(s.down).toBe(false); s = unpole(s); expect(s.poles).toBe(0); expect(play(s).seen).toContain('fall')
})
it('friends stay where she puts them: two of them swap places, and nobody is lost', () => {
  let s = newShow(); expect(STARS.map((x) => spotOf(s, x))).toEqual(STARS); s = move(s, 'duck', 'goat'); expect(spotOf(s, 'duck')).toBe('goat'); expect(spotOf(s, 'goat')).toBe('duck'); expect(spotOf(s, 'cara')).toBe('cara'); expect(move(s, 'duck', 'goat')).toBe(s)
  s = move(s, 'cara', 'goat'); expect(spotOf(s, 'cara')).toBe('goat'); expect(spotOf(s, 'duck')).toBe('cara'); expect([...s.spots].sort()).toEqual([...STARS].sort())
})
it('her stage is as she left it', () => { let s = move(hop(pole(newShow()), 'duck', true), 'duck', 'kid'); s = play(s, 3).s; const again = newShow(s.wear, leftOf(s)); expect(again).toMatchObject({ on: ['duck'], poles: 1, spots: s.spots, here: s.here, crowd: 0, down: false }) })
it('never breaks, whatever she does', () => {
  let seed = 7, s = newShow(); const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!
  for (let i = 0; i < 4000; i++) {
    const k = r(); s = k < 0.3 ? hop(s, any(STARS), r() < 0.7) : k < 0.5 ? dress(s, any(STARS), any(WEAR)) : k < 0.55 ? pole(s) : k < 0.6 ? build(s) : k < 0.65 ? move(s, any(STARS), any(STARS)) : k < 0.66 ? unpole(s) : step(s).show
    expect(s.crowd).toBeGreaterThanOrEqual(0); expect(s.crowd).toBeLessThanOrEqual(15); expect(Number.isInteger(s.crowd)).toBe(true); expect(new Set(s.on).size).toBe(s.on.length); expect(s.poles).toBeLessThanOrEqual(3); if (s.down) expect(s.on).toEqual([]); expect([...s.spots].sort()).toEqual([...STARS].sort())
    for (const x of s.on) expect(s.here).toContain(x)
  }
})
