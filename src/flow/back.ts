import type { Player } from '../app/save'
import { random } from '../engine/sim'
import { levels } from '../levels'
import { wayOf, type AnyLevel, type Level, type LoopLevel, type TeamLevel } from '../levels/types'
import { askNext, makeLoopPlan, MOMENTS, type Next } from './loop'
import { ask, freshStory, makePlan, pick, storyQuestion, type Question } from './plan'
import { askCrew, makeTeamPlan, type Stops } from './team'
import { answeredEver, grade, met, missedEver, PARTS, partOf, QUESTIONS, reached, start, STEPS, stops, storyOf, type Run } from './run'

const MIN = 60_000
export const HOUR = 60 * MIN, WEEK = 7 * 24 * HOUR
const past = (run: Run | undefined, step: Run['step']) => !!run && STEPS.indexOf(run.step) > STEPS.indexOf(step)
/** Her unfinished play in this place, also when she is somewhere else now. */
export const runOf = (p: Pick<Player, 'run' | 'parked'>, level: string): Run | undefined => (p.run?.level === level ? p.run : p.parked?.[level])
/** She goes to a place. The play she leaves is kept, and an older one from here goes on where it was. */
export function visit(level: AnyLevel, p: Player): Player {
  if (p.run?.level === level.id || (!p.run && !p.parked?.[level.id])) return p
  const parked = { ...p.parked, ...(p.run ? { [p.run.level]: p.run } : {}) }, mine = parked[level.id], rest = { ...p }
  delete parked[level.id]; delete rest.run; delete rest.parked
  return { ...rest, ...(Object.keys(parked).length ? { parked } : {}), ...(mine ? { run: mine } : {}) }
}
/** She has learned something in a place once she has found the reason there. */
export const learnedIn = (p: Player, level: AnyLevel) => { const run = runOf(p, level.id); return p.results.some((r) => r.level === level.id) || past(run, 'reason') || (!!run && reached(run) > partOf('reason')) }
export const learned = (p: Player) => levels.some((l) => learnedIn(p, l))
/** Where she is, or the place she finished last. The level bar on the island belongs to it. */
export const whereIs = (p?: Pick<Player, 'run' | 'done'>): AnyLevel => levels.find((l) => l.id === p?.run?.level) ?? levels.find((l) => l.id === p?.done.at(-1)) ?? levels[0]!
/** The place that glows: her unfinished play, or else the first place she has not finished. */
export const nextPlace = (p: Pick<Player, 'run' | 'done'>) => levels.find((l) => l.id === p.run?.level) ?? levels.find((l) => !p.done.includes(l.id))
/** The place for the question when she comes back: mostly where she was last, and sometimes an older one. */
export function toAsk(p: Player, seed: number): AnyLevel | undefined {
  const known = levels.filter((l) => learnedIn(p, l)), last = known.find((l) => l.id === (p.run && known.some((k) => k.id === p.run!.level) ? p.run.level : p.results.at(-1)?.level)) ?? known.at(-1)
  const older = known.filter((l) => l !== last), r = random(seed ^ 0x2545f491)
  return older.length && r() < 0.3 ? pick(older, r) : last
}

export type Back = 'new' | 'resume' | 'ask' | 'restart' | 'go'
/** What happens when she logs in, from how long she was away and what she had done. */
export function comeBack(p: Player, now: number): { kind: Back; long: boolean } {
  const away = Math.max(0, now - p.lastSeen)
  const kind: Back = !p.costume ? 'new' : p.run && away < 30 * MIN ? 'resume' : away < HOUR ? 'go' : learned(p) ? 'ask' : p.run ? 'restart' : 'go'
  return { kind, long: away > WEEK }
}

/** A new play never opens with the same answers as the last one, and never asks one of its guesses again. */
export function freshSeed(level: AnyLevel, p: Pick<Player, 'results' | 'stories' | 'run' | 'parked'>, roll: () => number): number {
  const last = runOf(p, level.id) ?? p.results.filter((r) => r.level === level.id).at(-1)
  const draw = () => Math.floor(roll() * 2 ** 31)
  let seed = draw()
  if (level.kind === 'loop') {
    // The very first time she guesses what she has not seen yet. Later every question starts somewhere else.
    const old = last?.seed === undefined ? null : makeLoopPlan(level, last.seed, [])
    const ok = (n: number) => { const q = makeLoopPlan(level, n, []); return old ? q.guesses[0].from !== old.guesses[0].from && q.mission.id !== old.mission.id && q.start !== old.start : q.guesses[0].from === level.first }
    for (let i = 0; i < 400 && !ok(seed); i++) seed = draw()
    return seed
  }
  if (level.kind === 'team') {
    // Her very first guess is about the first part. Later other parts are away, and she must stop something else.
    const old = last?.seed === undefined ? null : makeTeamPlan(level, last.seed, [])
    const ok = (n: number) => { const q = makeTeamPlan(level, n, []); return old ? q.guesses[0].away !== old.guesses[0].away && q.guesses[1].away !== old.guesses[1].away && q.mission.id !== old.mission.id : q.guesses[0].away === level.first }
    for (let i = 0; i < 400 && !ok(seed); i++) seed = draw()
    return seed
  }
  if (last?.seed === undefined) return seed
  const key = (n: number) => { const q = makePlan(level, n, []); return [wayOf(q.guesses[0]!.flows), q.mission.way, wayOf(q.happen.flows)] }
  const guesses = (n: number) => makePlan(level, n, []).guesses.map((q) => `${q.flows.in}-${q.flows.out}`)
  const old = key(last.seed), asked = guesses(last.seed)
  for (let i = 0; i < 400 && (key(seed).some((k, j) => k === old[j]) || guesses(seed).some((g) => asked.includes(g))); i++) seed = draw()
  return seed
}

