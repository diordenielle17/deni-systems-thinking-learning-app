// While she looks at the level list or a question, the game stands still. Afterwards it goes on from the same moment.
let holds = 0, count = 0
const waiting = new Set<() => void>()
export const held = () => holds > 0
/** How often the game has stood still. After each time the sentence starts again, so the guards count from zero. */
export const pauses = () => count
/** Runs f now, or as soon as the game goes on. */
export function whenFree(f: () => void) { if (holds) waiting.add(f); else f() }
export const forget = (f: () => void) => { waiting.delete(f) }
/** Stops the game. The answer lets it go on, and using it twice does no harm. */
export function hold(): () => void {
  let mine = true; holds++; count++
  return () => { if (!mine) return; mine = false; if (--holds) return; const all = [...waiting]; waiting.clear(); for (const f of all) f() }
}
