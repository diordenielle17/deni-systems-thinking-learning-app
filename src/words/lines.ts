import { levels } from '../levels'
import { stories } from '../levels/stories'
import { tales } from '../levels/tales'
import { WAYS } from '../flow/plan'
import { wayOf } from '../levels/types'
import { en, happen, reason, want } from './en'
/** Every line Kislap can say. The voice script makes one sound for each, and the tests check that none is missing. */
export function allLines(): string[] {
  const all: string[] = [], dig = (x: unknown): void => { if (typeof x === 'string') all.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(dig) }
  dig(en)
  for (const l of levels) {
    dig(l.phrase); dig(l.why.map((w) => w.line)); dig(l.look); dig(l.whatIfs.map((w) => w.line))
    if (l.kind === 'loop') { dig(l.moments); dig(l.links); for (const m of l.missions) all.push(m.need, m.stopped, m.task, m.got, m.tell) }
  }
  for (const s of Object.values(stories)) all.push(s.line, s.goesIn, s.goesOut, happen(s.things), ...WAYS.map((w) => want(s.things, w)))
  for (const t of Object.values(tales)) all.push(t.line, ...t.moments)
  for (let i = 0; i < 4; i++) for (let o = 0; o < 4; o++) all.push(reason({ in: i, out: o }, wayOf({ in: i, out: o })))
  return [...new Set(all)]
}