/** Every place she has met, oldest first, with the one in a play she has not finished. */
export const seen = (level: AnyLevel, p: Pick<Player, 'stories' | 'run' | 'parked'>): string[] => { const run = runOf(p, level.id); return run && met(run) ? [...p.stories, storyOf(level, run)] : p.stories }

/** A new play: other answers than last time, and a place she has not met for the longest time. */
export const newRun = (level: AnyLevel, p: Player, roll: () => number): Run => start(level, freshSeed(level, p, roll), seen(level, p))

/** The same level from its start, with new questions. The green checks she has stay. */
export function again(level: AnyLevel, was: Player, roll: () => number): Player {
  const p = visit(level, was), far = p.run ? reached(p.run) : 0
  return { ...p, stories: seen(level, p), run: { ...newRun(level, p, roll), ...(far ? { far } : {}) } }
}

/** What she has answered so far goes with her when she picks another level. */
function carry(level: AnyLevel, run: Run): Pick<Run, 'before'> {
  const misses = { ...run.before?.misses, ...run.misses }
  if (!Object.keys(misses).length) return {}
  const { story, seed } = run.misses.happen === undefined ? run.before ?? {} : { story: storyOf(level, run), seed: run.seed }
  return { before: { misses, missed: QUESTIONS.filter((q) => missedEver(run, q)), ...(story === undefined ? {} : { story }), ...(seed === undefined ? {} : { seed }) } }
}

/** She picks a level on the bar: back, forward, or this one again. New questions, so she thinks and does not just remember.
 *  What she missed before still counts: going back is good learning, but it is not "alone". */
export function goTo(level: AnyLevel, p: Player, to: number, roll: () => number): Player {
  const old = runOf(p, level.id)
  if (!stops(p.done.includes(level.id), old)[to]?.open) return p
  const next = again(level, p, roll), last = PARTS.length - 1
  const ways = old && !(to === last && partOf(old.step) === last) ? old.ways : []
  return { ...next, run: { ...next.run!, step: PARTS[to]![0]!, ways, ...(old ? carry(level, old) : {}) } }
}

/** One easy picture question in a place she has not seen for the longest time, with a new answer. */
export function remind(level: Level, p: Pick<Player, 'results' | 'stories' | 'reminders' | 'run' | 'parked'>, seed: number): { story: string; q: Question } {
  const r = random(seed), last = p.results.filter((x) => x.level === level.id).at(-1)
  const avoid = last?.seed === undefined ? null : wayOf(makePlan(level, last.seed, []).happen.flows)
  let q = storyQuestion(r)
  for (let i = 0; i < 50 && wayOf(q.flows) === avoid; i++) q = storyQuestion(r)
  return { story: storyFor(level, p), q: ask(q.flows, r) }
}
/** A place for the reminder. A play she has not finished keeps its own place for later, so the reminder must not use it up. */
function storyFor(level: AnyLevel, p: Pick<Player, 'stories' | 'reminders' | 'run' | 'parked'>): string {
  const run = runOf(p, level.id)
  return freshStory(level.stories, [...p.reminders.map((x) => x.story), ...p.stories, ...(run ? [storyOf(level, run)] : [])])
}
/** The same for a circle: one moment of a story, and what comes next. Not the moment her last play asked about. */
export function remindLoop(level: LoopLevel, p: Pick<Player, 'results' | 'stories' | 'reminders' | 'run' | 'parked'>, seed: number): { story: string; q: Next } {
  const r = random(seed), last = p.results.filter((x) => x.level === level.id).at(-1), avoid = last?.seed === undefined ? null : makeLoopPlan(level, last.seed, []).happen.from
  return { story: storyFor(level, p), q: askNext(pick(MOMENTS.filter((m) => m !== avoid), r), r) }
}
/** And for things that need each other: the first of a story is away, and what stops too. */
export const remindTeam = (level: TeamLevel, p: Pick<Player, 'stories' | 'reminders' | 'run' | 'parked'>, seed: number): { story: string; q: Stops } => { const story = storyFor(level, p); return { story, q: askCrew(story, random(seed)) } }

/** Closes a finished play and keeps what a grown-up may want to know. */
export function finish(p: Player, run: Run, story: string, now: number): Player {
  const first = Object.fromEntries(QUESTIONS.filter((q) => answeredEver(run, q)).map((q) => [q, !missedEver(run, q)]))
  // Without both questions about a new place there is nothing to report, so nothing is claimed.
  const tested = answeredEver(run, 'happen') && answeredEver(run, 'change')
  // After going back, the questions may belong to an earlier place than the one this run would have had.
  const at = run.misses.happen === undefined ? { story: run.before?.story ?? story, seed: run.before?.seed ?? run.seed } : { story, seed: run.seed }
  const rest = { ...p }
  delete rest.run
  return { ...rest, plays: p.plays + 1, done: [...p.done.filter((d) => d !== run.level), run.level], stories: (met(run) ? [...p.stories, story] : p.stories).slice(-20), results: tested ? [...p.results, { level: run.level, at: now, grade: grade(run), first, ...at }].slice(-50) : p.results }
}
