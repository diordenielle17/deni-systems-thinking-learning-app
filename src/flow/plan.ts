import { random } from '../engine/sim'
import { wayOf, type Flows, type Level, type Way } from '../levels/types'

export const WAYS: Way[] = ['up', 'same', 'down']
export const mix = <T,>(list: readonly T[], r: () => number): T[] => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!] }
  return a
}
export const pick = <T,>(list: readonly T[], r: () => number): T => list[Math.floor(r() * list.length)]!

export interface Question { flows: Flows; choices: Way[]; right: number }
export interface FixQuestion { goal: Way; choices: Flows[]; right: number }
export interface Plan {
  guesses: Question[]
  mission: Level['tries'][number]
  story: string
  happen: Question
  change: FixQuestion
}

/** Small numbers she can see at a glance. Both sides always move, so "something goes in" never means "up". */
export const PAIRS: Record<Way, Flows[]> = {
  up: [{ in: 2, out: 1 }, { in: 3, out: 1 }, { in: 3, out: 2 }],
  same: [{ in: 1, out: 1 }, { in: 2, out: 2 }, { in: 3, out: 3 }],
  down: [{ in: 1, out: 2 }, { in: 1, out: 3 }, { in: 2, out: 3 }],
}

/** How full the jar is when she must change it: few when more are needed, many when there are too many. */
export const HAVE: Record<Way, number> = { up: 4, same: 5, down: 7 }

export function ask(flows: Flows, r: () => number): Question {
  const choices = mix(WAYS, r)
  return { flows, choices, right: choices.indexOf(wayOf(flows)) }
}

/** Three different setups, one for each way. Only one does what is asked. */
export function askFix(goal: Way, r: () => number): FixQuestion {
  const choices = mix(WAYS, r).map((w) => pick(PAIRS[w], r))
  return { goal, choices, right: choices.findIndex((c) => wayOf(c) === goal) }
}

export function storyQuestion(r: () => number): Question { return ask(pick(PAIRS[pick(WAYS, r)], r), r) }

/** Everything that changes between replays comes from one saved number, so a level can always be reopened exactly. */
export function makePlan(level: Level, seed: number, usedStories: string[]): Plan {
  const r = random(seed)
  const ways = mix(WAYS, r)
  const guesses = [ways[0]!, ways[1]!].map((w) => ask(pick(level.guesses[w], r), r))
  const happen = storyQuestion(r)
  const goals = WAYS.filter((w) => w !== wayOf(happen.flows))
  return { guesses, mission: pick(level.tries, r), story: freshStory(level.stories, usedStories), happen, change: askFix(pick(goals, r), r) }
}

/** The story she has not seen for the longest time. */
export function freshStory(all: string[], used: string[]): string {
  return [...all].sort((a, b) => used.lastIndexOf(a) - used.lastIndexOf(b))[0]!
}

/** "Which picture shows why?" One picture shows what she really did. The other two would go another way. */
export function askWhy(did: Flows, seed: number): { choices: Flows[]; right: number } {
  const r = random(seed ^ 0x5bd1e995)
  const way = wayOf(did)
  const pool: Record<Way, Flows[]> = { up: [{ in: 1, out: 0 }, { in: 2, out: 1 }, { in: 2, out: 0 }], same: [{ in: 1, out: 1 }, { in: 2, out: 2 }], down: [{ in: 1, out: 2 }, { in: 0, out: 1 }, { in: 0, out: 2 }] }
  const choices = mix([did, ...WAYS.filter((w) => w !== way).map((w) => pick(pool[w], r))], r)
  return { choices, right: choices.indexOf(did) }
}
