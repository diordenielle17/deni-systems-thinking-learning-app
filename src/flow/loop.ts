import { begin, random, step, type State } from '../engine/sim'
import { tales } from '../levels/tales'
import type { LoopLevel, Mission, Moment } from '../levels/types'
import { freshStory, mix, pick } from './plan'

export const MOMENTS: Moment[] = [0, 1, 2, 3]
export const after = (m: Moment): Moment => ((m + 1) % 4) as Moment

// ---------- the hill, as the simulation sees it ----------
/** The grass is tall, or the goat is here: two things that are on or off make four moments. */
export const momentOf = (s: State): Moment => (s.stocks.grass! > 0.5 ? (s.controls.goat ? 0 : 3) : s.controls.goat ? 1 : 2)
export const hillAt = (level: LoopLevel, m: Moment, c: { gate?: number; rain?: number } = {}): State => begin(level.system, { gate: 1, rain: 1, ...c, goat: m < 2 ? 1 : 0 }, { grass: m === 0 || m === 3 ? 1 : 0 })
export const newDay = (level: LoopLevel, s: State): State => step(level.system, s, 1)
/** A new day changes nothing: the circle has stopped here. */
export const still = (level: LoopLevel, s: State) => momentOf(newDay(level, s)) === momentOf(s)
/** The goat wants to go in or out, but the gate is closed. */
export const blocked = (s: State) => !s.controls.gate && (momentOf(s) === 1 || momentOf(s) === 3)
/** One of her ways to stop the circle: the moment at which it stands still. */
export const keyOf = (s: State) => String(momentOf(s))
export type HillMove = 'sun' | 'gate' | 'cloud'
const moved = (level: LoopLevel, s: State, m: HillMove): State => (m === 'sun' ? newDay(level, s) : { ...s, controls: { ...s.controls, ...(m === 'gate' ? { gate: s.controls.gate ? 0 : 1 } : { rain: (s.controls.rain! + 1) % 3 }) } })
/** The next thing to touch on the shortest road to a way that she has not found yet. Kislap points at it when she waits, so nobody stays stuck.
 *  What she has changed herself comes first: if it leads to a new way, she only needs the sun to see it. */
export function helpHill(level: LoopLevel, s: State, ways: string[]): HillMove {
  let on = s; for (let i = 0; i < MOMENTS.length && !still(level, on); i++) on = newDay(level, on)
  if (still(level, on) && !ways.includes(keyOf(on))) return 'sun'
  for (const key of level.help.filter((k) => !ways.includes(k))) {
    const seen = new Set<string>(), line: { s: State; first?: HillMove }[] = [{ s }]
    for (const at of line) for (const m of ['gate', 'cloud', 'sun'] as const) {
      const first = at.first ?? m, next = moved(level, at.s, m), id = `${momentOf(next)}${next.controls.gate}${next.controls.rain}`
      if (m === 'sun' && still(level, at.s)) { if (keyOf(at.s) === key) return first; continue }
      if (!seen.has(id)) { seen.add(id); line.push({ s: next, first }) }
    }
  }
  return 'sun'
}
/** A picture of a reason: a moment, with an x when the gate is closed. */
export const causeOf = (c: string): { moment: Moment; gate: number } => ({ moment: Number(c[0]) as Moment, gate: c.endsWith('x') ? 0 : 1 })

// ---------- the questions ----------
export interface Next { from: Moment; choices: Moment[]; right: number }
export interface Help { stuck: 1 | 3; choices: string[]; right: number }
export interface LoopPlan { guesses: [Next, Next]; mission: Mission; story: string; start: Moment; happen: Next; change: Help }

/** "What happens next?" The three other moments, in mixed order. */
export function askNext(from: Moment, r: () => number): Next {
  const choices = mix(MOMENTS.filter((m) => m !== from), r)
  return { from, choices, right: choices.indexOf(after(from)) }
}
/** "The circle stopped! What helps?" Three things: one makes the next moment, one she has already used, one has nothing to do with it. */
export function askHelp(story: string, stuck: 1 | 3, r: () => number): Help {
  const t = tales[story]!.things, choices = mix(Object.values(t), r)
  return { stuck, choices, right: choices.indexOf(stuck === 1 ? t.help : t.again) }
}
export function makeLoopPlan(level: LoopLevel, seed: number, used: string[]): LoopPlan {
  const r = random(seed), from = pick(MOMENTS, r), start = pick(MOMENTS, r), story = freshStory(level.stories, used)
  return { guesses: [askNext(from, r), askNext(after(from), r)], mission: pick(level.missions, r), story, start, happen: askNext(((start + 3) % 4) as Moment, r), change: askHelp(story, r() < 0.5 ? 1 : 3, r) }
}
/** "Which picture shows why?" One picture makes it happen, the other two do not. */
export function askCause(m: Mission, seed: number): { choices: string[]; right: number } {
  const choices = mix([m.cause, ...m.notCause], random(seed ^ 0x5bd1e995))
  return { choices, right: choices.indexOf(m.cause) }
}
