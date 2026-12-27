import type { Player } from '../app/save'
import { random } from '../engine/sim'
import { wayOf, type Level } from '../levels/types'
import { ask, freshStory, makePlan, storyQuestion, type Question } from './plan'
import { grade, planOf, QUESTIONS, start, STEPS, type Run } from './run'

const MIN = 60_000
export const HOUR = 60 * MIN, WEEK = 7 * 24 * HOUR
const past = (run: Run | undefined, step: Run['step']) => !!run && STEPS.indexOf(run.step) > STEPS.indexOf(step)
/** She has learned something once she has found the reason in the drum level. */
export const learned = (p: Player) => p.results.length > 0 || past(p.run, 'reason')

export type Back = 'new' | 'resume' | 'ask' | 'restart' | 'go'
/** What happens when she logs in, from how long she was away and what she had done. */
export function comeBack(p: Player, now: number): { kind: Back; long: boolean } {
  const away = Math.max(0, now - p.lastSeen)
  const kind: Back = !p.costume ? 'new' : p.run && away < 30 * MIN ? 'resume' : away < HOUR ? 'go' : learned(p) ? 'ask' : p.run ? 'restart' : 'go'
  return { kind, long: away > WEEK }
}

/** A new play never opens with the same answers as the last one. */
export function freshSeed(level: Level, p: Pick<Player, 'results' | 'stories'>, roll: () => number): number {
  const last = p.results.filter((r) => r.level === level.id).at(-1)
  const draw = () => Math.floor(roll() * 2 ** 31)
  let seed = draw()
  if (last?.seed === undefined) return seed
  const key = (n: number) => { const q = makePlan(level, n, []); return [wayOf(q.guesses[0]!.flows), q.mission.way, wayOf(q.happen.flows)] }
  const old = key(last.seed)
  for (let i = 0; i < 200 && key(seed).some((k, j) => k === old[j]); i++) seed = draw()
  return seed
}

/** Every place she has met, oldest first, with the one in a play she has not finished. */
export const seen = (level: Level, p: Pick<Player, 'stories' | 'run'>): string[] => (p.run && past(p.run, 'reason') ? [...p.stories, planOf(level, p.run).story] : p.stories)

/** A new play: other answers than last time, and a place she has not met for the longest time. */
export const newRun = (level: Level, p: Player, roll: () => number): Run => start(level, freshSeed(level, p, roll), seen(level, p))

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
  const first = Object.fromEntries(QUESTIONS.map((q) => [q, !run.misses[q]]))
  const rest = { ...p }
  delete rest.run
  return { ...rest, plays: p.plays + 1, done: [...new Set([...p.done, run.level])], stories: [...p.stories, story].slice(-20), results: [...p.results, { level: run.level, at: now, grade: grade(run), first, story, seed: run.seed }].slice(-50) }
}
