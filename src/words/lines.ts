import { ch3b } from '../levels/ch3b'
import { stories } from '../levels/stories'
import { wayOf } from '../levels/types'
import { en, happen, reason } from './en'
/** Every line Kislap can say. The voice script makes one sound for each, and the tests check that none is missing. */
export function allLines(): string[] {
  const all: string[] = [], dig = (x: unknown): void => { if (typeof x === 'string') all.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(dig) }
  dig(en); dig(ch3b.phrase); dig(ch3b.why.map((w) => w.line)); dig(ch3b.look.map((l) => l.line)); dig(ch3b.whatIfs.map((w) => w.line))
  for (const s of Object.values(stories)) all.push(s.line, happen(s.things))
  for (let i = 0; i < 4; i++) for (let o = 0; o < 4; o++) all.push(reason({ in: i, out: o }, wayOf({ in: i, out: o })))
  return [...new Set(all)]
}
