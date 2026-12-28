import type { System } from '../engine/sim'

/** Which way the amount moves. */
export type Way = 'up' | 'same' | 'down'
/** How many go in and how many go out. */
export interface Flows { in: number; out: number }
export const wayOf = (f: Flows): Way => (f.in > f.out ? 'up' : f.in < f.out ? 'down' : 'same')

export interface Level {
  id: string
  chapter: number
  /** START FROM THE END: these three lines come first. */
  goal: string
  proof: string
  gameMove: string
  system: System
  /** Kislap's child phrase for each way, always the same words. */
  phrase: Record<Way, string>
  why: { line: string; who: string }[]
  /** Rain fills the drum, she opens a faucet, and then she hears what the job is. */
  look: Record<'rain' | 'duck' | 'faucet' | 'bath' | 'drink' | 'down' | 'job', string>
  /** Drum setups for the guess, by which way they go. Rain 0 to 2, faucets 0 to 2. */
  guesses: Record<Way, Flows[]>
  /** Hands-on missions. `star` is where the duck should be, from 0 to 1. */
  tries: { way: Way; rain: number; start: number; star: number; open: number }[]
  stories: string[]
  waysToFind: number
  secret: string
  whatIfs: { id: string; line: string; set: Record<string, number>; lock: string }[]
  dinner: string
  home: { title: string; steps: string[]; listen: string }
}

/** The same idea in another place. */
export interface Story { id: string; line: string; goesIn: string; goesOut: string; things: string; start: number }
