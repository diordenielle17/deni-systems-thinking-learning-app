import type { AnyLevel, Flows, Level, LoopLevel, TeamLevel } from '../levels/types'
import { askCause, makeLoopPlan, type LoopPlan } from './loop'
import { askWhy, makePlan, type Plan } from './plan'
import { askGone, makeTeamPlan, type TeamPlan } from './team'

export const STEPS = ['why', 'look', 'guess0', 'guess1', 'try', 'see', 'tell', 'reason', 'lesson', 'place', 'happen', 'change', 'know', 'yours', 'home'] as const
export type Step = (typeof STEPS)[number]
/** The five levels of a play, for the bar that shows how far she is. She can start each one again. */
export const PARTS: Step[][] = [['why', 'look'], ['guess0', 'guess1'], ['try', 'see', 'tell', 'reason', 'lesson'], ['place', 'happen', 'change', 'know'], ['yours', 'home']]
export const QUESTIONS: Step[] = ['guess0', 'guess1', 'reason', 'happen', 'change']

export type Grade = 'alone' | 'help' | 'notyet'

/** One play of a level. Plain data, so it can be saved after every step and opened again in the same place. */
export interface Run {
  level: string
  seed: number
  used: string[]
  step: Step
  /** Cards she has already tried on this question. */
  tried: number[]
  misses: Partial<Record<Step, number>>
  did?: Flows
  /** Drum level over time during TRY, for the replay. */
  trace?: number[]
  /** Left and right faucet at each moment of the trace. */
  open?: [number, number][]
  /** The part she took away in TRY, for the replay and the reason. */
  took?: string
  ways: string[]
  /** The furthest level she has reached, from 0. It stays when she goes back. */
  far?: number
  /** What she answered before she went back: her newest try at each question, every question she has missed, and the place she was asked about. */
  before?: { misses: Partial<Record<Step, number>>; missed: Step[]; story?: string; seed?: number }
}

export const start = (level: AnyLevel, seed: number, used: string[]): Run => ({ level: level.id, seed, used, step: 'why', tried: [], misses: {}, ways: [] })
export const planOf = (level: Level, run: Run): Plan => makePlan(level, run.seed, run.used)
export const loopPlanOf = (level: LoopLevel, run: Run): LoopPlan => makeLoopPlan(level, run.seed, run.used)
export const teamPlanOf = (level: TeamLevel, run: Run): TeamPlan => makeTeamPlan(level, run.seed, run.used)
/** The new place of this play. */
export const storyOf = (level: AnyLevel, run: Run): string => (level.kind === 'loop' ? loopPlanOf(level, run) : level.kind === 'team' ? teamPlanOf(level, run) : planOf(level, run)).story

export function question(level: AnyLevel, run: Run): { count: number; right: number } | null {
  if (level.kind === 'loop') {
    const p = loopPlanOf(level, run), right = { guess0: p.guesses[0].right, guess1: p.guesses[1].right, reason: askCause(p.mission, run.seed).right, happen: p.happen.right, change: p.change.right }[run.step as string]
    return right === undefined ? null : { count: 3, right }
  }
  if (level.kind === 'team') {
    const p = teamPlanOf(level, run), right = { guess0: p.guesses[0].right, guess1: p.guesses[1].right, reason: askGone(level, p.mission, run.took ?? '', run.seed).right, happen: p.happen.right, change: p.change.right }[run.step as string]
    return right === undefined ? null : { count: 3, right }
  }
  const p = planOf(level, run)
  switch (run.step) {
    case 'guess0': return { count: 3, right: p.guesses[0]!.right }
    case 'guess1': return { count: 3, right: p.guesses[1]!.right }
    case 'reason': return { count: 3, right: askWhy(run.did ?? { in: 1, out: 1 }, run.seed).right }
    case 'happen': return { count: 3, right: p.happen.right }
    case 'change': return { count: 3, right: p.change.right }
    default: return null
  }
}

export type Move = { do: 'next' } | { do: 'answer'; card: number } | { do: 'did'; flows?: Flows; trace?: number[]; open?: [number, number][]; took?: string } | { do: 'way'; key: string }

/** Level 5 ends only when she has found all her ways. */
export const enough = (level: AnyLevel, run: Run) => run.ways.length >= level.waysToFind

const forward = (run: Run): Run => ({ ...run, step: STEPS[Math.min(STEPS.length - 1, STEPS.indexOf(run.step) + 1)]!, tried: [] })

/** The rules of the level. The screens only show what this says. */
export function move(level: AnyLevel, run: Run, m: Move): Run {
  const q = question(level, run)
  switch (m.do) {
    case 'answer': {
      if (!q || m.card < 0 || m.card >= q.count || run.tried.includes(m.card) || run.tried.includes(q.right)) return run
      const miss = m.card === q.right ? 0 : 1
      return { ...run, tried: [...run.tried, m.card], misses: { ...run.misses, [run.step]: (run.misses[run.step] ?? 0) + miss } }
    }
    case 'next': return (q && !run.tried.includes(q.right)) || run.step === 'try' || (run.step === 'yours' && !enough(level, run)) ? run : forward(run)
    case 'did': return run.step === 'try' ? forward({ ...run, ...(m.flows ? { did: m.flows } : {}), ...(m.trace ? { trace: m.trace } : {}), ...(m.open ? { open: m.open } : {}), ...(m.took ? { took: m.took } : {}) }) : run
    case 'way': return run.step === 'yours' && !run.ways.includes(m.key) ? { ...run, ways: [...run.ways, m.key] } : run
  }
}

export const answered = (level: AnyLevel, run: Run) => { const q = question(level, run); return !!q && run.tried.includes(q.right) }

export const partOf = (step: Step) => PARTS.findIndex((p) => p.includes(step))
/** The furthest level she has reached, also when she has gone back since. */
export const reached = (run: Run) => Math.max(run.far ?? 0, partOf(run.step))
/** A question counts only when she has really answered it. She may have gone past it. */
export const answeredEver = (run: Run, q: Step) => run.misses[q] !== undefined || run.before?.misses[q] !== undefined
/** Her newest try at a question decides how it went. A miss from before still counts, but only as "with help". */
const newest = (run: Run, q: Step) => run.misses[q] ?? run.before?.misses[q] ?? 0
export const missedEver = (run: Run, q: Step) => newest(run, q) > 0 || !!run.before?.missed.includes(q)
/** She has met the new place of this run. She may have gone past it. */
export const met = (run: Run) => partOf(run.step) === partOf('place') || run.misses.happen !== undefined

/** One sign on the level bar. */
export interface Stop { done: boolean; here: boolean; open: boolean }
/** The level bar: a check for every finished level, a light where she is, and which ones she may open. */
export function stops(finished: boolean, run?: Run): Stop[] {
  const far = run ? reached(run) : 0, here = run ? partOf(run.step) : finished ? -1 : 0
  return PARTS.map((_, i) => ({ done: finished || i < far, here: i === here, open: finished || i <= far }))
}

/** The real test: both "new place" questions right on the first try. Going back to learn never makes it "alone", and never makes it worse. */
export function grade(run: Run): Grade {
  if (!missedEver(run, 'happen') && !missedEver(run, 'change')) return 'alone'
  return newest(run, 'happen') >= 2 || newest(run, 'change') >= 2 ? 'notyet' : 'help'
}
