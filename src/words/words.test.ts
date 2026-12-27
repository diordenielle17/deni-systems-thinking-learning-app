import { expect, it } from 'vitest'
import { ch3b } from '../levels/ch3b'
import { stories } from '../levels/stories'
import { wayOf } from '../levels/types'
import { en, happen, reason } from './en'
const all: string[] = []
const dig = (x: unknown): void => { if (typeof x === 'string') all.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(dig) }
dig(en); dig(ch3b.phrase); dig(ch3b.why.map((w) => w.line)); dig(ch3b.look.map((l) => l.line)); dig(ch3b.whatIfs.map((w) => w.line))
for (const s of Object.values(stories)) all.push(s.line, happen(s.things))
for (let i = 0; i < 4; i++) for (let o = 0; o < 4; o++) all.push(reason({ in: i, out: o }, wayOf({ in: i, out: o })))
it('every spoken line has 8 words or fewer', () => { for (const l of all) expect(l.split(/\s+/).length, l).toBeLessThanOrEqual(8) })
it('avoids words with two meanings, and never scores her', () => { for (const l of all) expect(l, l).not.toMatch(/\btap\b|\bwrong\b|\bsmart\b|\bfail|%|\bpoints?\b/i) })
