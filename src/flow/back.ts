import type { Player } from '../app/save'
import { random } from '../engine/sim'
import { wayOf, type Level } from '../levels/types'
import { ask, freshStory, makePlan, storyQuestion, type Question } from './plan'
import { answeredEver, grade, met, missedEver, PARTS, partOf, planOf, QUESTIONS, reached, start, STEPS, stops, type Run } from './run'

const MIN = 60_000
export const HOUR = 60 * MIN, WEEK = 7 * 24 * HOUR
const past = (run: Run | undefined, step: Run['step']) => !!run && STEPS.indexOf(run.step) > STEPS.indexOf(step)
/** She has learned something once she has found the reason in the drum level. */
export const learned = (p: Player) => p.results.length > 0 || past(p.run, 'reason') || (!!p.run && reached(p.run) > partOf('reason'))

export type Back = 'new' | 'resume' | 'ask' | 'restart' | 'go'
/** What happens when she logs in, from how long she was away and what she had done. */
export function comeBack(p: Player, now: number): { kind: Back; long: boolean } {
  const away = Math.max(0, now - p.lastSeen)
  const kind: Back = !p.costume ? 'new' : p.run && away < 30 * MIN ? 'resume' : away < HOUR ? 'go' : learned(p) ? 'ask' : p.run ? 'restart' : 'go'
  return { kind, long: away > WEEK }
}

/** A new play never opens with the same answers as the last one, and never asks one of its guesses again. */
export function freshSeed(level: Level, p: Pick<Player, 'results' | 'stories' | 'run'>, roll: () => number): number {
  const last = p.run ?? p.results.filter((r) => r.level === level.id).at(-1)
  const draw = () => Math.floor(roll() * 2 ** 31)
  let seed = draw()
  if (last?.seed === undefined) return seed
  const key = (n: number) => { const q = makePlan(level, n, []); return [wayOf(q.guesses[0]!.flows), q.mission.way, wayOf(q.happen.flows)] }
  const guesses = (n: number) => makePlan(level, n, []).guesses.map((q) => `${q.flows.in}-${q.flows.out}`)
  const old = key(last.seed), asked = guesses(last.seed)
  for (let i = 0; i < 400 && (key(seed).some((k, j) => k === old[j]) || guesses(seed).some((g) => asked.includes(g))); i++) seed = draw()
  return seed
}

/** Every place she has met, oldest first, with the one in a play she has not finished. */
export const seen = (level: Level, p: Pick<Player, 'stories' | 'run'>): string[] => (p.run && met(p.run) ? [...p.stories, planOf(level, p.run).story] : p.stories)

/** A new play: other answers than last time, and a place she has not met for the longest time. */
export const newRun = (level: Level, p: Player, roll: () => number): Run => start(level, freshSeed(level, p, roll), seen(level, p))

/** The same level from its start, with new questions. The green checks she has stay. */
export function again(level: Level, p: Player, roll: () => number): Player {
  const far = p.run ? reached(p.run) : 0
  return { ...p, stories: seen(level, p), run: { ...newRun(level, p, roll), ...(far ? { far } : {}) } }
}

/** What she has answered so far goes with her when she picks another level. */
function carry(level: Level, run: Run): Pick<Run, 'before'> {
  const misses = { ...run.before?.misses, ...run.misses }
  if (!Object.keys(misses).length) return {}
  const { story, seed } = run.misses.happen === undefined ? run.before ?? {} : { story: planOf(level, run).story, seed: run.seed }
  return { before: { misses, missed: QUESTIONS.filter((q) => missedEver(run, q)), ...(story === undefined ? {} : { story }), ...(seed === undefined ? {} : { seed }) } }
}

/** She picks a level on the bar: back, forward, or this one again. New questions, so she thinks and does not just remember.
 *  What she missed before still counts: going back is good learning, but it is not "alone". */
export function goTo(level: Level, p: Player, to: number, roll: () => number): Player {
  if (!stops(p.done.includes(level.id), p.run)[to]?.open) return p
  const old = p.run, next = again(level, p, roll), last = PARTS.length - 1
  const ways = old && !(to === last && partOf(old.step) === last) ? old.ways : []
  return { ...next, run: { ...next.run!, step: PARTS[to]![0]!, ways, ...(old ? carry(level, old) : {}) } }
}

/** One easy picture question in a place she has not seen for the longest time, with a new answer. */
export function remind(level: Level, p: Pick<Player, 'results' | 'stories' | 'reminders' | 'run'>, seed: number): { story: string; q: Question } {
  const r = random(seed), last = p.results.at(-1)
  const avoid = last?.seed === undefined ? null : wayOf(makePlan(level, last.seed, []).happen.flows)
  let q = storyQuestion(r)
  for (let i = 0; i < 50 && wayOf(q.flows) === avoid; i++) q = storyQuestion(r)
  // A play she has not finished keeps its place for later, so the reminder must not use it up.
  const kept = p.run ? [planOf(level, p.run).story] : []
  return { story: freshStory(level.stories, [...p.reminders.map((x) => x.story), ...p.stories, ...kept]), q: ask(q.flows, r) }
}

/** Closes a finished play and keeps what a grown-up may want to know. */
export function finish(p: Player, run: Run, story: string, now: number): Player {
  const first = Object.fromEntries(QUESTIONS.filter((q) => answeredEver(run, q)).map((q) => [q, !missedEver(run, q)]))
  // Without both questions about a new place there is nothing to report, so nothing is claimed.
  const tested = answeredEver(run, 'happen') && answeredEver(run, 'change')
  // After going back, the questions may belong to an earlier place than the one this run would have had.
  const at = run.misses.happen === undefined ? { story: run.before?.story ?? story, seed: run.before?.seed ?? run.seed } : { story, seed: run.seed }
  const rest = { ...p }
  delete rest.run
  return { ...rest, plays: p.plays + 1, done: [...new Set([...p.done, run.level])], stories: (met(run) ? [...p.stories, story] : p.stories).slice(-20), results: tested ? [...p.results, { level: run.level, at: now, grade: grade(run), first, ...at }].slice(-50) : p.results }
}
