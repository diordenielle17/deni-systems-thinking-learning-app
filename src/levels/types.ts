import type { Web } from '../engine/needs'
import type { System } from '../engine/sim'

/** Which way the amount moves. */
export type Way = 'up' | 'same' | 'down'
/** How many go in and how many go out. */
export interface Flows { in: number; out: number }
export const wayOf = (f: Flows): Way => (f.in > f.out ? 'up' : f.in < f.out ? 'down' : 'same')

/** What every place on the island has. */
interface Base {
  id: string
  chapter: number
  /** Its spot on the island map, from 0. */
  place: number
  name: string
  /** START FROM THE END: these three lines come first. */
  goal: string
  proof: string
  gameMove: string
  /** One sentence for the grown-up: what she practised here. */
  practised: string
  why: { line: string; who: string }[]
  /** The same idea in other places. */
  stories: string[]
  waysToFind: number
  secret: string
  /** The ways in the order in which Kislap helps her find them. The secret one comes last, so she may still find it herself. */
  help: string[]
  whatIfs: { id: string; line: string; set: Record<string, number>; lock: string }[]
  dinner: string
  home: { title: string; steps: string[]; listen: string }
}

/** How much there is: things go in, things go out. */
export interface Level extends Base {
  kind: 'drum'
  system: System
  /** Kislap's child phrase for each way, always the same words. */
  phrase: Record<Way, string>
  /** Rain fills the drum, she opens a faucet, and then she hears what the job is. */
  look: Record<'rain' | 'duck' | 'faucet' | 'bath' | 'drink' | 'down' | 'job', string>
  /** Drum setups for the guess, by which way they go. Rain 0 to 2, faucets 0 to 2. */
  guesses: Record<Way, Flows[]>
  /** Hands-on missions. `star` is where the duck should be, from 0 to 1. */
  tries: { way: Way; rain: number; start: number; star: number; open: number }[]
}

/** One of the four moments of a circle. Each one makes the next one, and the last one makes the first one again. */
export type Moment = 0 | 1 | 2 | 3
/** Something is stuck because the gate is closed. She opens it and brings back what is missing. */
export interface Mission {
  id: string
  start: Moment
  goal: Moment
  /** Why she closes the gate, what she then sees, and the job. */
  need: string
  stopped: string
  task: string
  got: string
  tell: string
  /** The picture that shows why: a moment, with an x when the gate is closed. */
  cause: string
  notCause: [string, string]
}
/** A circle: what happens at the end makes the start happen again. */
export interface LoopLevel extends Base {
  kind: 'loop'
  system: System
  /** What she sees at each moment, and what makes the next one. */
  moments: [string, string, string, string]
  links: [string, string, string, string]
  phrase: string
  /** The moment of her very first guess: what she has not seen yet. */
  first: Moment
  look: Record<'sun' | 'job', string>
  missions: Mission[]
}

/** She makes exactly these things stop, with one part, and brings them back. */
export interface TeamMission { id: string; stop: string[]; need: string; task: string; got: string; tell: string }
/** Parts that need each other: take one away, and what needs it stops too, step by step. */
export interface TeamLevel extends Base {
  kind: 'team'
  /** What each thing needs. */
  web: Web
  /** What she can take away, one at a time, and what comes out of it, in the order in which it is made. */
  parts: string[]
  made: string[]
  /** Something nice that nobody needs. The secret way is only there at the end, in its place. */
  extra: string
  /** The part that is away in her very first guess. */
  first: string
  look: Record<'lamp' | 'still' | 'back' | 'job', string>
  /** By the part that is away: that it is gone, what follows from it, and afterwards why. */
  away: Record<string, string>
  so: Record<string, string>
  was: Record<string, string>
  phrase: string
  missions: TeamMission[]
}
export type AnyLevel = Level | LoopLevel | TeamLevel

export interface Member { id: string; line: string; name: string }
/** Another place where things need each other: the first carries the second, and the second carries the third. */
export interface Crew {
  id: string
  line: string
  chain: [Member, Member, Member]
  /** They are there too, and go on when the first one is gone. */
  free: [Member, Member]
  away: string
  so: string
  back: string
  /** `help`: what the second one needs too. `odd`: helps nobody here. */
  help: string
  odd: string
}

/** A story with the same shape as the hill: do something, what comes of it, do the other thing, what comes of that. */
export interface Tale {
  id: string
  line: string
  moments: [string, string, string, string]
  /** `help` makes moment 2 happen, `again` makes moment 0 happen again, and `odd` changes nothing here. */
  things: { again: string; help: string; odd: string }
}

/** The same idea in another place. */
export interface Story { id: string; line: string; goesIn: string; goesOut: string; things: string; start: number }
