import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import index from '../../voice/en/lines.json'
import { allLines } from './lines'
const all = allLines(), voice = index as Record<string, { file: string; ms: number; sha256: string } | undefined>
it('every spoken line has 8 words or fewer', () => { for (const l of all) expect(l.split(/\s+/).length, l).toBeLessThanOrEqual(8) })
it('avoids words with two meanings, and never scores her', () => { for (const l of all) expect(l, l).not.toMatch(/\btap\b|\bwrong\b|\bsmart\b|\bfail|%|\bpoints?\b/i) })
it('every line has its own voice, and no old voice is left (if not: npm run voice)', () => {
  expect(Object.keys(voice).sort()).toEqual([...all].sort())
  for (const l of all) { const v = voice[l]!; expect(existsSync(`voice/en/${v.file}`), l).toBe(true); expect(createHash('sha256').update(readFileSync(`voice/en/${v.file}`)).digest('hex'), l).toBe(v.sha256); expect(v.ms, l).toBeGreaterThan(500); expect(v.ms, l).toBeLessThan(5000) }
  expect(readdirSync('voice/en').filter((f) => f.endsWith('.mp3')).sort()).toEqual(Object.values(voice).map((v) => v!.file).sort())
})
