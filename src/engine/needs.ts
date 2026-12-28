// The second small engine: who needs whom. Each thing works only when everything it needs works.
// It knows nothing about levels, words or pictures.

/** For each thing: what it needs. A thing that needs nothing works by itself. */
export type Web = Record<string, readonly string[]>

/** Everything that still works when these are away. Something that waits for itself never starts. */
export function working(web: Web, away: readonly string[]): string[] {
  const on = new Set<string>()
  for (let more = true; more; ) { more = false; for (const [id, needs] of Object.entries(web)) if (!on.has(id) && !away.includes(id) && needs.every((n) => on.has(n))) { on.add(id); more = true } }
  return Object.keys(web).filter((id) => on.has(id))
}
/** What stops because these are away, one after another: first what needs them directly, then what needs that. They themselves are not in it. */
export function stopping(web: Web, away: readonly string[]): string[][] {
  const well = new Set(working(web, [])), off = new Set(away), waves: string[][] = []
  for (;;) {
    const next = Object.entries(web).filter(([id, needs]) => well.has(id) && !off.has(id) && needs.some((n) => off.has(n))).map(([id]) => id)
    if (!next.length) return waves
    waves.push(next); next.forEach((id) => off.add(id))
  }
}
