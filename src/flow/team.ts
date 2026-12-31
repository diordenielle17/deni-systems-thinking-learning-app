import { stopping, working } from '../engine/needs'
import { random } from '../engine/sim'
import { crews } from '../levels/crews'
import type { TeamLevel, TeamMission } from '../levels/types'
import { freshStory, mix, pick } from './plan'

/** What stops when this part is away, in the order in which it stops. */
export const trail = (level: TeamLevel, away: string | null): string[][] => (away ? stopping(level.web, [away]) : [])
export const stopped = (level: TeamLevel, away: string | null): string[] => trail(level, away).flat()
export const goesOn = (level: TeamLevel, away: string | null): string[] => working(level.web, away ? [away] : [])
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x))
/** The parts that make exactly this stop, and nothing else. */
export const solves = (level: TeamLevel, m: TeamMission): string[] => level.parts.filter((p) => same(stopped(level, p), m.stop))

// ---------- the questions ----------
/** "What stops too?" One of the three needs what is away. The other two go on. */
export interface Stops { away: string; choices: string[]; right: number }
/** "What is missing?" One helps, one is there already, one has nothing to do with it. */
export interface Missing { choices: string[]; right: number }
export interface TeamPlan { guesses: [Stops, Stops]; mission: TeamMission; story: string; happen: Stops; change: Missing }

/** `far`: something further down the trail, not the first thing. Something that is made and still comes is always among the others when there is one, so "pick the food" is no way out. */
export function askStops(level: TeamLevel, away: string, far: boolean, r: () => number): Stops {
  const path = stopped(level, away), good = far && path.length > 1 ? pick(path.slice(1), r) : path[0]!, on = goesOn(level, away)
  const food = mix(level.made.filter((m) => on.includes(m)), r).slice(0, 1), rest = mix(level.parts.filter((p) => on.includes(p)), r).slice(0, 2 - food.length)
  const choices = mix([good, ...food, ...rest], r)
  return { away, choices, right: choices.indexOf(good) }
}
/** In another place: the second or the third of the chain stops, and the two free ones go on. */
export function askCrew(story: string, r: () => number): Stops {
  const { chain, free } = crews[story]!, good = pick([chain[1], chain[2]], r).id, choices = mix([good, ...free.map((f) => f.id)], r)
  return { away: chain[0].id, choices, right: choices.indexOf(good) }
}
export function askMissing(story: string, r: () => number): Missing {
  const { chain, help, odd } = crews[story]!, choices = mix([help, chain[0].id, odd], r)
  return { choices, right: choices.indexOf(help) }
}
/** First something close to the missing part, then something far down the trail of another part. */
export function makeTeamPlan(level: TeamLevel, seed: number, used: string[]): TeamPlan {
  const r = random(seed), a = pick(level.parts.filter((p) => stopped(level, p).length > 1), r), b = pick(level.parts.filter((p) => p !== a), r), story = freshStory(level.stories, used)
  return { guesses: [askStops(level, a, false, r), askStops(level, b, true, r)], mission: pick(level.missions, r), story, happen: askCrew(story, r), change: askMissing(story, r) }
}
/** "Which picture shows why?" Only the part she took makes exactly this stop. */
export function askGone(level: TeamLevel, m: TeamMission, took: string, seed: number): { choices: string[]; right: number } {
  const r = random(seed ^ 0x5bd1e995), good = solves(level, m).includes(took) ? took : solves(level, m)[0]!
  const others = mix(level.parts.filter((p) => !solves(level, m).includes(p)), r).slice(0, 2), choices = mix([good, ...others], r)
  return { choices, right: choices.indexOf(good) }
}
